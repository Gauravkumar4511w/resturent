// Data and small helpers for the while-you-wait game room (feature 07).
// Section-local: shared demo data lives in src/data/* (read-only).
// Game rules and the room simulation are ported from the v2 page; the 3D
// presentation in this folder is new.

import { byId } from '../../../data/menu.js'
import { ORDER_ETA_MIN, OTHER_TABLES, TABLE } from '../../../data/table.js'

/** The games in the room, in tab order. */
export const GAMES = [
  { id: 'trivia', label: 'Spice Trivia', emoji: '🌶️' },
  { id: 'memory', label: 'Memory Match', emoji: '🃏' },
  { id: 'roti', label: 'Roti Flip', emoji: '🫓' },
]
export const GAME_BY_ID = Object.fromEntries(GAMES.map((g) => [g.id, g]))

/* ---------------------------------------------------------------- random */

/** Small seeded PRNG (mulberry32) so first renders are the same every time. */
function seeded(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffleWith(list, rand) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Random shuffle — event handlers and effects only, never during render. */
export function shuffle(list) {
  return shuffleWith(list, Math.random)
}

/** Random pick helpers — event handlers and effects only. */
export const pick = (list) => list[Math.floor(Math.random() * list.length)]

export function pickWeighted(weights) {
  const entries = Object.entries(weights)
  const total = entries.reduce((s, [, w]) => s + w, 0)
  let r = Math.random() * total
  for (const [k, w] of entries) {
    r -= w
    if (r < 0) return k
  }
  return entries[0][0]
}

/* ---------------------------------------------------------------- wait */

export const ORDER_TOTAL_S = ORDER_ETA_MIN * 60
/** Picks up the story after tracking and WiFi: 12:40 left of the 18-minute estimate. */
export const WAIT_START_S = 12 * 60 + 40
/** The demo's "skip ahead" step. */
export const SKIP_S = 5 * 60

export function clock(s) {
  const v = Math.max(0, s)
  return `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`
}

/** "7 min 40 s" for screen readers. */
export function spokenLeft(s) {
  const m = Math.floor(s / 60)
  const r = s % 60
  if (!m) return `${r} seconds`
  return r ? `${m} minutes ${r} seconds` : `${m} minutes`
}

/* ---------------------------------------------------------------- table + room */

export const SIM_GUESTS = ['priya', 'arjun', 'sam']

/** Starting scores for the four guests at Table 5 (you start at zero). */
export const START_SCORES = { you: 0, priya: 40, arjun: 25, sam: 15 }

/** Starting scores for the other tables in the room. */
export const START_TABLES = { T2: 95, T3: 60, T7: 150, T8: 40, T11: 120 }
export const TABLE_PLAYERS = { T2: 2, T3: 3, T7: 4, T8: 2, T11: 5 }

/** Which game each player or table is on when the page loads. */
export const START_ACTIVITY = {
  you: { n: 0, pts: 0, game: 'trivia', text: '' },
  priya: { n: 0, pts: 0, game: 'memory', text: 'just joined' },
  arjun: { n: 0, pts: 0, game: 'trivia', text: 'just joined' },
  sam: { n: 0, pts: 0, game: 'roti', text: 'just joined' },
  T2: { n: 0, pts: 0, game: 'roti', text: '' },
  T3: { n: 0, pts: 0, game: 'memory', text: '' },
  T7: { n: 0, pts: 0, game: 'trivia', text: '' },
  T8: { n: 0, pts: 0, game: 'memory', text: '' },
  T11: { n: 0, pts: 0, game: 'roti', text: '' },
}

/** A first, fixed activity feed so the table looks alive on first paint. */
export const START_FEED = [
  { id: -3, key: 'sam', pts: 0, game: 'roti', text: 'joined from their phone' },
  { id: -2, key: 'arjun', pts: 0, game: 'trivia', text: 'joined from their phone' },
  { id: -1, key: 'priya', pts: 0, game: 'memory', text: 'joined from their phone' },
]

/** What a simulated player can do in each game, and what it scores. */
export const SIM_EVENTS = {
  trivia: [
    { text: 'answered right', pts: 10 },
    { text: 'answered right', pts: 10 },
    { text: 'missed one', pts: 0 },
  ],
  memory: [
    { text: 'found a pair', pts: 5 },
    { text: 'found a pair', pts: 5 },
    { text: 'cleared the board', pts: 20 },
  ],
  roti: [
    { text: 'perfect flip', pts: 10 },
    { text: 'nice flip', pts: 6 },
    { text: 'burned one', pts: 0 },
  ],
}

/** What your own scoring looks like in the feed. */
export const YOU_TEXT = { trivia: 'answered right', memory: 'found a pair', roti: 'flipped a roti' }

/** Busier tables score more often. */
export const TABLE_WEIGHTS = { T2: 2, T3: 1, T7: 3, T8: 1, T11: 3 }

export const GUEST_TICK_MS = 5200
export const TABLE_TICK_MS = 3300

/** The open challenge in "Table vs table". */
export const CHALLENGE = { from: 'T7', game: 'trivia', target: 30, bonus: 20 }

export const ALL_TABLES = [TABLE.id, ...OTHER_TABLES]

export const tableLabel = (id) => `Table ${id.replace(/^T/, '')}`

export function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return n + (s[(v - 20) % 10] || s[v] || s[0])
}

/** Sorted leaderboard rows. Ties keep table order so the board doesn't flicker. */
export function rankTables(t5Score, tables) {
  return ALL_TABLES.map((id, i) => ({ id, i, score: id === TABLE.id ? t5Score : tables[id] }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .map(({ id, score }) => ({ id, score }))
}

export function rankOf(id, rows) {
  return rows.findIndex((r) => r.id === id) + 1
}

/* ---------------------------------------------------------------- spice trivia */

export const TRIVIA_POINTS = 10
export const TRIVIA_ROUND = 5

export const QUESTIONS = [
  {
    q: 'Which spice costs the most by weight?',
    options: ['Cardamom', 'Saffron', 'Vanilla', 'Black pepper'],
    answer: 1,
    fact: 'One kilo takes around 150,000 crocus flowers, picked by hand.',
  },
  {
    q: 'Cloves are the dried ___ of a tree.',
    options: ['Seeds', 'Bark', 'Flower buds', 'Berries'],
    answer: 2,
    fact: 'The buds are picked before they open, then dried in the sun.',
  },
  {
    q: 'Where did chilies first come from?',
    options: ['Persia', 'The Americas', 'China', 'East Africa'],
    answer: 1,
    fact: 'Portuguese traders brought them to India in the 1500s.',
  },
  {
    q: 'What does “garam” mean in garam masala?',
    options: ['Ground', 'Royal', 'Mixed', 'Warming'],
    answer: 3,
    fact: 'It means warming spices like clove and cinnamon, not chili heat.',
  },
  {
    q: 'Which spice turns dal bright yellow?',
    options: ['Cumin', 'Turmeric', 'Fenugreek', 'Mustard'],
    answer: 1,
    fact: 'The color comes from curcumin. A small pinch is enough.',
  },
  {
    q: 'Where does naan get its blistered crust?',
    options: ['A clay oven', 'Deep frying', 'A steamer', 'A flat pan'],
    answer: 0,
    fact: 'A tandoor runs past 450 °C. Naan bakes on its wall in about a minute.',
  },
  {
    q: 'Paneer is made by curdling milk with…',
    options: ['Yeast', 'Salt', 'Lemon juice', 'Sugar'],
    answer: 2,
    fact: 'The acid splits the milk. The curds are pressed into a block.',
  },
  {
    q: 'Black pepper grows wild on which coast?',
    options: ['Konkan', 'Coromandel', 'Gujarat', 'Malabar'],
    answer: 3,
    fact: 'Traders once called it black gold. It still grows in the Western Ghats.',
  },
]

/** First round is fixed so the page renders the same every time. */
export const FIRST_TRIVIA_ROUND = [0, 1, 2, 3, 4]

/** Question order for a round. Seed 0 is the fixed first round; other seeds mix the pool (render-safe). */
export function triviaOrder(seed = 0) {
  if (!seed) return FIRST_TRIVIA_ROUND
  return shuffleWith(
    QUESTIONS.map((_, i) => i),
    seeded(seed * 7919),
  ).slice(0, TRIVIA_ROUND)
}

export function triviaVerdict(right) {
  if (right === TRIVIA_ROUND) return 'Spice master'
  if (right >= 3) return 'Masala maven'
  if (right >= 1) return 'Curious taster'
  return 'Fresh palate'
}

/**
 * Table round: Priya, Arjun and Sam get the same question on their phones.
 * Their answers are fixed per question (seeded), so the reveal is stable.
 */
const SKILL = { priya: 0.75, arjun: 0.6, sam: 0.45 }
export const TABLE_PICKS = QUESTIONS.map((q, qi) => {
  const rand = seeded(101 + qi * 31)
  return Object.fromEntries(
    SIM_GUESTS.map((id) => {
      if (rand() < SKILL[id]) return [id, q.answer]
      const wrong = q.options.map((_, i) => i).filter((i) => i !== q.answer)
      return [id, wrong[Math.floor(rand() * wrong.length)]]
    }),
  )
})

/* ---------------------------------------------------------------- memory match */

export const MEMORY_PAIR_POINTS = 5
const MEMORY_DISHES = ['samosa-chaat', 'paneer-tikka', 'butter-chicken', 'mango-lassi', 'masala-chai', 'pista-kulfi']
export const MEMORY_PAIRS = MEMORY_DISHES.length
export const MEMORY_COLS = 4

/** Bonus for clearing the board: fewer moves, more points (6 moves is perfect). */
export function memoryBonus(moves) {
  return Math.max(5, 30 - 2 * (moves - MEMORY_PAIRS))
}

export function memoryVerdict(moves) {
  if (moves <= 8) return 'Photographic memory'
  if (moves <= 12) return 'Sharp memory'
  return 'Board cleared'
}

function buildDeck(order) {
  const cards = MEMORY_DISHES.flatMap((id) => {
    const d = byId[id]
    return [
      { key: `${id}-a`, id, name: d.name, emoji: d.emoji },
      { key: `${id}-b`, id, name: d.name, emoji: d.emoji },
    ]
  })
  return order(cards)
}

export const FIRST_DECK = buildDeck((cards) => shuffleWith(cards, seeded(5)))
/** A freshly shuffled deck — event handlers only. */
export const newDeck = () => buildDeck(shuffle)

/* ---------------------------------------------------------------- roti flip */

export const ROTI_ROUND = 5
export const ROTI_BURN_MS = 1600
export const ROTI_MIN_WAIT_MS = 1100
export const ROTI_MAX_WAIT_MS = 2900

/** Points for a flip by reaction time in ms (null = burned, -1 = too soon). */
export function rotiScore(ms) {
  if (ms === -1) return { pts: 0, look: 'raw', label: 'Too soon', note: 'Still raw. Wait for the bubbles.' }
  if (ms == null) return { pts: 0, look: 'burned', label: 'Burned', note: 'Too slow. That one is charcoal.' }
  if (ms <= 380) return { pts: 10, look: 'perfect', label: 'Perfect flip', note: `${ms} ms. Golden on both sides.` }
  if (ms <= 650) return { pts: 6, look: 'good', label: 'Nice flip', note: `${ms} ms. Nicely browned.` }
  return { pts: 3, look: 'late', label: 'Bit late', note: `${ms} ms. A little crispy.` }
}

export function rotiVerdict(total) {
  if (total >= 40) return 'Tandoor master'
  if (total >= 20) return 'Steady hands'
  if (total > 0) return 'Getting there'
  return 'Burned the lot'
}
