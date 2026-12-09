// node --test — multiplayer rooms for the turn games, through the store (several "phones").
import test from 'node:test'
import assert from 'node:assert/strict'
import { getState, resetState } from '../../store/store.js'
import { joinTable } from '../../store/actions.js'
import { createRoom, joinRoom, leaveRoom, startRoom, roomMove, rematch, respondChallenge, tickGames, joinableRooms, incomingChallenges, myRooms } from '../../store/games.js'
import { GAME_LOGIC } from '../registry.js'
import { makeCtx } from '../engine.js'

const aarav = { id: 'g-a', name: 'Aarav', table: 'T5' }
const diya = { id: 'g-b', name: 'Diya', table: 'T5' }
const rahul = { id: 'g-c', name: 'Rahul', table: 'T3' }
const room = (id) => getState().games.rooms[id]

/** Run the room to the end: humans "think" with the bot brain and send moves via roomMove. */
function playOut(roomId, humans, start) {
  let now = start
  let guard = 0
  while (room(roomId).status === 'playing' && guard++ < 4_000) {
    now += 300
    const r = room(roomId)
    const logic = GAME_LOGIC[r.gameId]
    for (const h of humans) {
      const a = logic.bot(r.state, h, makeCtx(r, now))
      if (a) roomMove(roomId, h, a)
    }
    tickGames(now)
  }
  return room(roomId)
}

test('memory: two phones at Table 5 vs a real phone at Table 3', () => {
  resetState()
  joinTable({ table: 'T5', guestId: aarav.id, name: aarav.name })
  joinTable({ table: 'T5', guestId: diya.id, name: diya.name })
  joinTable({ table: 'T3', guestId: rahul.id, name: rahul.name })
  const id = createRoom({ gameId: 'memory', mode: 'versus', host: aarav, opponentTable: 'T3' })
  assert.ok(id)
  // Diya sees the lobby at her table; Rahul sees the challenge at his.
  assert.ok(joinableRooms(getState(), 'T5', diya.id).some((r) => r.id === id))
  const [ch] = incomingChallenges(getState(), 'T3')
  assert.equal(ch.roomId, id)
  assert.ok(joinRoom(id, diya))
  tickGames(Date.now() + 9_000)
  assert.ok(!room(id).players.some((p) => p.table === 'T3'), 'demo players never take a real table’s place')
  assert.equal(startRoom(id, aarav.id), false, 'needs someone from Table 3')
  assert.equal(respondChallenge(ch.id, { accept: true, player: rahul }), id)
  assert.equal(startRoom(id, diya.id), false, 'only the host starts')
  assert.ok(startRoom(id, aarav.id))
  const r = room(id)
  const teams = r.state.order.map((pid) => r.players.find((p) => p.id === pid).team)
  for (let i = 1; i < teams.length; i++) assert.notEqual(teams[i], teams[i - 1], 'turns alternate tables')
  assert.ok(myRooms(getState(), rahul.id).some((x) => x.id === id))
  const done = playOut(id, [aarav.id, diya.id, rahul.id], Date.now())
  assert.equal(done.status, 'finished')
  assert.equal(done.results.teamTotals.T5 + done.results.teamTotals.T3, 80)
  // Rematch: the first tap opens it, everyone else lands in the same lobby.
  const next = rematch(id, rahul.id)
  assert.ok(next && next !== id)
  assert.equal(rematch(id, aarav.id), next)
  assert.ok(joinRoom(next, aarav))
  assert.equal(room(next).players.length, done.players.length)
})

test('boxes versus: the host table never fills every seat', () => {
  resetState()
  joinTable({ table: 'T5', guestId: aarav.id, name: aarav.name })
  const id = createRoom({ gameId: 'boxes', mode: 'versus', host: aarav, opponentTable: 'T7' })
  tickGames(Date.now() + 9_000)
  const r = room(id)
  assert.ok(r.players.length <= 4)
  assert.ok(r.players.filter((p) => p.team === 'T5').length <= 2)
  assert.ok(r.players.some((p) => p.team === 'T7'), 'Table 7 joined')
  assert.ok(startRoom(id, aarav.id))
  const done = playOut(id, [aarav.id], Date.now())
  assert.equal(done.status, 'finished')
  assert.equal(Object.values(done.results.teamTotals).reduce((n, x) => n + x, 0), 80)
})

test('a real player takes a demo player’s seat in a full lobby', () => {
  resetState()
  joinTable({ table: 'T5', guestId: aarav.id, name: aarav.name })
  const id = createRoom({ gameId: 'boxes', mode: 'table', host: aarav })
  tickGames(Date.now() + 9_000)
  assert.equal(room(id).players.length, 3) // Aarav + 2 companions
  joinTable({ table: 'T5', guestId: diya.id, name: diya.name })
  assert.ok(joinRoom(id, diya))
  assert.ok(joinRoom(id, { id: 'g-d', name: 'Ira', table: 'T5' }), 'bumps a companion')
  assert.equal(room(id).players.length, 4)
  assert.equal(room(id).players.filter((p) => !p.bot).length, 3)
})

test('the challenged table leaving the lobby re-opens the challenge', () => {
  resetState()
  joinTable({ table: 'T5', guestId: aarav.id, name: aarav.name })
  joinTable({ table: 'T3', guestId: rahul.id, name: rahul.name })
  const id = createRoom({ gameId: 'memory', mode: 'versus', host: aarav, opponentTable: 'T3' })
  const [ch] = incomingChallenges(getState(), 'T3')
  respondChallenge(ch.id, { accept: true, player: rahul })
  assert.equal(incomingChallenges(getState(), 'T3').length, 0)
  leaveRoom(id, rahul.id)
  assert.equal(incomingChallenges(getState(), 'T3')[0]?.id, ch.id)
  leaveRoom(id, aarav.id)
  assert.equal(room(id).status, 'cancelled')
  assert.equal(incomingChallenges(getState(), 'T3').length, 0)
})
