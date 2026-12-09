// Spice Quiz — REFERENCE game logic (read this first when writing a new game).
//
// Real-time: every player sees the same question at the same moment and races to answer.
// Right answers score 10 + a speed bonus of up to 5. Six questions per match.
// Table mode: free-for-all between everyone at the table. Versus: each table's points add up.
//
// A logic module is pure and JSON-serialisable (see games/README.md for the full contract):
//   init(ctx) → state · move(state, playerId, action, ctx) → state|null · tick(state, ctx) → state|null
//   bot(state, playerId, ctx) → action|null · isOver(state) → bool · scores(state) → { id: points }
// Never call Date.now() or Math.random() here: use ctx.now and ctx.rand(salt) / ctx.rng.

import { QUESTIONS } from './questions.js'
import { shuffle } from '../engine.js'

export const ROUNDS = 6
export const ANSWER_MS = 15_000
export const REVEAL_MS = 3_500
export const READY_MS = 3_000 // "Get ready" countdown before question 1

const quiz = {
  id: 'quiz',
  title: 'Spice Quiz',
  emoji: '🌶️',
  tint: 'tomato',
  tagline: 'Race your table to the right answer',
  kind: 'realtime',
  minPlayers: 2,
  maxPlayers: 8,
  duration: '~2 min',
  howTo: [
    'Everyone gets the same food question at the same time.',
    'Tap your answer before the 15-second timer runs out.',
    'Right answers score 10, plus up to 5 for being fast.',
    'Six questions. Most points wins. In table-vs-table, every teammate’s points add up.',
  ],

  init(ctx) {
    // Pick six questions and shuffle each one's options, so the right answer isn't always "B".
    const questions = shuffle(QUESTIONS, ctx.rng)
      .slice(0, ROUNDS)
      .map((q) => {
        const order = shuffle(q.options.map((_, i) => i), ctx.rng)
        return { q: q.q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer), fact: q.fact }
      })
    return {
      round: 0,
      questions,
      phase: 'ready', // 'ready' → 'question' → 'reveal' → 'question' … → 'done'
      phaseStartedAt: ctx.now,
      phaseEndsAt: ctx.now + READY_MS,
      answers: {}, // { [round]: { [playerId]: { choice, at, correct, points } } }
      scores: Object.fromEntries(ctx.room.players.map((p) => [p.id, 0])),
    }
  },

  move(state, playerId, action, ctx) {
    if (action?.type !== 'answer' || state.phase !== 'question') return null
    if (!Object.hasOwn(state.scores, playerId)) return null // not in this match
    if (ctx.now > state.phaseEndsAt) return null // too late: the timer ran out
    const round = state.answers[state.round] ?? {}
    if (round[playerId]) return null // already answered
    const q = state.questions[state.round]
    const choice = action.choice
    if (!Number.isInteger(choice) || choice < 0 || choice >= q.options.length) return null
    const correct = choice === q.answer
    const left = Math.max(0, state.phaseEndsAt - ctx.now)
    const points = correct ? 10 + Math.round((5 * left) / ANSWER_MS) : 0
    return {
      ...state,
      answers: { ...state.answers, [state.round]: { ...round, [playerId]: { choice, at: ctx.now, correct, points } } },
      scores: { ...state.scores, [playerId]: (state.scores[playerId] ?? 0) + points },
    }
  },

  tick(state, ctx) {
    const { now } = ctx
    if (state.phase === 'ready' && now >= state.phaseEndsAt) {
      return { ...state, phase: 'question', phaseStartedAt: now, phaseEndsAt: now + ANSWER_MS }
    }
    if (state.phase === 'question') {
      const answered = Object.keys(state.answers[state.round] ?? {}).length
      if (now >= state.phaseEndsAt || answered >= ctx.room.players.length) {
        return { ...state, phase: 'reveal', phaseStartedAt: now, phaseEndsAt: now + REVEAL_MS }
      }
    }
    if (state.phase === 'reveal' && now >= state.phaseEndsAt) {
      if (state.round + 1 >= state.questions.length) return { ...state, phase: 'done', phaseStartedAt: now, phaseEndsAt: now }
      return { ...state, round: state.round + 1, phase: 'question', phaseStartedAt: now, phaseEndsAt: now + ANSWER_MS }
    }
    return null
  },

  bot(state, playerId, ctx) {
    if (state.phase !== 'question' || state.answers[state.round]?.[playerId]) return null
    const delay = 2_500 + ctx.rand(`${playerId}:${state.round}:delay`) * 8_000
    if (ctx.now < state.phaseStartedAt + delay) return null
    const q = state.questions[state.round]
    const right = ctx.rand(`${playerId}:${state.round}:right`) < 0.6
    if (right) return { type: 'answer', choice: q.answer }
    const wrong = q.options.map((_, i) => i).filter((i) => i !== q.answer)
    return { type: 'answer', choice: wrong[Math.floor(ctx.rand(`${playerId}:${state.round}:pick`) * wrong.length)] }
  },

  isOver: (state) => state.phase === 'done',
  scores: (state) => state.scores,
}

export default quiz
