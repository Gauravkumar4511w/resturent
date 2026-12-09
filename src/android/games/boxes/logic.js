// Roti Boxes — dots and boxes on a 5 × 5 grid of dots (4 × 4 boxes, 40 lines).
//
// On your turn draw one line between two neighbouring dots. Close a box (the 4th side) and it is
// yours: 5 points per box and you draw again. The game ends when all 40 lines are drawn.
// 25 s per turn (the turn passes if it runs out). Table mode: free-for-all in join order.
// Versus: turns alternate between the two tables, teammates' boxes add up.
//
// Edges: 'h-r-c' joins dot (r,c)–(r,c+1); 'v-r-c' joins dot (r,c)–(r+1,c). Box 'r-c' is the
// square whose top-left dot is (r,c). Pure: no Date.now / Math.random.

import { turnOrder } from '../engine.js'

export const DOTS = 5
export const SIZE = DOTS - 1 // boxes per side
export const BOX_POINTS = 5
export const TURN_MS = 25_000
export const END_MS = 1_500
export const TOTAL_LINES = 2 * DOTS * SIZE // 40

/** Every edge id, horizontals first. */
export function allEdges() {
  const out = []
  for (let r = 0; r < DOTS; r++) for (let c = 0; c < SIZE; c++) out.push(`h-${r}-${c}`)
  for (let r = 0; r < SIZE; r++) for (let c = 0; c < DOTS; c++) out.push(`v-${r}-${c}`)
  return out
}

/** 'h-1-2' → { d: 'h', r: 1, c: 2 } (validated), else null. */
export function parseEdge(edge) {
  const m = /^([hv])-(\d)-(\d)$/.exec(typeof edge === 'string' ? edge : '')
  if (!m) return null
  const d = m[1]
  const r = Number(m[2])
  const c = Number(m[3])
  const ok = d === 'h' ? r < DOTS && c < SIZE : r < SIZE && c < DOTS
  return ok ? { d, r, c } : null
}

/** The four sides of box (r, c). */
export const boxSides = (r, c) => [`h-${r}-${c}`, `h-${r + 1}-${c}`, `v-${r}-${c}`, `v-${r}-${c + 1}`]

/** The one or two boxes an edge borders, as [r, c] pairs. */
export function boxesOf(edge) {
  const e = parseEdge(edge)
  if (!e) return []
  const cand = e.d === 'h' ? [[e.r - 1, e.c], [e.r, e.c]] : [[e.r, e.c - 1], [e.r, e.c]]
  return cand.filter(([r, c]) => r >= 0 && r < SIZE && c >= 0 && c < SIZE)
}

export const sidesDrawn = (lines, r, c) => boxSides(r, c).filter((e) => lines[e]).length

function passTurn(state, now, extra = {}) {
  return { ...state, ...extra, turn: (state.turn + 1) % state.order.length, turnNo: state.turnNo + 1, turnEndsAt: now + TURN_MS, lastAt: now }
}

const boxes = {
  id: 'boxes',
  title: 'Roti Boxes',
  emoji: '🫓',
  tint: 'basil',
  tagline: 'Draw lines, close boxes, claim the most rotis',
  kind: 'turns',
  minPlayers: 2,
  maxPlayers: 4,
  duration: '~3 min',
  howTo: [
    'The board is a grid of dots. Take turns drawing one line between two dots next to each other.',
    'Draw the fourth side of a square and it becomes your roti box: 5 points, and you go again.',
    'Careful — drawing the third side of a square hands the next player an easy box.',
    'You have 25 seconds per turn. When every line is drawn, most points wins.',
    'In table-vs-table, turns swap between the tables and teammates’ boxes add up.',
  ],

  init(ctx) {
    return {
      lines: {}, // { [edge]: playerId }
      boxes: {}, // { 'r-c': playerId }
      order: turnOrder(ctx.room.players, ctx.room.mode === 'versus' ? ctx.room.teams : null),
      turn: 0,
      turnNo: 0,
      turnEndsAt: ctx.now + TURN_MS,
      lastAt: ctx.now,
      moves: 0,
      last: null, // { by, edge, boxes: ['r-c'], at } | { by, timeout: true, at }
      scores: Object.fromEntries(ctx.room.players.map((p) => [p.id, 0])),
      phase: 'play', // 'play' → 'ending' → 'done'
      endsAt: null,
    }
  },

  move(state, playerId, action, ctx) {
    if (action?.type !== 'line' || state.phase !== 'play') return null
    if (state.order[state.turn] !== playerId) return null
    const e = parseEdge(action.edge)
    if (!e) return null
    const edge = `${e.d}-${e.r}-${e.c}`
    if (state.lines[edge]) return null
    const lines = { ...state.lines, [edge]: playerId }
    const closed = boxesOf(edge)
      .filter(([r, c]) => sidesDrawn(lines, r, c) === 4)
      .map(([r, c]) => `${r}-${c}`)
    const claimed = { ...state.boxes }
    for (const k of closed) claimed[k] = playerId
    const base = {
      ...state,
      lines,
      boxes: claimed,
      scores: { ...state.scores, [playerId]: (state.scores[playerId] ?? 0) + closed.length * BOX_POINTS },
      last: { by: playerId, edge, boxes: closed, at: ctx.now },
      lastAt: ctx.now,
      moves: state.moves + 1,
    }
    if (Object.keys(lines).length >= TOTAL_LINES) return { ...base, phase: 'ending', endsAt: ctx.now + END_MS }
    if (closed.length) return { ...base, turnEndsAt: ctx.now + TURN_MS } // closed a box: go again
    return passTurn(base, ctx.now)
  },

  tick(state, ctx) {
    const { now } = ctx
    if (state.phase === 'ending') return now >= state.endsAt ? { ...state, phase: 'done' } : null
    if (state.phase === 'play' && now >= state.turnEndsAt) return passTurn(state, now, { last: { by: state.order[state.turn], timeout: true, at: now } })
    return null
  },

  bot(state, playerId, ctx) {
    if (state.phase !== 'play' || state.order[state.turn] !== playerId) return null
    const delay = 1_000 + ctx.rand(`${playerId}:${state.moves}:delay`) * 1_500
    if (ctx.now < state.lastAt + delay) return null
    const free = allEdges().filter((e) => !state.lines[e])
    if (!free.length) return null
    const pick = (arr, salt) => ({ type: 'line', edge: arr[Math.floor(ctx.rand(`${playerId}:${state.moves}:${salt}`) * arr.length)] })
    // 1. Close a box if one is waiting. 2. Don't draw a third side. 3. Anything.
    const scoring = free.filter((e) => boxesOf(e).some(([r, c]) => sidesDrawn(state.lines, r, c) === 3))
    if (scoring.length) return pick(scoring, 'take')
    const safe = free.filter((e) => boxesOf(e).every(([r, c]) => sidesDrawn(state.lines, r, c) < 2))
    if (safe.length) return pick(safe, 'safe')
    return pick(free, 'any')
  },

  isOver: (state) => state.phase === 'done',
  scores: (state) => state.scores,
}

export default boxes
