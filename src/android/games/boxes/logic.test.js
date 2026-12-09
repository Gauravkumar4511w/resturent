// node --test — Roti Boxes rules.
import test from 'node:test'
import assert from 'node:assert/strict'
import boxes, { TOTAL_LINES, BOX_POINTS, TURN_MS, SIZE, allEdges, parseEdge, boxesOf } from './logic.js'
import { makeCtx } from '../engine.js'

const T0 = 2_000_000

function fakeRoom({ mode = 'table', players = null, seed = 5 } = {}) {
  const list = players ?? [
    { id: 'a', name: 'Aarav', table: 'T5' },
    { id: 'b', name: 'Diya', table: 'T5' },
  ]
  const teams = mode === 'versus' ? ['T5', 'T3'] : ['T5']
  return { id: 'R2', mode, teams, seed, moveNo: 0, players: list.map((p) => ({ bot: false, ...p, team: mode === 'versus' ? p.table : null })) }
}
const ctxAt = (room, now) => makeCtx(room, now)
const line = (edge) => ({ type: 'line', edge })

/** Apply moves for whoever's turn it is (asserting each is accepted). */
function play(state, room, edges, now = T0 + 10) {
  let s = state
  for (const e of edges) {
    const next = boxes.move(s, s.order[s.turn], line(e), ctxAt(room, now))
    assert.ok(next, `move ${e} accepted`)
    s = next
  }
  return s
}

test('edges: 40 lines, parse + neighbours', () => {
  assert.equal(allEdges().length, TOTAL_LINES)
  assert.equal(new Set(allEdges()).size, TOTAL_LINES)
  assert.deepEqual(parseEdge('v-3-4'), { d: 'v', r: 3, c: 4 })
  for (const bad of ['h-5-0', 'h-0-4', 'v-4-0', 'v-0-5', 'x-1-1', 'h-1', 'h-01-1', '', null, 7]) assert.equal(parseEdge(bad), null, String(bad))
  assert.deepEqual(boxesOf('h-0-0'), [[0, 0]])
  assert.deepEqual(boxesOf('h-2-1'), [[1, 1], [2, 1]])
  assert.deepEqual(boxesOf('v-1-4'), [[1, 3]])
})

test('rejects out-of-turn, repeated, invalid and wrong-type moves', () => {
  const room = fakeRoom()
  const s = boxes.init(ctxAt(room, T0))
  const ctx = ctxAt(room, T0 + 50)
  assert.equal(boxes.move(s, 'b', line('h-0-0'), ctx), null, 'not your turn')
  assert.equal(boxes.move(s, 'a', line('h-9-9'), ctx), null, 'off the board')
  assert.equal(boxes.move(s, 'a', { type: 'flip', index: 1 }, ctx), null, 'wrong action')
  const one = boxes.move(s, 'a', line('h-0-0'), ctx)
  assert.ok(one)
  assert.equal(one.order[one.turn], 'b', 'no box → turn passes')
  assert.equal(boxes.move(one, 'b', line('h-0-0'), ctx), null, 'line already drawn')
  assert.equal(boxes.move(one, 'a', line('h-1-0'), ctx), null, 'a has had their turn')
})

test('closing a box scores 5 and gives another turn; two at once score 10', () => {
  const room = fakeRoom()
  let s = boxes.init(ctxAt(room, T0))
  s = play(s, room, ['h-0-0', 'h-1-0', 'v-0-0']) // a, b, a — three sides of box 0-0
  assert.equal(s.order[s.turn], 'b')
  s = play(s, room, ['v-0-1']) // b closes it
  assert.equal(s.boxes['0-0'], 'b')
  assert.equal(s.scores.b, BOX_POINTS)
  assert.equal(s.order[s.turn], 'b', 'b goes again')
  // Double box: set up boxes 0-1 and 0-2 sharing v-0-2.
  s = play(s, room, ['h-0-1']) // b (no box) → a
  s = play(s, room, ['h-1-1', 'h-0-2', 'h-1-2', 'v-0-3']) // a, b, a, b
  assert.equal(s.order[s.turn], 'a')
  s = play(s, room, ['v-0-2'])
  assert.equal(s.boxes['0-1'], 'a')
  assert.equal(s.boxes['0-2'], 'a')
  assert.equal(s.scores.a, 2 * BOX_POINTS)
  assert.deepEqual(s.last.boxes.sort(), ['0-1', '0-2'])
  assert.equal(s.order[s.turn], 'a')
})

test('turn timeout passes the turn', () => {
  const room = fakeRoom()
  const s = boxes.init(ctxAt(room, T0))
  assert.equal(boxes.tick(s, ctxAt(room, T0 + TURN_MS - 1)), null)
  const next = boxes.tick(s, ctxAt(room, T0 + TURN_MS))
  assert.equal(next.order[next.turn], 'b')
  assert.equal(next.last.timeout, true)
  assert.equal(next.turnEndsAt, T0 + 2 * TURN_MS)
})

test('versus: turns alternate between the two tables', () => {
  const room = fakeRoom({
    mode: 'versus',
    players: [
      { id: 'a', name: 'Aarav', table: 'T5' },
      { id: 'b', name: 'Diya', table: 'T5' },
      { id: 'x', name: 'Rahul', table: 'T3' },
    ],
  })
  const s = boxes.init(ctxAt(room, T0))
  assert.deepEqual(s.order, ['a', 'x', 'b', 'x'])
  const after = play(s, room, ['h-0-0', 'h-4-3', 'v-2-2'])
  assert.equal(after.order[after.turn], 'x', 'back to Table 3')
})

test('bot takes a waiting box, otherwise avoids drawing a third side', () => {
  const room = fakeRoom()
  let s = boxes.init(ctxAt(room, T0))
  s = play(s, room, ['h-0-0', 'h-1-0', 'v-0-0'])
  const late = ctxAt(room, T0 + 10_000)
  assert.deepEqual(boxes.bot(s, 'b', late), line('v-0-1'))
  assert.equal(boxes.bot(s, 'a', late), null, 'not a’s turn')
  // Two sides on box 1-1 → the bot must not draw a third.
  let t = boxes.init(ctxAt(room, T0))
  t = play(t, room, ['h-1-1', 'h-2-1'])
  for (let i = 0; i < 20; i++) {
    const a = boxes.bot({ ...t, moves: i }, t.order[t.turn], late)
    assert.ok(!['v-1-1', 'v-1-2'].includes(a.edge), `safe move, got ${a.edge}`)
  }
})

test('bots play a whole game: 40 lines, 16 boxes, 80 points', () => {
  for (const [mode, seed] of [['table', 3], ['versus', 11]]) {
    const players = mode === 'versus'
      ? [{ id: 'a', name: 'A', table: 'T5' }, { id: 'x', name: 'X', table: 'T3' }, { id: 'b', name: 'B', table: 'T5' }]
      : [{ id: 'a', name: 'A', table: 'T5' }, { id: 'b', name: 'B', table: 'T5' }, { id: 'c', name: 'C', table: 'T5' }, { id: 'd', name: 'D', table: 'T5' }]
    const room = fakeRoom({ mode, players, seed })
    room.players.forEach((p) => (p.bot = true))
    let s = boxes.init(ctxAt(room, T0))
    let now = T0
    let guard = 0
    while (!boxes.isOver(s) && guard++ < 5_000) {
      now += 250
      const ctx = ctxAt(room, now)
      const pid = s.order[s.turn]
      const action = boxes.bot(s, pid, ctx)
      if (action) {
        const next = boxes.move(s, pid, action, ctx)
        assert.ok(next, 'bot move accepted')
        s = next
      }
      s = boxes.tick(s, ctx) ?? s
    }
    assert.ok(boxes.isOver(s))
    assert.equal(Object.keys(s.lines).length, TOTAL_LINES)
    assert.equal(Object.keys(s.boxes).length, SIZE * SIZE)
    assert.equal(Object.values(boxes.scores(s)).reduce((n, x) => n + x, 0), SIZE * SIZE * BOX_POINTS)
  }
})
