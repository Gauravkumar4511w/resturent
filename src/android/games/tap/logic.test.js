// node --test — Chili Tap rules (pure logic, no store).
import test from 'node:test'
import assert from 'node:assert/strict'
import tap, { ROUNDS, READY_MS, CUE_MIN_MS, CUE_SPREAD_MS, TAP_WINDOW_MS, REVEAL_MS, FALSE_START_POINTS, BOT, botPlan } from './logic.js'
import { makeCtx, rankScores } from '../engine.js'

const T0 = 1_000_000

function tableRoom(seed = 42, { humans = 1, bots = 3 } = {}) {
  const players = []
  for (let i = 0; i < humans; i++) players.push({ id: `h${i}`, name: `Human ${i}`, table: 'T5', team: null, bot: false })
  for (let i = 0; i < bots; i++) players.push({ id: `b${i}`, name: `Bot ${i}`, table: 'T5', team: null, bot: true })
  return { id: 'R1', mode: 'table', teams: ['T5'], players, seed, moveNo: 0 }
}

function versusRoom(seed = 7) {
  return {
    id: 'R2',
    mode: 'versus',
    teams: ['T5', 'T3'],
    players: [
      { id: 'a', name: 'Aarav', table: 'T5', team: 'T5', bot: false },
      { id: 'b', name: 'Bela', table: 'T5', team: 'T5', bot: true },
      { id: 'c', name: 'Chirag', table: 'T3', team: 'T3', bot: true },
      { id: 'd', name: 'Divya', table: 'T3', team: 'T3', bot: true },
    ],
    seed,
    moveNo: 0,
  }
}

/** Run like the store does: tick, then every bot gets a chance to move. `human(state, now)` may return a new state. */
function play(room, { step = 50, human = null, start = T0 } = {}) {
  let state = tap.init(makeCtx(room, start))
  let now = start
  let guard = 0
  while (!tap.isOver(state) && guard++ < 10_000) {
    now += step
    const ctx = makeCtx(room, now)
    state = tap.tick(state, ctx) ?? state
    for (const p of room.players) {
      if (!p.bot) continue
      const a = tap.bot(state, p.id, ctx)
      if (!a) continue
      state = tap.move(state, p.id, a, ctx) ?? state
      state = tap.tick(state, ctx) ?? state
    }
    if (human) state = human(state, now) ?? state
  }
  return { state, now }
}

/** Tick until the given phase (and round, if given). */
function until(room, state, now, phase, round = null, step = 10) {
  let guard = 0
  while (!(state.phase === phase && (round == null || state.round === round)) && guard++ < 5_000) {
    now += step
    state = tap.tick(state, makeCtx(room, now)) ?? state
  }
  assert.equal(state.phase, phase)
  return { state, now }
}

test('tap: metadata follows the contract', () => {
  assert.equal(tap.id, 'tap')
  assert.equal(tap.kind, 'realtime')
  assert.equal(tap.tint, 'saffron')
  assert.equal(tap.minPlayers, 2)
  assert.equal(tap.maxPlayers, 8)
  assert.ok(!tap.stub)
  assert.ok(tap.howTo.length >= 3 && tap.howTo.length <= 4)
  for (const k of ['title', 'emoji', 'tagline', 'duration']) assert.ok(tap[k], k)
})

test('tap: a full match with bots reaches the end with sane integer scores', () => {
  for (const seed of [1, 2, 3, 99, 12345]) {
    const room = tableRoom(seed, { humans: 0, bots: 5 })
    const { state } = play(room)
    assert.ok(tap.isOver(state), `seed ${seed} finished`)
    assert.equal(Object.keys(state.taps).length <= ROUNDS, true)
    const scores = tap.scores(state)
    assert.deepEqual(Object.keys(scores).sort(), room.players.map((p) => p.id).sort())
    for (const v of Object.values(scores)) {
      assert.ok(Number.isInteger(v), 'integer')
      assert.ok(v >= 0 && v <= 10 * ROUNDS, `0..50, got ${v}`)
    }
    assert.ok(Object.values(scores).some((v) => v > 0), 'somebody scored')
    assert.deepEqual(JSON.parse(JSON.stringify(state)), state, 'JSON-serialisable')
  }
})

test('tap: the cue is hidden 1.5–4.5 s into each round and is deterministic per room', () => {
  const room = tableRoom(5)
  const { state, now } = until(room, tap.init(makeCtx(room, T0)), T0, 'wait', 0)
  const offset = state.cueAt - state.roundStartedAt
  assert.ok(offset >= CUE_MIN_MS && offset < CUE_MIN_MS + CUE_SPREAD_MS, `offset ${offset}`)
  assert.ok(state.phaseEndsAt >= state.cueAt + TAP_WINDOW_MS, 'phaseEndsAt is only an upper bound')
  assert.equal(now - T0 >= READY_MS, true)
  // same room + seed → same cue offset
  const again = until(room, tap.init(makeCtx(room, T0)), T0, 'wait', 0).state
  assert.equal(again.cueAt - again.roundStartedAt, offset)
  // and the phase only flips to 'go' once the cue time has passed
  const before = tap.tick(state, makeCtx(room, state.cueAt - 1))
  assert.equal(before, null)
  const after = tap.tick(state, makeCtx(room, state.cueAt))
  assert.equal(after.phase, 'go')
  assert.equal(after.phaseEndsAt, state.cueAt + TAP_WINDOW_MS)
})

test('tap: first valid tap scores 10, then 6, 4 and 2; ranks follow reaction time', () => {
  const room = tableRoom(11, { humans: 4, bots: 0 })
  let { state } = until(room, tap.init(makeCtx(room, T0)), T0, 'wait', 0)
  const cue = state.cueAt
  state = tap.move(state, 'h2', { type: 'tap' }, makeCtx(room, cue + 300))
  state = tap.move(state, 'h0', { type: 'tap' }, makeCtx(room, cue + 410))
  state = tap.move(state, 'h3', { type: 'tap' }, makeCtx(room, cue + 500))
  // arrives last but reacted fastest → re-ranked to 1st
  state = tap.move(state, 'h1', { type: 'tap' }, makeCtx(room, cue + 250))
  const r = state.taps[0]
  assert.deepEqual([r.h1.rank, r.h2.rank, r.h0.rank, r.h3.rank], [1, 2, 3, 4])
  assert.deepEqual([r.h1.points, r.h2.points, r.h0.points, r.h3.points], [10, 6, 4, 2])
  assert.equal(r.h1.ms, 250)
  assert.deepEqual(state.scores, { h0: 4, h1: 10, h2: 6, h3: 2 })
  // everyone tapped → the round ends right away
  const next = tap.tick(state, makeCtx(room, cue + 600))
  assert.equal(next.phase, 'reveal')
  assert.equal(next.phaseEndsAt, cue + 600 + REVEAL_MS)
})

test('tap: a false start costs 3, locks you out for the round, and totals never go below 0', () => {
  const room = tableRoom(21, { humans: 2, bots: 0 })
  let { state, now } = until(room, tap.init(makeCtx(room, T0)), T0, 'wait', 0)
  // round 1: h0 jumps the gun at 0 points → stays at 0
  state = tap.move(state, 'h0', { type: 'tap' }, makeCtx(room, state.cueAt - 200))
  assert.equal(state.taps[0].h0.falseStart, true)
  assert.equal(state.taps[0].h0.points, FALSE_START_POINTS)
  assert.equal(state.scores.h0, 0, 'never below 0')
  // locked out: a second tap this round (even after the cue) is rejected
  assert.equal(tap.move(state, 'h0', { type: 'tap' }, makeCtx(room, state.cueAt + 100)), null)
  state = tap.move(state, 'h1', { type: 'tap' }, makeCtx(room, state.cueAt + 350))
  assert.equal(state.scores.h1, 10)
  ;({ state, now } = until(room, state, now, 'wait', 1))
  // round 2: h0 wins (10), round 3: h0 false-starts → 7
  state = tap.move(state, 'h0', { type: 'tap' }, makeCtx(room, state.cueAt + 280))
  assert.equal(state.scores.h0, 10)
  ;({ state, now } = until(room, state, now, 'wait', 2))
  state = tap.move(state, 'h0', { type: 'tap' }, makeCtx(room, state.roundStartedAt + 100))
  assert.equal(state.scores.h0, 10 + FALSE_START_POINTS)
  assert.equal(state.taps[2].h0.ms < 0, true)
})

test('tap: invalid, out-of-phase, duplicate and late taps are rejected', () => {
  const room = tableRoom(31, { humans: 2, bots: 1 })
  let state = tap.init(makeCtx(room, T0))
  assert.equal(tap.move(state, 'h0', { type: 'tap' }, makeCtx(room, T0 + 10)), null, 'not during get-ready')
  let now
  ;({ state, now } = until(room, state, T0, 'wait', 0))
  assert.equal(tap.move(state, 'h0', { type: 'jump' }, makeCtx(room, state.cueAt + 100)), null, 'unknown action')
  assert.equal(tap.move(state, 'h0', null, makeCtx(room, state.cueAt + 100)), null, 'no action')
  assert.equal(tap.move(state, 'stranger', { type: 'tap' }, makeCtx(room, state.cueAt + 100)), null, 'not a player')
  assert.equal(tap.move(state, '__proto__', { type: 'tap' }, makeCtx(room, state.cueAt + 100)), null, 'not a player')
  assert.equal(tap.move(state, 'h0', { type: 'tap' }, makeCtx(room, state.cueAt + TAP_WINDOW_MS + 1)), null, 'too late')
  const once = tap.move(state, 'h0', { type: 'tap' }, makeCtx(room, state.cueAt + 400))
  assert.ok(once)
  assert.equal(tap.move(once, 'h0', { type: 'tap' }, makeCtx(room, state.cueAt + 500)), null, 'duplicate')
  // nobody else taps → the round closes 2.5 s after the cue
  state = once
  assert.equal(tap.tick(tap.tick(state, makeCtx(room, state.cueAt)), makeCtx(room, state.cueAt + TAP_WINDOW_MS - 1)), null)
  ;({ state, now } = until(room, state, now, 'reveal', 0))
  assert.ok(now >= state.cueAt + TAP_WINDOW_MS)
  assert.equal(tap.move(state, 'h1', { type: 'tap' }, makeCtx(room, now)), null, 'not during the reveal')
  assert.equal(tap.bot(state, 'b0', makeCtx(room, now)), null, 'bots wait during the reveal')
})

test('tap: everyone false-starting ends the round before the cue', () => {
  const room = tableRoom(41, { humans: 2, bots: 0 })
  let { state } = until(room, tap.init(makeCtx(room, T0)), T0, 'wait', 0)
  const t = state.roundStartedAt + 300
  state = tap.move(state, 'h0', { type: 'tap' }, makeCtx(room, t))
  state = tap.move(state, 'h1', { type: 'tap' }, makeCtx(room, t + 10))
  const next = tap.tick(state, makeCtx(room, t + 20))
  assert.equal(next.phase, 'reveal')
})

test('tap: bots react 320–1100 ms after the cue, sometimes jump the gun or miss', () => {
  let falseStarts = 0
  let misses = 0
  let taps = 0
  for (let seed = 1; seed <= 60; seed++) {
    const room = tableRoom(seed, { humans: 0, bots: 6 })
    const { state } = play(room, { step: 25 })
    for (const round of Object.values(state.taps)) {
      for (const t of Object.values(round)) {
        if (t.falseStart) falseStarts++
        else {
          taps++
          assert.ok(t.ms >= BOT.reactMin && t.ms <= BOT.reactMax, `reaction ${t.ms}`)
        }
      }
    }
    for (let r = 0; r < ROUNDS; r++) misses += room.players.filter((p) => !state.taps[r]?.[p.id]).length
  }
  const total = falseStarts + misses + taps
  assert.equal(total, 60 * 6 * ROUNDS)
  assert.ok(falseStarts / total > 0.02 && falseStarts / total < 0.14, `false-start rate ${falseStarts / total}`)
  assert.ok(misses / total > 0.04 && misses / total < 0.18, `miss rate ${misses / total}`)
})

test('tap: a bot plan never fires a valid tap before the cue', () => {
  const room = tableRoom(77, { humans: 0, bots: 8 })
  const { state } = until(room, tap.init(makeCtx(room, T0)), T0, 'wait', 0)
  for (const p of room.players) {
    const plan = botPlan(state, p.id, makeCtx(room, T0))
    if (plan.kind === 'tap') assert.ok(plan.at >= state.cueAt + BOT.reactMin)
    if (plan.kind === 'false') assert.ok(plan.at < state.cueAt && plan.at >= state.roundStartedAt)
    const early = tap.bot(state, p.id, makeCtx(room, state.roundStartedAt))
    assert.equal(early, null, 'nobody taps the instant the round opens')
  }
})

test('tap: versus mode — team players score and team totals add up', () => {
  const room = versusRoom(3)
  // the human taps 260 ms after every cue
  const { state } = play(room, {
    step: 20,
    human: (st, now) => {
      if ((st.phase === 'wait' || st.phase === 'go') && now >= st.cueAt + 260 && !st.taps[st.round]?.a) return tap.move(st, 'a', { type: 'tap' }, makeCtx(room, now))
      return null
    },
  })
  assert.ok(tap.isOver(state))
  const scores = tap.scores(state)
  assert.ok(scores.a >= 10 * 3, `the fast human mostly wins rounds (got ${scores.a})`)
  const res = rankScores(scores, room.players, room.teams)
  assert.equal(res.teamTotals.T5, scores.a + scores.b)
  assert.equal(res.teamTotals.T3, scores.c + scores.d)
  for (const v of Object.values(scores)) assert.ok(Number.isInteger(v) && v >= 0)
})
