// Chili Tap — realtime reflex race (see games/README.md for the logic contract).
//
// Five rounds. Each round opens with "wait for it…" while a green chili sits on every phone.
// At a hidden cue time (1.5–4.5 s into the round) it turns red: TAP!
//   1st valid tap after the cue scores 10, 2nd 6, 3rd 4, everyone later 2.
//   Tapping before the cue is a false start: −3 and you sit out the rest of that round.
// A round ends when everyone has tapped (or false-started), or 2.5 s after the cue.
// A match total never drops below 0. Table mode: free-for-all. Versus: teammates' points add up.
//
// Pure + JSON-serialisable: no Date.now / Math.random — use ctx.now and ctx.rand(salt).
// `cueAt` lives in the state, but boards must only use it to show "TAP!" once `now` passes it.

export const ROUNDS = 5
export const READY_MS = 3_000 // "Get ready" countdown before round 1
export const CUE_MIN_MS = 1_500 // the cue comes 1.5 s …
export const CUE_SPREAD_MS = 3_000 // … to 4.5 s after the round starts
export const TAP_WINDOW_MS = 2_500 // the round closes this long after the cue
export const REVEAL_MS = 3_200 // results between rounds
export const PLACE_POINTS = [10, 6, 4] // 1st, 2nd, 3rd valid tap
export const LATE_POINTS = 2 // 4th and later
export const FALSE_START_POINTS = -3

/** Bot reaction model (ms after the cue) and fumble odds. */
export const BOT = { reactMin: 320, reactMax: 1_100, falseStart: 0.07, miss: 0.1 }

const isBot = (ctx, playerId) => !!ctx.room.players.find((p) => p.id === playerId)?.bot

/**
 * What a demo player does this round — the same on every phone (seeded by room + player + round):
 *   { kind: 'miss' } | { kind: 'false', at } (jumps the gun) | { kind: 'tap', at } (reacts to the cue)
 */
export function botPlan(state, playerId, ctx) {
  const salt = `tap:${playerId}:${state.round}`
  const fate = ctx.rand(`${salt}:fate`)
  if (fate < BOT.falseStart) {
    // somewhere between 0.4 s into the round and 0.25 s before the cue
    const span = Math.max(0, state.cueAt - state.roundStartedAt - 650)
    return { kind: 'false', at: state.roundStartedAt + 400 + Math.floor(ctx.rand(`${salt}:early`) * span) }
  }
  if (fate < BOT.falseStart + BOT.miss) return { kind: 'miss' }
  return { kind: 'tap', at: state.cueAt + BOT.reactMin + Math.floor(ctx.rand(`${salt}:react`) * (BOT.reactMax - BOT.reactMin)) }
}

/** Re-rank the valid taps of one round by reaction time (ties: whoever's tap arrived first). */
function rankRound(taps) {
  const valid = Object.entries(taps)
    .filter(([, t]) => !t.falseStart)
    .sort(([, a], [, b]) => a.ms - b.ms || a.n - b.n)
  const out = { ...taps }
  valid.forEach(([id, t], i) => {
    out[id] = { ...t, rank: i + 1, points: PLACE_POINTS[i] ?? LATE_POINTS }
  })
  return out
}

/** Match totals: round by round, never below 0. */
function totals(state, taps) {
  const scores = Object.fromEntries(Object.keys(state.scores).map((id) => [id, 0]))
  for (let r = 0; r < ROUNDS; r++) {
    const round = taps[r]
    if (!round) continue
    for (const id of Object.keys(scores)) if (round[id]) scores[id] = Math.max(0, scores[id] + round[id].points)
  }
  return scores
}

function startRound(state, round, now, ctx) {
  const cueAt = now + CUE_MIN_MS + Math.floor(ctx.rand(`tap:cue:${round}`) * CUE_SPREAD_MS)
  return {
    ...state,
    round,
    phase: 'wait', // 'ready' → ('wait' → 'go' → 'reveal') × 5 → 'done'
    roundStartedAt: now,
    phaseStartedAt: now,
    // Upper bound only, so a generic countdown can never give the cue away.
    phaseEndsAt: now + CUE_MIN_MS + CUE_SPREAD_MS + TAP_WINDOW_MS,
    cueAt,
  }
}

const reveal = (state, now) => ({ ...state, phase: 'reveal', phaseStartedAt: now, phaseEndsAt: now + REVEAL_MS })
const everyoneIn = (state, ctx) => ctx.room.players.every((p) => state.taps[state.round]?.[p.id])

const tap = {
  id: 'tap',
  title: 'Chili Tap',
  emoji: '🌶️',
  tint: 'saffron',
  tagline: 'Fastest finger at the table wins',
  kind: 'realtime',
  minPlayers: 2,
  maxPlayers: 8,
  duration: '~1 min',
  howTo: [
    'Watch the green chili. When it turns red, tap it as fast as you can.',
    'Fastest tap scores 10, then 6, then 4. Everyone else who taps gets 2.',
    'Tap too early and you lose 3 points and sit out that round.',
    'Five rounds. In table-vs-table, every teammate’s points add up.',
  ],

  init(ctx) {
    return {
      round: 0,
      phase: 'ready',
      phaseStartedAt: ctx.now,
      phaseEndsAt: ctx.now + READY_MS,
      roundStartedAt: null,
      cueAt: null,
      taps: {}, // { [round]: { [playerId]: { at, ms, falseStart, n, rank?, points } } }  ms < 0 = false start
      scores: Object.fromEntries(ctx.room.players.map((p) => [p.id, 0])),
    }
  },

  move(state, playerId, action, ctx) {
    if (action?.type !== 'tap' || (state.phase !== 'wait' && state.phase !== 'go')) return null
    if (!Object.hasOwn(state.scores, playerId)) return null // not in this match
    const round = state.taps[state.round] ?? {}
    if (round[playerId]) return null // already tapped / locked out after a false start
    // A demo player's tap counts at the moment it planned (the game server only wakes 4×/s).
    let at = ctx.now
    if (isBot(ctx, playerId)) {
      const plan = botPlan(state, playerId, ctx)
      if (plan.at != null) at = Math.min(ctx.now, plan.at)
    }
    if (at > state.cueAt + TAP_WINDOW_MS) return null // too late: the round is closing
    const falseStart = at < state.cueAt
    const entry = { at, ms: at - state.cueAt, falseStart, n: Object.keys(round).length, rank: null, points: falseStart ? FALSE_START_POINTS : 0 }
    const nextRound = falseStart ? { ...round, [playerId]: entry } : rankRound({ ...round, [playerId]: entry })
    const taps = { ...state.taps, [state.round]: nextRound }
    return { ...state, taps, scores: totals(state, taps) }
  },

  tick(state, ctx) {
    const { now } = ctx
    if (state.phase === 'ready') return now >= state.phaseEndsAt ? startRound(state, 0, now, ctx) : null
    if (state.phase === 'wait') {
      if (everyoneIn(state, ctx)) return reveal(state, now) // everyone jumped the gun
      if (now < state.cueAt) return null
      const go = { ...state, phase: 'go', phaseStartedAt: state.cueAt, phaseEndsAt: state.cueAt + TAP_WINDOW_MS }
      return now >= go.phaseEndsAt ? reveal(go, now) : go
    }
    if (state.phase === 'go') return now >= state.phaseEndsAt || everyoneIn(state, ctx) ? reveal(state, now) : null
    if (state.phase === 'reveal' && now >= state.phaseEndsAt) {
      if (state.round + 1 >= ROUNDS) return { ...state, phase: 'done', phaseStartedAt: now, phaseEndsAt: now }
      return startRound(state, state.round + 1, now, ctx)
    }
    return null
  },

  bot(state, playerId, ctx) {
    if ((state.phase !== 'wait' && state.phase !== 'go') || state.taps[state.round]?.[playerId]) return null
    const plan = botPlan(state, playerId, ctx)
    if (plan.kind === 'miss' || ctx.now < plan.at) return null
    return { type: 'tap' }
  },

  isOver: (state) => state.phase === 'done',
  scores: (state) => state.scores,
}

export default tap
