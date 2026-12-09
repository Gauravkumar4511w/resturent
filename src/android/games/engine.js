// Pure helpers shared by the game logic modules and the room actions (store/games.js).
// No React, no DOM, no Date.now() — everything time-based takes `now` from the caller.

/** 32-bit hash of any strings/numbers → seed. */
export function hashSeed(...parts) {
  let h = 2166136261 >>> 0
  for (const ch of parts.join('|')) {
    h ^= ch.charCodeAt(0)
    h = Math.imul(h, 16777619) >>> 0
  }
  return h >>> 0
}

/** Seeded PRNG (mulberry32) → () => float in [0, 1). */
export function seededRng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Fisher–Yates with a given rng (returns a new array). */
export function shuffle(arr, rng) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Turn order for turn-based games. Free-for-all: join order. Teams: interleave the teams so
 * play alternates T5, T3, T5, T3 … (players inside a team rotate too).
 */
export function turnOrder(players, teams = null) {
  if (!teams || teams.length < 2) return players.map((p) => p.id)
  const byTeam = teams.map((t) => players.filter((p) => p.team === t).map((p) => p.id))
  const out = []
  const longest = Math.max(...byTeam.map((x) => x.length))
  for (let i = 0; i < longest; i++) for (const team of byTeam) if (team.length) out.push(team[i % team.length])
  return out
}

/**
 * Rank a finished match.
 *   scores: { playerId: points }   players: room.players   teams: room.teams (versus) or null
 * Returns { ranking: [{ id, name, table, team, bot, score, place }], teamTotals: { T5: n }, winnerTeam, winners: [ids], draw }
 */
export function rankScores(scores, players, teams = null) {
  const ranking = players
    .map((p) => ({ id: p.id, name: p.name, table: p.table, team: p.team ?? null, bot: !!p.bot, score: scores[p.id] ?? 0 }))
    .sort((a, b) => b.score - a.score)
  let place = 0
  let prev = null
  ranking.forEach((r, i) => {
    if (r.score !== prev) place = i + 1
    prev = r.score
    r.place = place
  })
  const teamTotals = {}
  if (teams && teams.length > 1) {
    for (const t of teams) teamTotals[t] = ranking.filter((r) => r.team === t).reduce((n, r) => n + r.score, 0)
    const sorted = [...teams].sort((a, b) => teamTotals[b] - teamTotals[a])
    const draw = teamTotals[sorted[0]] === teamTotals[sorted[1]]
    const winnerTeam = draw ? null : sorted[0]
    return { ranking, teamTotals, winnerTeam, winners: winnerTeam ? ranking.filter((r) => r.team === winnerTeam).map((r) => r.id) : [], draw }
  }
  const top = ranking[0]?.score ?? 0
  const winners = ranking.filter((r) => r.score === top && top > 0).map((r) => r.id)
  return { ranking, teamTotals, winnerTeam: null, winners, draw: winners.length > 1 }
}

/** Players who still take part (a player who left is replaced by a bot, never removed). */
export const activePlayers = (room) => room.players

/**
 * Build the ctx object passed to logic functions.
 *   now   – ms timestamp (the acting phone's clock)
 *   room  – { id, mode, teams, players, seed }
 *   rand(salt) – deterministic float in [0,1) for this room + salt (use for bot timing/choices so
 *                every phone computes the same thing)
 *   rng   – a seeded generator for init (shuffles etc.)
 */
export function makeCtx(room, now) {
  const base = { id: room.id, mode: room.mode, teams: room.teams, players: room.players, seed: room.seed }
  return {
    now,
    room: base,
    rand: (salt) => seededRng(hashSeed(room.seed, salt))(),
    rng: seededRng(hashSeed(room.seed, 'init', room.moveNo ?? 0)),
  }
}

/** Does every (non-bot or bot) player have an entry in `map`? */
export const allIn = (players, map) => players.every((p) => map && map[p.id] !== undefined)
