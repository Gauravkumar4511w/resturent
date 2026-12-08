// Data and pure helpers for the guest "Play while you wait" screen.
// Game ids match what the simulator writes to `games.players[].lastGame`.

import { byId } from '../../../data/menu.js'

/** The games, in picker order. */
export const GAMES = [
  { id: 'trivia', label: 'Spice Trivia', emoji: '🌶️', blurb: '5 questions about food and spices. +10 game points for each right answer.' },
  { id: 'memory', label: 'Memory Match', emoji: '🃏', blurb: 'Find the 6 dish pairs. +5 game points a pair, plus a bonus for fewer moves.' },
  { id: 'roti', label: 'Roti Flip', emoji: '🫓', blurb: 'Flip the roti the moment brown spots appear. Up to +10 game points a flip.' },
]
export const GAME_BY_ID = Object.fromEntries(GAMES.map((g) => [g.id, g]))
export const gameLabel = (id) => GAME_BY_ID[id]?.label ?? 'a game'

/* ------------------------------------------------------------- challenges */

/** Right answers (of 5) needed to win a challenge. */
export const CHALLENGE_TARGET = 3
/** Bonus the store adds to the table for a won challenge (see setChallenge in store/actions.js). */
export const CHALLENGE_BONUS = 20
/** The simulator expires open challenges after 3 minutes (store/sim.js). */
export const CHALLENGE_TTL_MS = 3 * 60_000

/** Challenge status → pill (for StatusPill). Full class strings for Tailwind. */
export const CHALLENGE_STATUS = {
  open: { label: 'Waiting for you', cls: 'bg-plum-50 text-plum-700 ring-plum-200' },
  accepted: { label: 'In play', cls: 'bg-saffron-50 text-saffron-700 ring-saffron-200' },
  won: { label: `Won · +${CHALLENGE_BONUS}`, cls: 'bg-basil-50 text-basil-700 ring-basil-200' },
  lost: { label: 'Lost', cls: 'bg-tomato-50 text-tomato-700 ring-tomato-200' },
  declined: { label: 'Declined', cls: 'bg-paper-2 text-ink-700 ring-line-strong' },
  expired: { label: 'Expired', cls: 'bg-paper-2 text-ink-700 ring-line-strong' },
}

/* ----------------------------------------------------------- spice trivia */

export const TRIVIA_POINTS = 10
export const TRIVIA_ROUND = 5

export const QUESTIONS = [
  { q: 'Which spice costs the most by weight?', options: ['Cardamom', 'Saffron', 'Vanilla', 'Black pepper'], answer: 1, fact: 'One kilo takes around 150,000 crocus flowers, picked by hand.' },
  { q: 'Cloves are the dried ___ of a tree.', options: ['Seeds', 'Bark', 'Flower buds', 'Berries'], answer: 2, fact: 'The buds are picked before they open, then dried in the sun.' },
  { q: 'Where did chili peppers first come from?', options: ['Persia', 'The Americas', 'China', 'East Africa'], answer: 1, fact: 'Portuguese traders brought them to India in the 1500s.' },
  { q: 'What does “garam” mean in garam masala?', options: ['Ground', 'Royal', 'Mixed', 'Warming'], answer: 3, fact: 'It means warming spices like clove and cinnamon, not chili heat.' },
  { q: 'Which spice turns dal bright yellow?', options: ['Cumin', 'Turmeric', 'Fenugreek', 'Mustard'], answer: 1, fact: 'The color comes from curcumin. A small pinch is enough.' },
  { q: 'Where does naan get its blistered crust?', options: ['A clay oven', 'Deep frying', 'A steamer', 'A flat pan'], answer: 0, fact: 'A tandoor runs past 450 °C. Naan bakes on its wall in about a minute.' },
  { q: 'Paneer is made by curdling milk with…', options: ['Yeast', 'Salt', 'Lemon juice', 'Sugar'], answer: 2, fact: 'The acid splits the milk. The curds are pressed into a block.' },
  { q: 'Black pepper grows wild on which coast?', options: ['Konkan', 'Coromandel', 'Gujarat', 'Malabar'], answer: 3, fact: 'Traders once called it black gold. It still grows in the Western Ghats.' },
  { q: 'Biryani cooked “dum” style is…', options: ['Deep-fried in ghee', 'Slow-cooked in a sealed pot', 'Grilled on skewers', 'Smoked over coals'], answer: 1, fact: 'The lid is sealed with dough so the rice steams in its own aroma.' },
  { q: 'What makes butter chicken’s sauce so silky?', options: ['Coconut milk', 'Cashew paste', 'Mashed potato', 'Rice flour'], answer: 1, fact: 'Ground cashews and butter thicken the tomato gravy. That’s why the menu marks it “Nuts”.' },
  { q: 'Which leaf crackles in hot oil at the start of many South Indian curries?', options: ['Bay leaf', 'Curry leaf', 'Basil', 'Mint'], answer: 1, fact: 'Curry leaves scent the whole dish. Our fish moilee uses them.' },
  { q: 'Gulab jamun is named after…', options: ['Rose water and a fruit', 'A city in Punjab', 'The cook who made it', 'A spring festival'], answer: 0, fact: '“Gulab” is the rose water in the syrup. A jamun is a purple fruit about the same size.' },
  { q: 'Kulfi is denser than ice cream because it is…', options: ['Frozen without churning', 'Made with rice', 'Baked first', 'Set with gelatin'], answer: 0, fact: 'Slow-reduced milk is frozen in molds with no air whipped in.' },
  { q: 'What does tamarind add to chaat and chutney?', options: ['Bitterness', 'Sourness', 'Saltiness', 'Smokiness'], answer: 1, fact: 'The sticky pulp inside the pods is tangy and a little sweet.' },
  { q: 'Lassi is made by whisking water into…', options: ['Coconut milk', 'Yogurt', 'Condensed milk', 'Almond milk'], answer: 1, fact: 'Sweet or salted, it’s a yogurt drink. Ours adds Alphonso mango.' },
  { q: 'Tandoori roti is made from which flour?', options: ['Rice flour', 'Whole wheat', 'Chickpea flour', 'Corn flour'], answer: 1, fact: 'It’s called atta: stone-ground whole wheat with a nutty taste.' },
  { q: 'Which lentil is the base of dal makhani?', options: ['Yellow moong', 'Red masoor', 'Whole black urad', 'Split chana'], answer: 2, fact: 'Whole black urad simmers for hours with butter and cream.' },
  { q: 'Masala chai is usually brewed with which tea?', options: ['Green tea', 'Assam black tea', 'White tea', 'Oolong'], answer: 1, fact: 'Strong Assam stands up to milk, ginger and cardamom.' },
]

export function triviaVerdict(right) {
  if (right === TRIVIA_ROUND) return 'Spice master'
  if (right >= 3) return 'Masala maven'
  if (right >= 1) return 'Curious taster'
  return 'Fresh palate'
}

/**
 * A fresh trivia round. Prefers questions not in `avoid` (the last round).
 * `challenge` = { id, from } when the round answers another table's challenge.
 */
export function newTriviaRound({ challenge = null, avoid = [] } = {}) {
  const all = QUESTIONS.map((_, i) => i)
  const fresh = all.filter((i) => !avoid.includes(i))
  const pool = fresh.length >= TRIVIA_ROUND ? fresh : all
  return { id: uid('r'), order: shuffle(pool).slice(0, TRIVIA_ROUND), index: 0, picked: null, results: [], done: false, challenge, outcome: null }
}

/* ----------------------------------------------------------- memory match */

export const MEMORY_PAIRS = 6
export const MEMORY_COLS = 4
export const MEMORY_PAIR_POINTS = 5
export const MEMORY_FLIP_BACK_MS = 900
// Dishes with distinct emoji (both breads share 🫓, so only one is here).
const MEMORY_POOL = [
  'samosa-chaat', 'gobi-65', 'paneer-tikka', 'chicken-tikka', 'butter-chicken', 'dal-makhani', 'malai-kofta', 'fish-moilee',
  'veg-biryani', 'garlic-naan', 'laccha-paratha', 'mango-lassi', 'masala-chai', 'nimbu-soda', 'gulab-jamun', 'pista-kulfi',
]

/** Bonus for clearing the board: fewer moves, more points (6 moves is perfect). */
export function memoryBonus(moves) {
  return Math.max(5, 30 - 2 * (moves - MEMORY_PAIRS))
}

/** A new shuffled board of 6 random dish pairs. */
export function newMemoryGame() {
  const ids = shuffle(MEMORY_POOL).slice(0, MEMORY_PAIRS)
  const deck = shuffle(
    ids.flatMap((id) => {
      const d = byId[id]
      return [
        { key: `${id}-a`, id, name: d.name, emoji: d.emoji },
        { key: `${id}-b`, id, name: d.name, emoji: d.emoji },
      ]
    }),
  )
  return { id: uid('m'), deck, open: [], matched: [], moves: 0, msg: '' }
}

/* -------------------------------------------------------------- roti flip */

export const ROTI_ROUND = 5
export const ROTI_BURN_MS = 1600
export const ROTI_MIN_WAIT_MS = 1100
export const ROTI_MAX_WAIT_MS = 2900

/** Game points for a flip by reaction time in ms (null = burned, -1 = too soon). */
export function rotiScore(ms) {
  if (ms === -1) return { pts: 0, label: 'Too soon', note: 'Still raw. Wait for the brown spots.' }
  if (ms == null) return { pts: 0, label: 'Burned', note: 'Too slow. That one is charcoal.' }
  if (ms <= 380) return { pts: 10, label: 'Perfect flip', note: `${ms} ms. Golden on both sides.` }
  if (ms <= 650) return { pts: 6, label: 'Nice flip', note: `${ms} ms. Nicely browned.` }
  return { pts: 3, label: 'Bit late', note: `${ms} ms. A little crispy.` }
}

export const rotiWait = () => Math.round(ROTI_MIN_WAIT_MS + Math.random() * (ROTI_MAX_WAIT_MS - ROTI_MIN_WAIT_MS))

/* ------------------------------------------------------------ scoreboards */

export const tableLabel = (id) => `Table ${String(id).replace(/^T/, '')}`
const tableNum = (id) => Number(String(id).replace(/\D/g, '')) || 0

export function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return n + (s[(v - 20) % 10] || s[v] || s[0])
}

/**
 * Room leaderboard: every table with a live (not closed) session, plus yours,
 * by game score. Ties keep table order so the board doesn't flicker.
 */
export function rankTables(s, myTable) {
  return Object.keys(s.tables)
    .map((id) => {
      const sid = s.tables[id].sessionId
      return { id, sess: sid ? s.sessions[sid] : null }
    })
    .filter(({ id, sess }) => id === myTable || (sess && sess.status !== 'closed'))
    .map(({ id, sess }) => ({ id, score: s.games.tables[id] ?? 0, players: sess?.guests.length ?? 0, mine: id === myTable }))
    .sort((a, b) => b.score - a.score || tableNum(a.id) - tableNum(b.id))
}

/**
 * Everyone in this table session (real phones and companions), ranked by game
 * score. Guests who haven't played yet show with 0. Unnamed phones are numbered
 * so two "Guest" rows can be told apart.
 */
export function tablePlayers(s, session, myId) {
  if (!session) return []
  const rows = []
  const seen = new Set()
  session.guests.forEach((g, i) => {
    seen.add(g.id)
    const p = s.games.players[g.id]
    rows.push({ id: g.id, name: g.name || p?.name || 'Guest', bot: !!g.bot, points: p?.points ?? 0, lastGame: p?.lastGame ?? null, at: p?.at ?? null, joinedAt: g.joinedAt ?? session.openedAt, order: i, me: g.id === myId })
  })
  Object.values(s.games.players).forEach((p) => {
    if (p.sessionId !== session.id || seen.has(p.id)) return
    rows.push({ id: p.id, name: p.name || 'Guest', bot: !!p.bot, points: p.points, lastGame: p.lastGame ?? null, at: p.at ?? null, joinedAt: p.at ?? session.openedAt, order: rows.length, me: p.id === myId })
  })
  const unnamed = rows.filter((r) => !r.bot && (!r.name || r.name === 'Guest'))
  if (unnamed.length > 1) unnamed.forEach((r, i) => (r.name = `Guest ${i + 1}`))
  return rows.sort((a, b) => b.points - a.points || a.order - b.order)
}

const AVATAR_TINTS = ['ocean', 'basil', 'plum', 'saffron']

/** Stable tint key for a player avatar; your own row is always tomato. */
export function avatarTint(id, me) {
  if (me) return 'tomato'
  let h = 0
  for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return AVATAR_TINTS[h % AVATAR_TINTS.length]
}

export function initials(name) {
  const parts = String(name || 'Guest').trim().split(/\s+/)
  if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase()
  return parts[0].slice(0, 1).toUpperCase()
}

/** '12s ago', '3 min ago' — real time. */
export function ago(ts, now) {
  if (!ts) return ''
  const s = Math.max(0, Math.round((now - ts) / 1000))
  if (s < 10) return 'just now'
  if (s < 60) return `${s}s ago`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m} min ago`
  return `${Math.floor(m / 60)} h ago`
}

/* ---------------------------------------------------------------- random */

function shuffle(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const uid = (p) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`
