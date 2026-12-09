// Data and small helpers for the while-you-wait game room (section 07).
// Section-local: shared demo data lives in src/data/*.

import { byId } from '../../../data/menu.js'
import { ORDER_ETA_MIN, OTHER_TABLES, TABLE } from '../../../data/table.js'

/** The games in the hub, in picker order. `tint` is a TINTS key. */
export const GAMES = [
  { id: 'trivia', label: 'Spice Trivia', short: 'Trivia', emoji: '🌶️', tint: 'saffron' },
  { id: 'memory', label: 'Memory Match', short: 'Memory', emoji: '🃏', tint: 'plum' },
  { id: 'roti', label: 'Roti Flip', short: 'Roti Flip', emoji: '🫓', tint: 'tomato' },
]
export const GAME_BY_ID = Object.fromEntries(GAMES.map((g) => [g.id, g]))

/* ---------------------------------------------------------------- wait bar */

export const ORDER_TOTAL_S = ORDER_ETA_MIN * 60
/** Picks up the story after the WiFi section ("about 15 min left"): 12:40 left of 18:00. */
export const WAIT_START_S = 12 * 60 + 40

export function clock(s) {
  const v = Math.max(0, s)
  return `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`
}

/* ------------------------------------------------------------ spice trivia */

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
  return shuffleWith(QUESTIONS.map((_, i) => i), seeded(seed * 7919)).slice(0, TRIVIA_ROUND)
}

export function triviaVerdict(right) {
  if (right === TRIVIA_ROUND) return 'Spice master'
  if (right >= 3) return 'Masala maven'
  if (right >= 1) return 'Curious taster'
  return 'Fresh palate'
}

/* ------------------------------------------------------------ memory match */

export const MEMORY_PAIR_POINTS = 5
const MEMORY_DISHES = ['samosa-chaat', 'paneer-tikka', 'butter-chicken', 'mango-lassi', 'masala-chai', 'pista-kulfi']
export const MEMORY_PAIRS = MEMORY_DISHES.length
export const MEMORY_COLS = 4

/** Bonus for clearing the board: fewer moves, more points (6 moves is perfect). */
export function memoryBonus(moves) {
  return Math.max(5, 30 - 2 * (moves - MEMORY_PAIRS))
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

/** Small seeded PRNG (mulberry32) so the first deck is the same on every render. */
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

/** Random shuffle — call from event handlers or effects only, never during render. */
export function shuffle(list) {
  return shuffleWith(list, Math.random)
}

export const FIRST_DECK = buildDeck((cards) => shuffleWith(cards, seeded(5)))
/** A freshly shuffled deck — event handlers only. */
export const newDeck = () => buildDeck(shuffle)

/* --------------------------------------------------------------- roti flip */

export const ROTI_ROUND = 5
export const ROTI_BURN_MS = 1600
export const ROTI_MIN_WAIT_MS = 1100
export const ROTI_MAX_WAIT_MS = 2900

/** Points for a flip by reaction time in ms (null = burned, -1 = too soon). */
export function rotiScore(ms) {
  if (ms === -1) return { pts: 0, label: 'Too soon', note: 'Still raw. Wait for the brown spots.' }
  if (ms == null) return { pts: 0, label: 'Burned', note: 'Too slow. That one is charcoal.' }
  if (ms <= 380) return { pts: 10, label: 'Perfect flip', note: `${ms} ms. Golden on both sides.` }
  if (ms <= 650) return { pts: 6, label: 'Nice flip', note: `${ms} ms. Nicely browned.` }
  return { pts: 3, label: 'Bit late', note: `${ms} ms. A little crispy.` }
}

/* ------------------------------------------------- table + room simulation */

export const SIM_GUESTS = ['priya', 'arjun', 'sam']

/** Starting scores for the four guests at Table 5 (you start at zero). */
export const START_SCORES = { you: 0, priya: 40, arjun: 25, sam: 15 }

/** Starting scores for the other tables in the room. */
export const START_TABLES = { T2: 95, T3: 60, T7: 150, T8: 40, T11: 120 }
export const TABLE_PLAYERS = { T2: 2, T3: 3, T7: 4, T8: 2, T11: 5 }

/** Which game each simulated player or table is on when the page loads. */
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

/** What your own scoring looks like in the scoreboard status line. */
export const YOU_TEXT = { trivia: 'answered right', memory: 'found a pair', roti: 'flipped a roti' }

/** Busier tables score more often. */
export const TABLE_WEIGHTS = { T2: 2, T3: 1, T7: 3, T8: 1, T11: 3 }

export const GUEST_TICK_MS = 5200
export const TABLE_TICK_MS = 3300

/** The open challenge shown in "Table vs table". */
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

/** Random pick helpers — effects and event handlers only. */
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
