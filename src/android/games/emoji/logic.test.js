// node --test — Emoji Dish Guess rules (pure logic, no store).
import test from 'node:test'
import assert from 'node:assert/strict'
import emoji, { ROUNDS, READY_MS, ANSWER_MS, REVEAL_MS, FIRST_POINTS, RIGHT_POINTS, OPTIONS, BOT } from './logic.js'
import { CLUES } from './clues.js'
import { makeCtx, rankScores } from '../engine.js'

const T0 = 2_000_000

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

function play(room, { step = 250, human = null } = {}) {
  let state = emoji.init(makeCtx(room, T0))
  let now = T0
  let guard = 0
  while (!emoji.isOver(state) && guard++ < 5_000) {
    now += step
    const ctx = makeCtx(room, now)
    state = emoji.tick(state, ctx) ?? state
    for (const p of room.players) {
      if (!p.bot) continue
      const a = emoji.bot(state, p.id, ctx)
      if (!a) continue
      state = emoji.move(state, p.id, a, ctx) ?? state
      state = emoji.tick(state, ctx) ?? state
    }
    if (human) state = human(state, now) ?? state
  }
  return { state, now }
}

function toQuestion(room, state, now = T0) {
  const t = now + READY_MS
  const next = emoji.tick(state, makeCtx(room, t))
  assert.equal(next.phase, 'question')
  return { state: next, now: t }
}

test('emoji: metadata follows the contract', () => {
  assert.equal(emoji.id, 'emoji')
  assert.equal(emoji.kind, 'realtime')
  assert.equal(emoji.tint, 'ocean')
  assert.equal(emoji.minPlayers, 2)
  assert.equal(emoji.maxPlayers, 8)
  assert.ok(!emoji.stub)
  assert.ok(emoji.howTo.length >= 3 && emoji.howTo.length <= 4)
  for (const k of ['title', 'emoji', 'tagline', 'duration']) assert.ok(emoji[k], k)
})

test('emoji: the clue bank is big enough and every round has 1 right + 3 decoys', () => {
  assert.ok(CLUES.length >= 24)
  assert.equal(new Set(CLUES.map((c) => c.answer)).size, CLUES.length, 'dish names are unique')
  assert.equal(new Set(CLUES.map((c) => c.emoji)).size, CLUES.length, 'clues are unique')
  for (const c of CLUES) assert.ok(c.emoji && c.answer && c.kind && c.read, c.answer)
  for (let seed = 1; seed <= 30; seed++) {
    const state = emoji.init(makeCtx(tableRoom(seed), T0))
    assert.equal(state.rounds.length, ROUNDS)
    assert.equal(new Set(state.rounds.map((r) => r.emoji)).size, ROUNDS, 'no repeated clue in a match')
    for (const r of state.rounds) {
      assert.equal(r.options.length, OPTIONS)
      assert.equal(new Set(r.options).size, OPTIONS)
      const clue = CLUES.find((c) => c.emoji === r.emoji)
      assert.equal(r.options[r.answer], clue.answer)
      // decoys come from the same kind of dish when there are enough of them
      const sameKind = CLUES.filter((c) => c.kind === clue.kind).length - 1
      const decoyKinds = r.options.filter((_, i) => i !== r.answer).map((name) => CLUES.find((c) => c.answer === name).kind)
      assert.equal(decoyKinds.filter((k) => k === clue.kind).length, Math.min(3, sameKind))
    }
  }
})

test('emoji: a full match with bots reaches the end with sane integer scores', () => {
  for (const seed of [1, 2, 3, 77, 4242]) {
    const room = tableRoom(seed, { humans: 0, bots: 5 })
    const { state } = play(room)
    assert.ok(emoji.isOver(state))
    const scores = emoji.scores(state)
    assert.deepEqual(Object.keys(scores).sort(), room.players.map((p) => p.id).sort())
    for (const v of Object.values(scores)) {
      assert.ok(Number.isInteger(v))
      assert.ok(v >= 0 && v <= FIRST_POINTS * ROUNDS, `0..60, got ${v}`)
    }
    assert.ok(Object.values(scores).some((v) => v > 0))
    assert.deepEqual(JSON.parse(JSON.stringify(state)), state, 'JSON-serialisable')
  }
})

test('emoji: first right guess scores 10, later right guesses 6, wrong 0', () => {
  const room = tableRoom(5, { humans: 4, bots: 0 })
  let { state, now } = toQuestion(room, emoji.init(makeCtx(room, T0)))
  const r = state.rounds[0]
  const wrong = (r.answer + 1) % OPTIONS
  state = emoji.move(state, 'h3', { type: 'guess', choice: wrong }, makeCtx(room, now + 900)) // wrong first: no bonus
  state = emoji.move(state, 'h1', { type: 'guess', choice: r.answer }, makeCtx(room, now + 1500))
  state = emoji.move(state, 'h0', { type: 'guess', choice: r.answer }, makeCtx(room, now + 2500))
  const a = state.answers[0]
  assert.deepEqual([a.h3.correct, a.h3.first, a.h3.points], [false, false, 0])
  assert.deepEqual([a.h1.correct, a.h1.first, a.h1.points], [true, true, FIRST_POINTS])
  assert.deepEqual([a.h0.correct, a.h0.first, a.h0.points], [true, false, RIGHT_POINTS])
  assert.equal(a.h1.ms, 1500)
  assert.deepEqual(state.scores, { h0: 6, h1: 10, h2: 0, h3: 0 })
  // not everyone has answered → still open; the last guess closes the round early
  assert.equal(emoji.tick(state, makeCtx(room, now + 3000)), null)
  state = emoji.move(state, 'h2', { type: 'guess', choice: r.answer }, makeCtx(room, now + 3100))
  const next = emoji.tick(state, makeCtx(room, now + 3200))
  assert.equal(next.phase, 'reveal')
  assert.equal(next.phaseEndsAt, now + 3200 + REVEAL_MS)
})

test('emoji: invalid, out-of-phase, duplicate and late guesses are rejected', () => {
  const room = tableRoom(9, { humans: 2, bots: 1 })
  let state = emoji.init(makeCtx(room, T0))
  assert.equal(emoji.move(state, 'h0', { type: 'guess', choice: 0 }, makeCtx(room, T0 + 10)), null, 'not during get-ready')
  let now
  ;({ state, now } = toQuestion(room, state))
  const ctx = makeCtx(room, now + 1000)
  assert.equal(emoji.move(state, 'h0', { type: 'answer', choice: 0 }, ctx), null, 'wrong action type')
  assert.equal(emoji.move(state, 'h0', { type: 'guess', choice: 4 }, ctx), null, 'out of range')
  assert.equal(emoji.move(state, 'h0', { type: 'guess', choice: -1 }, ctx), null, 'negative')
  assert.equal(emoji.move(state, 'h0', { type: 'guess', choice: 1.5 }, ctx), null, 'not an integer')
  assert.equal(emoji.move(state, 'h0', { type: 'guess', choice: null }, ctx), null, 'missing')
  assert.equal(emoji.move(state, 'h0', { type: 'guess', choice: '1' }, ctx), null, 'not a number')
  assert.equal(emoji.move(state, 'nobody', { type: 'guess', choice: 0 }, ctx), null, 'not a player')
  assert.equal(emoji.move(state, 'h0', { type: 'guess', choice: 0 }, makeCtx(room, state.phaseEndsAt + 1)), null, 'too late')
  const once = emoji.move(state, 'h0', { type: 'guess', choice: 0 }, ctx)
  assert.ok(once)
  assert.equal(emoji.move(once, 'h0', { type: 'guess', choice: 1 }, ctx), null, 'one guess per round')
  // time runs out → reveal; guesses are closed
  const rev = emoji.tick(once, makeCtx(room, once.phaseEndsAt))
  assert.equal(rev.phase, 'reveal')
  assert.equal(emoji.move(rev, 'h1', { type: 'guess', choice: 0 }, makeCtx(room, once.phaseEndsAt + 10)), null, 'not during the reveal')
  assert.equal(emoji.bot(rev, 'b0', makeCtx(room, once.phaseEndsAt + 10)), null)
  // reveal → next round, answers reset for the new round
  const r2 = emoji.tick(rev, makeCtx(room, rev.phaseEndsAt))
  assert.equal(r2.phase, 'question')
  assert.equal(r2.round, 1)
  assert.equal(r2.phaseEndsAt - r2.phaseStartedAt, ANSWER_MS)
  assert.ok(emoji.move(r2, 'h0', { type: 'guess', choice: 0 }, makeCtx(room, rev.phaseEndsAt + 500)))
})

test('emoji: bots answer 2–9 s in and are right about half the time', () => {
  let right = 0
  let total = 0
  for (let seed = 1; seed <= 40; seed++) {
    const room = tableRoom(seed, { humans: 0, bots: 6 })
    const { state } = play(room, { step: 100 })
    for (const round of Object.values(state.answers)) {
      for (const a of Object.values(round)) {
        total++
        if (a.correct) right++
        assert.ok(a.ms >= BOT.minDelay && a.ms <= BOT.minDelay + BOT.spread + 200, `answered at ${a.ms}`)
      }
    }
  }
  assert.ok(total > 1000)
  assert.ok(right / total > 0.45 && right / total < 0.65, `right rate ${right / total}`)
})

test('emoji: versus mode — team players score and team totals add up', () => {
  const room = versusRoom(13)
  const { state } = play(room, {
    human: (st, now) => {
      // the human always knows the dish and answers 1.2 s in
      if (st.phase === 'question' && now >= st.phaseStartedAt + 1200 && !st.answers[st.round]?.a) {
        return emoji.move(st, 'a', { type: 'guess', choice: st.rounds[st.round].answer }, makeCtx(room, now))
      }
      return null
    },
  })
  assert.ok(emoji.isOver(state))
  const scores = emoji.scores(state)
  assert.equal(scores.a, FIRST_POINTS * ROUNDS, 'first every round')
  const res = rankScores(scores, room.players, room.teams)
  assert.equal(res.teamTotals.T5, scores.a + scores.b)
  assert.equal(res.teamTotals.T3, scores.c + scores.d)
  assert.equal(res.winnerTeam, res.teamTotals.T5 >= res.teamTotals.T3 ? (res.draw ? null : 'T5') : 'T3')
})
