// Emoji Dish Guess — realtime (see games/README.md for the logic contract).
//
// Six rounds. Everyone sees the same emoji clue (🧈🐔) and four dish names; one is right.
// 12 seconds per round, one guess each. The first right guess scores 10, every other right
// guess 6, a wrong guess 0. A reveal shows the dish, who got it and who was first.
// Table mode: free-for-all. Versus: teammates' points add up.
//
// Pure + JSON-serialisable: no Date.now / Math.random — use ctx.now, ctx.rand(salt), ctx.rng.

import { CLUES } from './clues.js'
import { shuffle } from '../engine.js'

export const ROUNDS = 6
export const READY_MS = 3_000 // "Get ready" countdown before round 1
export const ANSWER_MS = 12_000
export const REVEAL_MS = 3_800
export const FIRST_POINTS = 10
export const RIGHT_POINTS = 6
export const OPTIONS = 4

/** Bot model: answers 2–9 s into the round, right about 55% of the time. */
export const BOT = { minDelay: 2_000, spread: 7_000, right: 0.55 }

/** One round: the clue plus 1 right + 3 decoys (same kind of dish first, so they look plausible). */
function makeRound(clue, rng) {
  const same = shuffle(
    CLUES.filter((c) => c.kind === clue.kind && c.answer !== clue.answer),
    rng,
  )
  const other = shuffle(
    CLUES.filter((c) => c.kind !== clue.kind),
    rng,
  )
  const decoys = [...same, ...other].slice(0, OPTIONS - 1).map((c) => c.answer)
  const options = shuffle([clue.answer, ...decoys], rng)
  return { emoji: clue.emoji, read: clue.read, options, answer: options.indexOf(clue.answer) }
}

const emoji = {
  id: 'emoji',
  title: 'Emoji Dish Guess',
  emoji: '🤔',
  tint: 'ocean',
  tagline: 'Read the emoji, name the dish first',
  kind: 'realtime',
  minPlayers: 2,
  maxPlayers: 8,
  duration: '~2 min',
  howTo: [
    'Everyone sees the same emoji clue for a dish, like 🧈🐔.',
    'Pick the dish from four choices. You get one guess and 12 seconds.',
    'First right guess scores 10. Every other right guess scores 6.',
    'Six rounds. In table-vs-table, every teammate’s points add up.',
  ],

  init(ctx) {
    const rounds = shuffle(CLUES, ctx.rng)
      .slice(0, ROUNDS)
      .map((clue) => makeRound(clue, ctx.rng))
    return {
      round: 0,
      rounds,
      phase: 'ready', // 'ready' → 'question' → 'reveal' → 'question' … → 'done'
      phaseStartedAt: ctx.now,
      phaseEndsAt: ctx.now + READY_MS,
      answers: {}, // { [round]: { [playerId]: { choice, at, ms, correct, first, points } } }
      scores: Object.fromEntries(ctx.room.players.map((p) => [p.id, 0])),
    }
  },

  move(state, playerId, action, ctx) {
    if (action?.type !== 'guess' || state.phase !== 'question') return null
    if (!Object.hasOwn(state.scores, playerId)) return null // not in this match
    if (ctx.now > state.phaseEndsAt) return null // too late: the timer ran out
    const round = state.answers[state.round] ?? {}
    if (round[playerId]) return null // one guess per round
    const r = state.rounds[state.round]
    const choice = action.choice
    if (!Number.isInteger(choice) || choice < 0 || choice >= r.options.length) return null
    const correct = choice === r.answer
    const first = correct && !Object.values(round).some((a) => a.correct)
    const points = correct ? (first ? FIRST_POINTS : RIGHT_POINTS) : 0
    const entry = { choice, at: ctx.now, ms: Math.max(0, ctx.now - state.phaseStartedAt), correct, first, points }
    return {
      ...state,
      answers: { ...state.answers, [state.round]: { ...round, [playerId]: entry } },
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
      if (state.round + 1 >= state.rounds.length) return { ...state, phase: 'done', phaseStartedAt: now, phaseEndsAt: now }
      return { ...state, round: state.round + 1, phase: 'question', phaseStartedAt: now, phaseEndsAt: now + ANSWER_MS }
    }
    return null
  },

  bot(state, playerId, ctx) {
    if (state.phase !== 'question' || state.answers[state.round]?.[playerId]) return null
    const salt = `emoji:${playerId}:${state.round}`
    const delay = BOT.minDelay + ctx.rand(`${salt}:delay`) * BOT.spread
    if (ctx.now < state.phaseStartedAt + delay) return null
    const r = state.rounds[state.round]
    if (ctx.rand(`${salt}:right`) < BOT.right) return { type: 'guess', choice: r.answer }
    const wrong = r.options.map((_, i) => i).filter((i) => i !== r.answer)
    return { type: 'guess', choice: wrong[Math.floor(ctx.rand(`${salt}:pick`) * wrong.length)] }
  },

  isOver: (state) => state.phase === 'done',
  scores: (state) => state.scores,
}

export default emoji
