// Memory Feast — turn-based pairs on one shared board (see games/README.md for the contract).
//
// 16 face-down cards = 8 dish pairs. On your turn flip two cards: a pair scores 10 and you go
// again; a miss stays visible for a moment, then both turn back and the next player goes.
// 25 s per turn (the turn passes if it runs out). The game ends when every pair is found.
// Table mode: free-for-all in join order. Versus: turns alternate between the two tables.
//
// Pure: no Date.now / Math.random — time comes from ctx.now, randomness from ctx.rng / ctx.rand.

import { shuffle, turnOrder } from '../engine.js'

export const PAIRS = 8
export const PAIR_POINTS = 10
export const TURN_MS = 25_000
export const MISS_MS = 1_400 // a missed pair stays face up this long
export const END_MS = 1_500 // the last pair stays on screen before the results

export const DISHES = [
  { key: 'curry', emoji: '🍛', name: 'Curry rice' },
  { key: 'momo', emoji: '🥟', name: 'Momos' },
  { key: 'naan', emoji: '🫓', name: 'Naan' },
  { key: 'pakora', emoji: '🧆', name: 'Pakora' },
  { key: 'mango', emoji: '🥭', name: 'Mango' },
  { key: 'chai', emoji: '🍵', name: 'Chai' },
  { key: 'chilli', emoji: '🌶️', name: 'Chilli' },
  { key: 'kulfi', emoji: '🍨', name: 'Kulfi' },
  { key: 'kebab', emoji: '🍢', name: 'Seekh kebab' },
  { key: 'coconut', emoji: '🥥', name: 'Coconut' },
  { key: 'handi', emoji: '🥘', name: 'Handi' },
  { key: 'lassi', emoji: '🥛', name: 'Lassi' },
]

/** Hide open cards and hand the turn to the next player. */
function nextTurn(state, now, extra = {}) {
  return {
    ...state,
    ...extra,
    open: [],
    hideAt: null,
    turn: (state.turn + 1) % state.order.length,
    turnNo: state.turnNo + 1,
    turnEndsAt: now + TURN_MS,
    lastAt: now,
  }
}

const isFree = (state, i) => state.matched[i] === undefined && !state.open.includes(i)

const memory = {
  id: 'memory',
  title: 'Memory Feast',
  emoji: '🃏',
  tint: 'plum',
  tagline: 'Take turns flipping cards to find dish pairs',
  kind: 'turns',
  minPlayers: 2,
  maxPlayers: 6,
  duration: '~2 min',
  howTo: [
    'Sixteen cards lie face down — eight pairs of dishes.',
    'On your turn, tap two cards to flip them over.',
    'Found a pair? You score 10 and go again. No match? They flip back and the next player goes.',
    'Watch the other players and remember where each dish is. You have 25 seconds per turn.',
    'When every pair is found, most points wins. In table-vs-table, turns swap between tables and teammates’ points add up.',
  ],

  init(ctx) {
    const dishes = shuffle(DISHES, ctx.rng).slice(0, PAIRS)
    const cards = shuffle([...dishes, ...dishes], ctx.rng).map((d) => ({ key: d.key, emoji: d.emoji, name: d.name }))
    return {
      cards,
      matched: {}, // { [cardIndex]: playerId who found the pair }
      open: [], // face-up cards of the current turn (0–2)
      seen: {}, // { [cardIndex]: true } — every card that has been face up (bots remember some)
      hideAt: null, // a missed pair turns back at this time, then the turn passes
      order: turnOrder(ctx.room.players, ctx.room.mode === 'versus' ? ctx.room.teams : null),
      turn: 0,
      turnNo: 0,
      turnEndsAt: ctx.now + TURN_MS,
      lastAt: ctx.now,
      flips: 0,
      last: null, // { by, a, b, match, at } | { by, timeout: true, at }
      scores: Object.fromEntries(ctx.room.players.map((p) => [p.id, 0])),
      phase: 'play', // 'play' → 'ending' → 'done'
      endsAt: null,
    }
  },

  move(state, playerId, action, ctx) {
    if (action?.type !== 'flip' || state.phase !== 'play' || state.hideAt) return null
    if (state.order[state.turn] !== playerId) return null
    const i = action.index
    if (!Number.isInteger(i) || i < 0 || i >= state.cards.length) return null
    if (!isFree(state, i) || state.open.length >= 2) return null
    const open = [...state.open, i]
    const base = { ...state, open, seen: { ...state.seen, [i]: true }, flips: state.flips + 1, lastAt: ctx.now }
    if (open.length < 2) return base
    const [a, b] = open
    if (state.cards[a].key !== state.cards[b].key) {
      return { ...base, hideAt: ctx.now + MISS_MS, last: { by: playerId, a, b, match: false, at: ctx.now } }
    }
    const matched = { ...state.matched, [a]: playerId, [b]: playerId }
    const done = Object.keys(matched).length >= state.cards.length
    return {
      ...base,
      open: [],
      matched,
      scores: { ...state.scores, [playerId]: (state.scores[playerId] ?? 0) + PAIR_POINTS },
      last: { by: playerId, a, b, match: true, at: ctx.now },
      turnEndsAt: ctx.now + TURN_MS, // a pair earns another go with a fresh timer
      phase: done ? 'ending' : 'play',
      endsAt: done ? ctx.now + END_MS : null,
    }
  },

  tick(state, ctx) {
    const { now } = ctx
    if (state.phase === 'ending') return now >= state.endsAt ? { ...state, phase: 'done' } : null
    if (state.phase !== 'play') return null
    if (state.hideAt) return now >= state.hideAt ? nextTurn(state, now) : null
    if (now >= state.turnEndsAt) return nextTurn(state, now, { last: { by: state.order[state.turn], timeout: true, at: now } })
    return null
  },

  bot(state, playerId, ctx) {
    if (state.phase !== 'play' || state.hideAt || state.order[state.turn] !== playerId) return null
    const delay = 900 + ctx.rand(`${playerId}:${state.flips}:delay`) * 900
    if (ctx.now < state.lastAt + delay) return null
    const free = state.cards.map((_, i) => i).filter((i) => isFree(state, i))
    if (!free.length) return null
    // A bot remembers each card it has seen with ~60% probability (re-rolled every turn).
    const known = free.filter((i) => state.seen[i] && ctx.rand(`${playerId}:mem:${state.turnNo}:${i}`) < 0.6)
    const unseen = free.filter((i) => !state.seen[i])
    const pick = (arr, salt) => arr[Math.floor(ctx.rand(`${playerId}:${state.flips}:${salt}`) * arr.length)]
    const flip = (index) => ({ type: 'flip', index })
    const keyOf = (i) => state.cards[i].key
    if (state.open.length === 1) {
      const twin = known.find((i) => keyOf(i) === keyOf(state.open[0]))
      return flip(twin ?? pick(unseen.length ? unseen : free, 'second'))
    }
    const pairStart = known.find((i) => known.some((j) => j !== i && keyOf(j) === keyOf(i)))
    return flip(pairStart ?? pick(unseen.length ? unseen : free, 'first'))
  },

  isOver: (state) => state.phase === 'done',
  scores: (state) => state.scores,
}

export default memory
