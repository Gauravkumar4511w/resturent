// node --test — Memory Feast rules.
import test from 'node:test'
import assert from 'node:assert/strict'
import memory, { PAIRS, PAIR_POINTS, TURN_MS, MISS_MS } from './logic.js'
import { makeCtx } from '../engine.js'

const T0 = 1_000_000

function fakeRoom({ mode = 'table', players = null, seed = 42 } = {}) {
  const list = players ?? [
    { id: 'a', name: 'Aarav', table: 'T5' },
    { id: 'b', name: 'Diya', table: 'T5' },
    { id: 'c', name: 'Kabir', table: 'T5' },
  ]
  const teams = mode === 'versus' ? ['T5', 'T3'] : ['T5']
  return { id: 'R1', mode, teams, seed, moveNo: 0, players: list.map((p) => ({ bot: false, ...p, team: mode === 'versus' ? p.table : null })) }
}

const ctxAt = (room, now) => makeCtx(room, now)
const start = (room) => memory.init(ctxAt(room, T0))
const pairOf = (state, i) => state.cards.findIndex((c, j) => j !== i && c.key === state.cards[i].key)
const missOf = (state, i) => state.cards.findIndex((c, j) => j !== i && c.key !== state.cards[i].key)

test('init: 16 cards in 8 pairs, scores at zero, join-order turns', () => {
  const room = fakeRoom()
  const s = start(room)
  assert.equal(s.cards.length, PAIRS * 2)
  const counts = {}
  for (const c of s.cards) counts[c.key] = (counts[c.key] ?? 0) + 1
  assert.equal(Object.keys(counts).length, PAIRS)
  assert.ok(Object.values(counts).every((n) => n === 2))
  assert.deepEqual(s.order, ['a', 'b', 'c'])
  assert.deepEqual(s.scores, { a: 0, b: 0, c: 0 })
  assert.deepEqual(start(room).cards, s.cards, 'same seed → same deck on every phone')
})

test('rejects out-of-turn, repeated, invalid and wrong-type moves', () => {
  const room = fakeRoom()
  const ctx = ctxAt(room, T0 + 100)
  const s = start(room)
  assert.equal(memory.move(s, 'b', { type: 'flip', index: 0 }, ctx), null, 'not your turn')
  assert.equal(memory.move(s, 'zz', { type: 'flip', index: 0 }, ctx), null, 'not a player')
  for (const index of [-1, 16, 1.5, '3', null]) assert.equal(memory.move(s, 'a', { type: 'flip', index }, ctx), null, `index ${index}`)
  assert.equal(memory.move(s, 'a', { type: 'line', edge: 'h-0-0' }, ctx), null, 'wrong action type')
  const one = memory.move(s, 'a', { type: 'flip', index: 0 }, ctx)
  assert.ok(one)
  assert.equal(memory.move(one, 'a', { type: 'flip', index: 0 }, ctx), null, 'same card twice')
  // Match a pair, then try to flip one of the matched cards.
  const two = memory.move(one, 'a', { type: 'flip', index: pairOf(s, 0) }, ctx)
  assert.equal(memory.move(two, 'a', { type: 'flip', index: 0 }, ctx), null, 'matched card')
})

test('a pair scores 10 and the same player goes again with a fresh timer', () => {
  const room = fakeRoom()
  const s = start(room)
  const ctx = ctxAt(room, T0 + 5_000)
  const after = memory.move(memory.move(s, 'a', { type: 'flip', index: 0 }, ctx), 'a', { type: 'flip', index: pairOf(s, 0) }, ctx)
  assert.equal(after.scores.a, PAIR_POINTS)
  assert.equal(after.order[after.turn], 'a')
  assert.deepEqual(after.open, [])
  assert.equal(after.matched[0], 'a')
  assert.equal(after.turnEndsAt, T0 + 5_000 + TURN_MS)
})

test('a miss stays visible, then hides and passes the turn', () => {
  const room = fakeRoom()
  const s = start(room)
  const ctx = ctxAt(room, T0 + 1_000)
  const miss = memory.move(memory.move(s, 'a', { type: 'flip', index: 0 }, ctx), 'a', { type: 'flip', index: missOf(s, 0) }, ctx)
  assert.equal(miss.hideAt, T0 + 1_000 + MISS_MS)
  assert.equal(miss.open.length, 2)
  assert.equal(memory.move(miss, 'a', { type: 'flip', index: 5 }, ctx), null, 'no third card')
  assert.equal(memory.move(miss, 'b', { type: 'flip', index: 5 }, ctx), null, 'next player waits for the cards to hide')
  assert.equal(memory.tick(miss, ctxAt(room, T0 + 1_500)), null, 'still showing')
  const next = memory.tick(miss, ctxAt(room, T0 + 1_000 + MISS_MS))
  assert.deepEqual(next.open, [])
  assert.equal(next.order[next.turn], 'b')
  assert.equal(next.scores.a, 0)
})

test('turn timeout passes the turn (and hides a lone open card)', () => {
  const room = fakeRoom()
  const s = memory.move(start(room), 'a', { type: 'flip', index: 3 }, ctxAt(room, T0 + 10))
  assert.equal(memory.tick(s, ctxAt(room, T0 + TURN_MS - 1)), null)
  const next = memory.tick(s, ctxAt(room, T0 + TURN_MS))
  assert.equal(next.order[next.turn], 'b')
  assert.deepEqual(next.open, [])
  assert.equal(next.last.timeout, true)
})

test('versus: turns alternate between the two tables', () => {
  const room = fakeRoom({
    mode: 'versus',
    players: [
      { id: 'a', name: 'Aarav', table: 'T5' },
      { id: 'b', name: 'Diya', table: 'T5' },
      { id: 'x', name: 'Rahul', table: 'T3' },
      { id: 'y', name: 'Meera', table: 'T3' },
    ],
  })
  const s = start(room)
  assert.deepEqual(s.order, ['a', 'x', 'b', 'y'])
  const teams = s.order.map((id) => room.players.find((p) => p.id === id).team)
  for (let i = 1; i < teams.length; i++) assert.notEqual(teams[i], teams[i - 1])
})

test('bots play a whole game to the end; every pair is scored exactly once', () => {
  for (const seed of [1, 7, 99]) {
    const room = fakeRoom({ seed })
    room.players.forEach((p) => (p.bot = true))
    let s = start(room)
    let now = T0
    let guard = 0
    while (!memory.isOver(s) && guard++ < 5_000) {
      now += 250
      const ctx = ctxAt(room, now)
      const pid = s.order[s.turn]
      const action = memory.bot(s, pid, ctx)
      if (action) {
        const next = memory.move(s, pid, action, ctx)
        assert.ok(next, `bot move accepted (${JSON.stringify(action)})`)
        s = next
      }
      s = memory.tick(s, ctx) ?? s
    }
    assert.ok(memory.isOver(s), 'game finished')
    assert.equal(Object.keys(s.matched).length, PAIRS * 2)
    const total = Object.values(memory.scores(s)).reduce((n, x) => n + x, 0)
    assert.equal(total, PAIRS * PAIR_POINTS)
    assert.ok(now - T0 < 10 * 60_000, 'finishes in a sensible time')
  }
})

test('bots wait a human moment before flipping', () => {
  const room = fakeRoom()
  const s = start(room)
  assert.equal(memory.bot(s, 'a', ctxAt(room, T0 + 500)), null)
  assert.ok(memory.bot(s, 'a', ctxAt(room, T0 + 1_900)))
  assert.equal(memory.bot(s, 'b', ctxAt(room, T0 + 1_900)), null, 'only the player whose turn it is')
})
