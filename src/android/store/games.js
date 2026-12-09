// Multiplayer game rooms. Stands in for the game server: rooms live in s.games.rooms, every phone
// renders from the room, and moves go through roomMove(). The pure rules of each game live in
// src/android/games/<id>/logic.js (see games/README.md).
//
// Room:
//   { id, gameId, mode: 'table'|'versus', status: 'lobby'|'playing'|'finished'|'cancelled',
//     hostId, hostTable, teams: ['T5'] | ['T5','T3'], players: [{ id, name, table, team, bot, joinedAt }],
//     seed, moveNo, createdAt, startedAt, finishedAt, state, results, challengeId, rematchOf }
//   team = the player's table in versus mode, null in table mode (free-for-all).
//
// Challenge (another table invites yours, or you invite them):
//   { id, from, to, gameId, status: 'open'|'accepted'|'declined'|'expired'|'done', at, roomId, winner }

import { update } from './store.js'
import { logEvent } from './actions.js'
import { GAME_LOGIC, gameTitle } from '../games/registry.js'
import { makeCtx, rankScores, hashSeed } from '../games/engine.js'

export const LOBBY_TTL_MS = 10 * 60_000
export const CHALLENGE_TTL_MS = 3 * 60_000

const tableName = (t) => `Table ${String(t).replace(/^T/, '')}`

function openSessionOf(s, table) {
  const t = s.tables[table]
  const sess = t?.sessionId ? s.sessions[t.sessionId] : null
  return sess && sess.status !== 'closed' ? sess : null
}

function newRoom(s, { gameId, mode, host, opponentTable = null, players = null, rematchOf = null, now = Date.now() }) {
  const id = `R${s.seq.room++}`
  const teams = mode === 'versus' ? [host.table, opponentTable] : [host.table]
  const room = {
    id,
    gameId,
    mode,
    status: 'lobby',
    hostId: host.id,
    hostTable: host.table,
    teams,
    players: players ?? [{ id: host.id, name: host.name, table: host.table, team: mode === 'versus' ? host.table : null, bot: !!host.bot, joinedAt: now }],
    seed: hashSeed(id, gameId, now),
    moveNo: 0,
    createdAt: now,
    startedAt: null,
    finishedAt: null,
    state: null,
    results: null,
    challengeId: null,
    rematchOf,
  }
  s.games.rooms[id] = room
  return room
}

/**
 * Open a lobby. host = { id, name, table }. mode 'versus' needs opponentTable (another open table);
 * it also sends that table a challenge. Returns the room id (or false).
 */
export function createRoom({ gameId, mode = 'table', host, opponentTable = null }) {
  return update((s) => {
    const logic = GAME_LOGIC[gameId]
    if (!logic || logic.stub || !s.settings.games.enabled[gameId]) return false
    if (!openSessionOf(s, host.table)) return false
    if (mode === 'versus' && (!opponentTable || opponentTable === host.table || !openSessionOf(s, opponentTable))) return false
    const now = Date.now()
    const room = newRoom(s, { gameId, mode, host, opponentTable, now })
    if (mode === 'versus') {
      const cid = `C${s.seq.challenge++}`
      s.games.challenges.push({ id: cid, from: host.table, to: opponentTable, gameId, status: 'open', at: now, roomId: room.id, winner: null })
      room.challengeId = cid
      logEvent(s, 'game:challenge', host.table, `${host.table} challenged ${opponentTable} to ${logic.title}`)
    }
    return room.id
  })
}

/** Most seats one table may fill in a versus lobby (the other table always keeps room). */
const teamCap = (room, max) => (room.mode === 'versus' ? Math.ceil(max / room.teams.length) : max)

/**
 * Make room for a real player joining a lobby (games-hub). Real people take priority over demo
 * players: if the lobby is full, a demo player from the joiner's table (any table in table mode)
 * gives up their seat. In versus one seat stays free for a table that has nobody in yet.
 * Returns false when there's no seat to be had.
 */
function seatFor(room, player, max) {
  const others = room.mode === 'versus' && room.teams.some((t) => t !== player.table && !room.players.some((p) => p.team === t))
  if (room.players.length < (others ? max - 1 : max)) return true
  const sameSide = (p) => room.mode !== 'versus' || p.team === player.table
  const bot = [...room.players].reverse().find((p) => p.bot && p.id !== room.hostId && sameSide(p))
  if (!bot) return false
  room.players = room.players.filter((p) => p.id !== bot.id)
  return true
}

/** Join a lobby. player = { id, name, table }. Must sit at one of the room's tables. */
export function joinRoom(roomId, player) {
  return update((s) => {
    const room = s.games.rooms[roomId]
    if (!room || room.status !== 'lobby' || !room.teams.includes(player.table)) return false
    if (room.players.some((p) => p.id === player.id)) return true
    if (player.bot ? room.players.length >= GAME_LOGIC[room.gameId].maxPlayers : !seatFor(room, player, GAME_LOGIC[room.gameId].maxPlayers)) return false
    room.players.push({ id: player.id, name: player.name, table: player.table, team: room.mode === 'versus' ? player.table : null, bot: !!player.bot, joinedAt: Date.now() })
    const c = room.challengeId && s.games.challenges.find((x) => x.id === room.challengeId)
    if (c && c.status === 'open' && player.table === c.to) c.status = 'accepted'
  })
}

/**
 * Leave. In the lobby you're removed (the host leaving cancels the room). Mid-game a real player
 * is handed to a bot so the match can finish fairly.
 */
export function leaveRoom(roomId, playerId) {
  return update((s) => {
    const room = s.games.rooms[roomId]
    if (!room) return false
    if (room.status === 'lobby') {
      if (playerId === room.hostId) {
        room.status = 'cancelled'
        const c = room.challengeId && s.games.challenges.find((x) => x.id === room.challengeId)
        if (c && (c.status === 'open' || c.status === 'accepted')) c.status = 'expired'
      } else {
        room.players = room.players.filter((p) => p.id !== playerId)
        // The last player of the challenged table left the lobby: the challenge is open again.
        const c = room.challengeId && s.games.challenges.find((x) => x.id === room.challengeId)
        if (c && c.status === 'accepted' && !room.players.some((p) => p.team === c.to)) c.status = 'open'
      }
      return
    }
    if (room.status === 'playing') {
      const p = room.players.find((x) => x.id === playerId)
      if (p && !p.bot) {
        p.bot = true
        p.leftAt = Date.now()
      }
      return
    }
    return false
  })
}

/** Start the match (host only). Needs minPlayers, and in versus at least one player per table. */
export function startRoom(roomId, byId) {
  return update((s) => {
    const room = s.games.rooms[roomId]
    if (!room || room.status !== 'lobby' || room.hostId !== byId) return false
    const logic = GAME_LOGIC[room.gameId]
    if (room.players.length < logic.minPlayers) return false
    if (room.mode === 'versus' && room.teams.some((t) => !room.players.some((p) => p.team === t))) return false
    const now = Date.now()
    room.status = 'playing'
    room.startedAt = now
    room.state = logic.init(makeCtx(room, now))
    room.moveNo = 1
    for (const p of room.players) {
      const gp = s.games.players[p.id]
      if (gp) gp.lastGame = room.gameId
    }
    return true
  })
}

function finishRoom(s, room, now) {
  const logic = GAME_LOGIC[room.gameId]
  const results = rankScores(logic.scores(room.state), room.players, room.mode === 'versus' ? room.teams : null)
  room.status = 'finished'
  room.finishedAt = now
  room.results = results
  // Award points: players to their game profile, tables to the table leaderboard.
  for (const r of results.ranking) {
    const gp = s.games.players[r.id]
    if (gp) {
      gp.points += r.score
      gp.at = now
      gp.lastGame = room.gameId
    }
    s.games.tables[r.table] = (s.games.tables[r.table] ?? 0) + r.score
  }
  const bonus = s.settings.games.winBonus ?? 25
  if (room.mode === 'versus' && results.winnerTeam) s.games.tables[results.winnerTeam] = (s.games.tables[results.winnerTeam] ?? 0) + bonus
  results.bonus = room.mode === 'versus' && results.winnerTeam ? bonus : 0
  const c = room.challengeId && s.games.challenges.find((x) => x.id === room.challengeId)
  if (c) {
    c.status = 'done'
    c.winner = results.winnerTeam
  }
  s.games.history.push({ roomId: room.id, gameId: room.gameId, mode: room.mode, at: now, winnerTeam: results.winnerTeam, teams: room.teams, winners: results.winners, scores: logic.scores(room.state) })
  if (s.games.history.length > 60) s.games.history.splice(0, s.games.history.length - 60)
  const title = gameTitle(room.gameId)
  if (room.mode === 'versus') {
    logEvent(s, 'game:finished', room.teams[0], results.winnerTeam ? `${results.winnerTeam} beat ${room.teams.find((t) => t !== results.winnerTeam)} at ${title}` : `${room.teams.join(' and ')} drew at ${title}`)
  } else {
    const w = results.ranking[0]
    logEvent(s, 'game:finished', room.teams[0], `${w?.name ?? 'Someone'} won ${title} at ${room.teams[0]}`)
  }
}

/** Apply logic.tick and check for the end. Returns true if the room changed. */
function advance(s, room, now) {
  const logic = GAME_LOGIC[room.gameId]
  let changed = false
  const next = logic.tick(room.state, makeCtx(room, now))
  if (next) {
    room.state = next
    room.moveNo++
    changed = true
  }
  if (logic.isOver(room.state)) {
    finishRoom(s, room, now)
    changed = true
  }
  return changed
}

/** A player's move. `action` is game-specific (see the game's logic.js). Returns true if accepted. */
export function roomMove(roomId, playerId, action, now = Date.now()) {
  return update((s) => {
    const room = s.games.rooms[roomId]
    if (!room || room.status !== 'playing' || !room.players.some((p) => p.id === playerId)) return false
    const logic = GAME_LOGIC[room.gameId]
    const next = logic.move(room.state, playerId, action, makeCtx(room, now))
    if (!next) return false
    room.state = next
    room.moveNo++
    if (logic.isOver(room.state)) finishRoom(s, room, now)
    else advance(s, room, now)
    return true
  })
}

/** Play again with the same players: opens a new lobby; everyone is already in it. Returns the new room id. */
export function rematch(roomId, byId) {
  return update((s) => {
    const old = s.games.rooms[roomId]
    if (!old || old.status !== 'finished') return false
    const next = old.nextRoomId && s.games.rooms[old.nextRoomId]
    if (next && (next.status === 'lobby' || next.status === 'playing')) return next.id
    const host = old.players.find((p) => p.id === byId) ?? old.players[0]
    const room = newRoom(s, {
      gameId: old.gameId,
      mode: old.mode,
      host,
      opponentTable: old.mode === 'versus' ? old.teams.find((t) => t !== host.table) : null,
      players: old.players.map((p) => ({ ...p, joinedAt: Date.now() })),
      rematchOf: old.id,
    })
    room.hostId = host.id
    room.hostTable = host.table
    old.nextRoomId = room.id
    return room.id
  })
}

/** Host cancels a lobby. */
export function cancelRoom(roomId) {
  return update((s) => {
    const room = s.games.rooms[roomId]
    if (!room || room.status !== 'lobby') return false
    room.status = 'cancelled'
    const c = room.challengeId && s.games.challenges.find((x) => x.id === room.challengeId)
    if (c && (c.status === 'open' || c.status === 'accepted')) c.status = 'expired'
  })
}

/**
 * Answer a challenge sent to your table. player = { id, name, table }.
 * Accept: join the challenger's lobby, or — for a challenge from a demo table with no lobby yet —
 * open one with you as host. Returns the room id on accept, true on decline.
 */
export function respondChallenge(challengeId, { accept, player }) {
  return update((s) => {
    const c = s.games.challenges.find((x) => x.id === challengeId)
    if (!c || c.status !== 'open' || player.table !== c.to) return false
    if (!accept) {
      c.status = 'declined'
      const room = c.roomId && s.games.rooms[c.roomId]
      if (room && room.status === 'lobby') room.status = 'cancelled'
      logEvent(s, 'game:declined', c.to, `${c.to} declined ${c.from}'s ${gameTitle(c.gameId)} challenge`)
      return true
    }
    let room = c.roomId && s.games.rooms[c.roomId]
    if (room && room.status === 'lobby') {
      if (!room.players.some((p) => p.id === player.id)) {
        seatFor(room, player, GAME_LOGIC[room.gameId].maxPlayers) // frees a demo seat if full; the challenged player always gets in
        room.players.push({ id: player.id, name: player.name, table: player.table, team: player.table, bot: false, joinedAt: Date.now() })
      }
    } else {
      if (!openSessionOf(s, c.from)) return false
      room = newRoom(s, { gameId: c.gameId, mode: 'versus', host: player, opponentTable: c.from })
      room.challengeId = c.id
      c.roomId = room.id
    }
    c.status = 'accepted'
    return room.id
  })
}

/** Send a challenge from a demo table (used by the simulator). */
export function _botChallenge(s, from, to, gameId, now) {
  const id = `C${s.seq.challenge++}`
  s.games.challenges.push({ id, from, to, gameId, status: 'open', at: now, roomId: null, winner: null })
  logEvent(s, 'game:challenge', to, `${from} challenged ${to} to ${gameTitle(gameId)}`)
}

/**
 * Game "server" tick (runs in every phone; idempotent). Fills lobbies with demo players, runs
 * timers and bot moves, expires stale lobbies and challenges. Called by sim.js ~4× a second.
 */
export function tickGames(now = Date.now()) {
  return update((s) => {
    if (now - (s.games.lastTickAt || 0) < 200) return false
    let changed = false
    for (const room of Object.values(s.games.rooms)) {
      if (room.status === 'lobby') {
        if (now - room.createdAt > LOBBY_TTL_MS) {
          room.status = 'cancelled'
          changed = true
          continue
        }
        // Demo players join a lobby a moment after it opens: companions at the host's table, and
        // the other table's guests when nobody real sits there to accept.
        const logic = GAME_LOGIC[room.gameId]
        for (const table of room.teams) {
          const sess = openSessionOf(s, table)
          if (!sess) continue
          const hasReal = sess.guests.some((g) => !g.bot)
          const isOpponent = room.mode === 'versus' && table !== room.hostTable
          if (isOpponent && hasReal) continue
          const age = now - room.createdAt
          const bots = sess.guests.filter((g) => g.bot)
          const cap = teamCap(room, logic.maxPlayers)
          bots.forEach((g, i) => {
            if (room.players.length >= logic.maxPlayers || room.players.some((p) => p.id === g.id)) return
            if (room.players.filter((p) => p.table === table).length >= cap) return // leave seats for the other table
            if (age < 1200 + i * 900 + (isOpponent ? 1500 : 0)) return
            room.players.push({ id: g.id, name: g.name, table, team: room.mode === 'versus' ? table : null, bot: true, joinedAt: now })
            changed = true
            const c = room.challengeId && s.games.challenges.find((x) => x.id === room.challengeId)
            if (isOpponent && c && c.status === 'open') c.status = 'accepted'
          })
        }
        // A rematch/lobby hosted by a bot (host left) starts itself once full enough.
        const host = room.players.find((p) => p.id === room.hostId)
        if (host?.bot && room.players.length >= logic.minPlayers && now - room.createdAt > 4000) {
          room.status = 'playing'
          room.startedAt = now
          room.state = logic.init(makeCtx(room, now))
          room.moveNo = 1
          changed = true
        }
        continue
      }
      if (room.status !== 'playing') continue
      const logic = GAME_LOGIC[room.gameId]
      if (advance(s, room, now)) changed = true
      if (room.status !== 'playing') continue
      for (const p of room.players) {
        if (!p.bot) continue
        const action = logic.bot(room.state, p.id, makeCtx(room, now))
        if (!action) continue
        const next = logic.move(room.state, p.id, action, makeCtx(room, now))
        if (!next) continue
        room.state = next
        room.moveNo++
        changed = true
        if (logic.isOver(room.state)) {
          finishRoom(s, room, now)
          break
        }
        if (advance(s, room, now) && room.status !== 'playing') break
      }
      // Safety net: a match that runs > 15 minutes is ended with the scores so far.
      if (room.status === 'playing' && now - room.startedAt > 15 * 60_000) {
        finishRoom(s, room, now)
        changed = true
      }
    }
    for (const c of s.games.challenges) {
      if (c.status === 'open' && now - c.at > CHALLENGE_TTL_MS) {
        c.status = 'expired'
        const room = c.roomId && s.games.rooms[c.roomId]
        if (room && room.status === 'lobby' && !room.players.some((p) => p.team === c.to)) room.status = 'cancelled'
        changed = true
      }
    }
    // Keep the room list small: drop finished/cancelled rooms older than 20 minutes.
    for (const room of Object.values(s.games.rooms)) {
      if ((room.status === 'finished' || room.status === 'cancelled') && now - (room.finishedAt ?? room.createdAt) > 20 * 60_000) {
        delete s.games.rooms[room.id]
        changed = true
      }
    }
    if (!changed) return false
    s.games.lastTickAt = now
  })
}

/* --------------------------------------------------------------- selectors */

/** Rooms this player is in (lobby or playing) — newest first. */
export const myRooms = (s, playerId) =>
  Object.values(s.games.rooms)
    .filter((r) => (r.status === 'lobby' || r.status === 'playing') && r.players.some((p) => p.id === playerId))
    .sort((a, b) => b.createdAt - a.createdAt)

/** Lobbies at my table that I could join (opened by someone else at my table, or a challenge lobby). */
export const joinableRooms = (s, table, playerId) =>
  Object.values(s.games.rooms)
    .filter((r) => r.status === 'lobby' && r.teams.includes(table) && !r.players.some((p) => p.id === playerId))
    .filter((r) => r.mode === 'table' || r.hostTable === table || r.players.some((p) => p.table === table))
    .sort((a, b) => b.createdAt - a.createdAt)

/** Open challenges sent to my table. */
export const incomingChallenges = (s, table) => s.games.challenges.filter((c) => c.to === table && c.status === 'open').sort((a, b) => b.at - a.at)

/** Tables my table could challenge (open, not mine). */
export const rivalTables = (s, table) =>
  Object.values(s.tables)
    .filter((t) => t.id !== table && t.sessionId && s.sessions[t.sessionId]?.status !== 'closed')
    .map((t) => ({ id: t.id, label: tableName(t.id), guests: s.sessions[t.sessionId].guests, points: s.games.tables[t.id] ?? 0, hasReal: s.sessions[t.sessionId].guests.some((g) => !g.bot) }))
