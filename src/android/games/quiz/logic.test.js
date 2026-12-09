// node --test — Spice Quiz rules (pure logic; the store test covers a full room).
import test from 'node:test'
import assert from 'node:assert/strict'
import quiz, { ROUNDS, READY_MS, ANSWER_MS } from './logic.js'
import { QUESTIONS } from './questions.js'
import { makeCtx } from '../engine.js'

const T0 = 3_000_000
const room = {
  id: 'R1',
  mode: 'table',
  teams: ['T5'],
  players: [
    { id: 'h0', name: 'Aarav', table: 'T5', team: null, bot: false },
    { id: 'b0', name: 'Bela', table: 'T5', team: null, bot: true },
  ],
  seed: 99,
  moveNo: 0,
}

test('quiz: the bank has 30+ well-formed questions', () => {
  assert.ok(QUESTIONS.length >= 30)
  assert.equal(new Set(QUESTIONS.map((q) => q.q)).size, QUESTIONS.length)
  for (const q of QUESTIONS) {
    assert.equal(q.options.length, 4, q.q)
    assert.equal(new Set(q.options).size, 4, q.q)
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4, q.q)
    assert.ok(q.fact, q.q)
  }
})

test('quiz: options are shuffled per match but the right answer is kept', () => {
  const state = quiz.init(makeCtx(room, T0))
  assert.equal(state.questions.length, ROUNDS)
  for (const q of state.questions) {
    const src = QUESTIONS.find((x) => x.q === q.q)
    assert.equal(q.options[q.answer], src.options[src.answer])
    assert.deepEqual([...q.options].sort(), [...src.options].sort())
  }
})

test('quiz: late, non-integer, unknown-player and repeat answers are rejected', () => {
  let state = quiz.init(makeCtx(room, T0))
  state = quiz.tick(state, makeCtx(room, T0 + READY_MS))
  assert.equal(state.phase, 'question')
  const t = T0 + READY_MS
  const ctx = makeCtx(room, t + 1000)
  assert.equal(quiz.move(state, 'h0', { type: 'answer', choice: 1.5 }, ctx), null)
  assert.equal(quiz.move(state, 'h0', { type: 'answer', choice: null }, ctx), null)
  assert.equal(quiz.move(state, 'ghost', { type: 'answer', choice: 0 }, ctx), null)
  assert.equal(quiz.move(state, 'h0', { type: 'answer', choice: 0 }, makeCtx(room, t + ANSWER_MS + 1)), null)
  const q = state.questions[0]
  const ok = quiz.move(state, 'h0', { type: 'answer', choice: q.answer }, ctx)
  assert.ok(ok.answers[0].h0.correct)
  assert.ok(ok.scores.h0 >= 10 && ok.scores.h0 <= 15)
  assert.equal(quiz.move(ok, 'h0', { type: 'answer', choice: q.answer }, ctx), null)
})
