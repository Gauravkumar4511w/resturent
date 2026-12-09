// AI menu scan — turn whatever an AI provider returned into app dish drafts.
//
// Pure JS (no React, no DOM): the server (server/menu-ai/extract.mjs) imports this file by
// relative path and the app runs it again on every response, so it must be idempotent —
// normalising a draft that is already normalised gives the same draft back.
//
// Provider item:  { name, price, category, description, veg, spicy, allergens[], half_price, confidence }
// App dish draft: { name, price, category, desc, veg, spicy, allergens[], halfOk, station, minutes, emoji, confidence }

export const ALLERGEN_IDS = ['dairy', 'nuts', 'gluten', 'egg', 'fish', 'soy']
export const CONFIDENCE = ['high', 'medium', 'low']
export const STATION_IDS = ['Tandoor', 'Curry', 'Drinks']
export const MAX_PRICE = 100000
export const MAX_ITEMS = 150

/** Printed section heading (lower-case, no punctuation) → app category. */
const CATEGORY_MAP = {
  'main course': 'Mains', 'main courses': 'Mains', mains: 'Mains', main: 'Mains', curries: 'Mains', curry: 'Mains',
  appetisers: 'Starters', appetizers: 'Starters', appetiser: 'Starters', appetizer: 'Starters', starters: 'Starters', starter: 'Starters',
  beverages: 'Drinks', beverage: 'Drinks', drinks: 'Drinks',
  breads: 'Breads', bread: 'Breads', rotis: 'Breads', 'indian breads': 'Breads',
  desserts: 'Desserts', dessert: 'Desserts', sweets: 'Desserts',
}

const ALLERGEN_SYNONYMS = { milk: 'dairy', cream: 'dairy', lactose: 'dairy', nut: 'nuts', peanut: 'nuts', peanuts: 'nuts', cashew: 'nuts', almond: 'nuts', wheat: 'gluten', eggs: 'egg', seafood: 'fish', shellfish: 'fish', soya: 'soy' }

const NON_VEG = /\b(chicken|mutton|lamb|goat|fish|prawns?|shrimps?|crab|egg|eggs|keema|meat|beef|pork|bacon|ham|seekh)\b/i
const TANDOOR = /\b(tikka|kebab|kabab|naan|roti|tandoor|kulcha|seekh)/i

/** First match wins — dish names before ingredients. */
const EMOJI = [
  [/biryani|pulao|pulav/, '🍚'],
  [/dosa|uttapam|appam/, '🥞'],
  [/idli/, '🍘'],
  [/vada|samosa|momo|dumpling/, '🥟'],
  [/coffee|espresso|cappuccino/, '☕'],
  [/chai|tea\b/, '🍵'],
  [/mango/, '🥭'],
  [/lassi|milkshake|shake/, '🥛'],
  [/soda|lime|nimbu|lemonade/, '🍋'],
  [/juice/, '🧃'],
  [/kulfi|ice cream|falooda|sundae/, '🍨'],
  [/rasmalai|kheer|payasam|pudding|phirni/, '🍮'],
  [/gulab|jalebi|ladoo|laddu|halwa|barfi/, '🍡'],
  [/cake|brownie|pastry/, '🍰'],
  [/naan|roti|kulcha|paratha|parotta|bhatura|bhature|puri|chapati/, '🫓'],
  [/soup|shorba|noodle|ramen|thukpa/, '🍜'],
  [/salad/, '🥗'],
  [/prawn|shrimp/, '🦐'],
  [/fish|crab/, '🐟'],
  [/egg/, '🥚'],
  [/tikka|kebab|kabab|seekh/, '🍢'],
  [/chicken/, '🍗'],
  [/mutton|lamb|goat|rogan|keema/, '🍖'],
  [/paneer/, '🧀'],
  [/dal|daal|sambar|rajma/, '🥘'],
  [/chole|chana|curry|masala|korma|makhani|kofta/, '🍛'],
  [/rice/, '🍚'],
  [/mushroom/, '🍄'],
  [/corn/, '🌽'],
  [/aloo|potato|fries/, '🥔'],
  [/pizza/, '🍕'],
  [/burger/, '🍔'],
  [/sandwich|toast/, '🥪'],
]

const SMALL_WORDS = new Set(['and', 'or', 'of', 'the', 'with', 'in', 'on', 'a', 'an'])

/** Collapse whitespace, drop control characters, cap the length. */
export function cleanText(v, max = 120) {
  return String(v ?? '')
    .replace(/\p{Cc}+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
    .trim()
}

/** "CHEF'S SPECIALS" → "Chef's Specials", "main course (veg)" → "Main Course (Veg)". */
export function titleCase(text) {
  const cap = (w) => w.replace(/[a-z]/, (c) => c.toUpperCase())
  return cleanText(text, 80)
    .toLowerCase()
    .split(' ')
    .map((w, i) => (i > 0 && SMALL_WORDS.has(w) ? w : w.split('-').map(cap).join('-')))
    .join(' ')
}

/** Dedupe key that keeps non-Latin scripts (a Hindi menu must not collapse to ''). */
export const scanKey = (name) => String(name ?? '').toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ').trim()

/** Printed section heading → app category (known synonyms map onto the app's tabs). */
export function mapCategory(raw) {
  const text = cleanText(raw, 40)
  if (!text) return 'Mains'
  const key = text.toLowerCase().replace(/\(.*?\)/g, ' ').replace(/[^a-z& ]+/g, ' ').replace(/\s+/g, ' ').trim()
  return CATEGORY_MAP[key] ?? titleCase(text)
}

export function clampPrice(n) {
  const v = Number(n)
  if (!Number.isFinite(v) || v <= 0) return 0
  return Math.round(Math.min(MAX_PRICE, v))
}

/** 320 · "₹ 320" · "Rs. 1,200/-" · "180 / 320" (half / full) → { price, half }. */
export function parsePrice(v) {
  if (typeof v === 'number') return { price: clampPrice(v), half: 0 }
  const nums = (String(v ?? '').replace(/(\d),(?=\d{2,3}\b)/g, '$1').match(/\d+(?:\.\d+)?/g) ?? []).map(Number)
  if (!nums.length) return { price: 0, half: 0 }
  if (nums.length >= 2 && nums[0] >= 10 && nums[1] >= 10) return { price: clampPrice(Math.max(nums[0], nums[1])), half: clampPrice(Math.min(nums[0], nums[1])) }
  return { price: clampPrice(nums[0]), half: 0 }
}

export function normalizeAllergens(list) {
  const out = new Set()
  for (const a of Array.isArray(list) ? list : []) {
    const k = String(a ?? '').toLowerCase().trim()
    const id = ALLERGEN_IDS.includes(k) ? k : ALLERGEN_SYNONYMS[k]
    if (id) out.add(id)
  }
  return ALLERGEN_IDS.filter((id) => out.has(id))
}

/** Kitchen station: drinks & desserts → Drinks, clay-oven dishes → Tandoor, else Curry. */
export function guessStation(name, category) {
  if (category === 'Drinks' || category === 'Desserts') return 'Drinks'
  if (TANDOOR.test(name)) return 'Tandoor'
  return 'Curry'
}

export function guessMinutes(name, category, station) {
  const n = String(name).toLowerCase()
  if (category === 'Drinks') return 3
  if (category === 'Desserts') return 4
  if (category === 'Breads') return 5
  if (/biryani|\bdum\b/.test(n)) return 18
  if (station === 'Tandoor') return 12
  if (/dosa|uttapam|idli|vada/.test(n)) return 8
  if (category === 'Starters') return 9
  if (category === 'Mains') return 14
  return 10
}

export function guessEmoji(name, category = '') {
  const n = String(name).toLowerCase()
  const hit = EMOJI.find(([re]) => re.test(n))
  if (hit) return hit[1]
  if (category === 'Drinks') return '🥤'
  if (category === 'Desserts') return '🍨'
  return '🍽️'
}

const bool = (v) => v === true || v === 'true' || v === 'yes' || v === 1

/** One provider item (or an existing draft) → app dish draft, or null when it has no name. */
export function normalizeItem(raw) {
  if (!raw || typeof raw !== 'object') return null
  let name = cleanText(raw.name, 60)
  if (!name) return null
  // Menus often print names in capitals — store them in title case.
  if (!/\p{Ll}/u.test(name) && /\p{Lu}.*\p{Lu}/u.test(name)) name = titleCase(name)
  const { price, half } = parsePrice(raw.price)
  const halfPrice = clampPrice(raw.half_price ?? raw.halfPrice ?? half)
  const category = mapCategory(raw.category)
  const desc = cleanText(raw.description ?? raw.desc, 160)
  const veg = typeof raw.veg === 'boolean' ? raw.veg : !NON_VEG.test(`${name} ${desc}`)
  const station = STATION_IDS.includes(raw.station) ? raw.station : guessStation(name, category)
  const minutes = Number.isFinite(raw.minutes) && raw.minutes > 0 ? Math.min(120, Math.round(raw.minutes)) : guessMinutes(name, category, station)
  return {
    name,
    price,
    category,
    desc,
    veg,
    spicy: bool(raw.spicy),
    allergens: normalizeAllergens(raw.allergens),
    halfOk: halfPrice > 0 || raw.halfOk === true,
    station,
    minutes,
    emoji: typeof raw.emoji === 'string' && raw.emoji.trim() ? raw.emoji.trim().slice(0, 8) : guessEmoji(name, category),
    confidence: CONFIDENCE.includes(raw.confidence) ? raw.confidence : 'medium',
  }
}

/**
 * A provider's item list → drafts. Drops empty names, clamps prices, caps the count and
 * dedupes by name within the scan (a repeat fills in a missing price or description).
 */
export function normalizeItems(list) {
  const out = []
  const seen = new Map()
  for (const raw of Array.isArray(list) ? list : []) {
    const d = normalizeItem(raw)
    if (!d) continue
    const k = scanKey(d.name)
    if (!k) continue
    const prev = seen.get(k)
    if (prev) {
      if (!prev.price && d.price) Object.assign(prev, { price: d.price, halfOk: prev.halfOk || d.halfOk, confidence: d.confidence })
      if (!prev.desc && d.desc) prev.desc = d.desc
      continue
    }
    seen.set(k, d)
    out.push(d)
    if (out.length >= MAX_ITEMS) break
  }
  return out
}
