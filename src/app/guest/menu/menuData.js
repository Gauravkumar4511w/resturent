// Menu browsing, search and cart-line helpers for the guest Menu tab (pure, no React).

import { Bean, Egg, Fish, Milk, Nut, Wheat } from 'lucide-react'
import { ALLERGENS, CATEGORIES, COMBOS, MENU, PORTIONS, SPICE_LEVELS, byId, formatINR, portionPrice } from '../../../data/menu.js'

export const ALL = 'All'
export const COMBOS_TAB = 'Combos'
export const MENU_TABS = [ALL, ...CATEGORIES, COMBOS_TAB]

/** Decorative emoji per category tab (rendered aria-hidden). */
export const TAB_EMOJI = { All: '🍽️', Starters: '🥟', Mains: '🍛', Breads: '🫓', Drinks: '🥭', Desserts: '🍨', Combos: '🔥' }

export const tabCount = Object.fromEntries(
  MENU_TABS.map((t) => [t, t === ALL ? MENU.length : t === COMBOS_TAB ? COMBOS.length : MENU.filter((d) => d.category === t).length]),
)

/** Emoji tile wash per category (full class strings for Tailwind). */
export const CATEGORY_TILE = {
  Starters: 'bg-saffron-50 ring-saffron-100',
  Mains: 'bg-tomato-50 ring-tomato-100',
  Breads: 'bg-paper-2 ring-line',
  Drinks: 'bg-ocean-50 ring-ocean-100',
  Desserts: 'bg-plum-50 ring-plum-100',
}
export const COMBO_TILE = 'bg-saffron-100 ring-saffron-200'

export const DEFAULT_SPICE = 'Medium'
export const MAX_QTY = 20
export const NOTE_MAX = 140
export const NAME_MAX = 20

/** Spice levels with a heat count (1–4) for the chili icons. */
export const SPICE_OPTIONS = SPICE_LEVELS.map((label, i) => ({ label, heat: i + 1 }))

export const ALLERGEN_ICONS = { dairy: Milk, nuts: Nut, gluten: Wheat, egg: Egg, fish: Fish, soy: Bean }

/** Shown on the empty search state. */
export const SUGGESTIONS = ['naan', 'paneer', 'chai']

export const normalize = (q) => q.trim().toLowerCase()

export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
export const itemsLabel = (n) => plural(n, 'item')

/* ------------------------------------------------------------- allergens */

const ALLERGEN_ORDER = Object.keys(ALLERGENS)

/** Unique allergen ids in a stable, menu-wide order. */
export const sortAllergens = (ids) => ALLERGEN_ORDER.filter((a) => ids.includes(a))

/** 'Dairy · Nuts' */
export const allergenText = (ids) => sortAllergens(ids).map((a) => ALLERGENS[a]).join(' · ')

/* ---------------------------------------------------------------- combos */

export const comboById = Object.fromEntries(COMBOS.map((c) => [c.id, c]))
export const comboDishes = (combo) => combo.items.map((id) => byId[id]).filter(Boolean)
export const comboVeg = (combo) => comboDishes(combo).every((d) => d.veg)
export const comboSaving = (combo) => combo.was - combo.price
export const comboDishNames = (combo) => comboDishes(combo).map((d) => d.name)
export const MAX_SAVING = Math.max(...COMBOS.map(comboSaving))

/** Every allergen in a combo, in menu order. */
export const comboAllergens = (combo) => sortAllergens(comboDishes(combo).flatMap((d) => d.allergens))

/** { allergenId: 'Paneer Tikka, Mango Lassi' } — which dishes in a combo bring each allergen. */
export function comboAllergenSources(combo) {
  const out = {}
  for (const d of comboDishes(combo)) {
    for (const a of d.allergens) out[a] = out[a] ? `${out[a]}, ${d.name}` : d.name
  }
  return out
}

/** Combo deals that include a dish. */
export const combosWith = (dishId) => COMBOS.filter((c) => c.items.includes(dishId))

/** Allergens a combo adds on top of one of its dishes: [{ id, from }]. */
export function comboExtraAllergens(combo, dish) {
  const src = comboAllergenSources(combo)
  return comboAllergens(combo)
    .filter((a) => !dish.allergens.includes(a))
    .map((a) => ({ id: a, from: src[a] }))
}

/* ------------------------------------------------------- browse + search */

/** What a category tab shows: { dishes, combos }. */
export function browse(category) {
  if (category === COMBOS_TAB) return { dishes: [], combos: COMBOS }
  if (category === ALL) return { dishes: MENU, combos: COMBOS }
  return { dishes: MENU.filter((d) => d.category === category), combos: [] }
}

/**
 * Live search across every category: dishes whose name matches come first,
 * then dishes whose description matches. Combos match on their own name, then
 * on the names of the dishes inside them.
 */
export function searchMenu(query) {
  const q = normalize(query)
  if (!q) return { dishes: [], combos: [] }
  const byName = MENU.filter((d) => d.name.toLowerCase().includes(q))
  const byDesc = MENU.filter((d) => !byName.includes(d) && d.desc.toLowerCase().includes(q))
  const comboByName = COMBOS.filter((c) => c.name.toLowerCase().includes(q))
  const comboByDish = COMBOS.filter((c) => !comboByName.includes(c) && comboDishNames(c).some((n) => n.toLowerCase().includes(q)))
  return { dishes: [...byName, ...byDesc], combos: [...comboByName, ...comboByDish] }
}

/** Group dishes under their category, in menu order: [{ category, dishes }]. */
export function groupByCategory(dishes) {
  return CATEGORIES.map((category) => ({ category, dishes: dishes.filter((d) => d.category === category) })).filter((g) => g.dishes.length > 0)
}

/** Split text around case-insensitive matches: [{ text, hit }]. */
export function splitMatches(text, query) {
  const q = normalize(query)
  if (!q) return [{ text, hit: false }]
  const lower = text.toLowerCase()
  const parts = []
  let i = 0
  while (i < text.length) {
    const at = lower.indexOf(q, i)
    if (at === -1) {
      parts.push({ text: text.slice(i), hit: false })
      break
    }
    if (at > i) parts.push({ text: text.slice(i, at), hit: false })
    parts.push({ text: text.slice(at, at + q.length), hit: true })
    i = at + q.length
  }
  return parts
}

/** Result line under the header (also announced politely to screen readers). */
export function statusText(query, category, nDishes, nCombos) {
  const q = query.trim()
  if (q) {
    const n = nDishes + nCombos
    if (!n) return `No dishes match ‘${q}’`
    const parts = [nDishes ? plural(nDishes, 'dish', 'dishes') : null, nCombos ? plural(nCombos, 'combo') : null].filter(Boolean)
    return `${parts.join(' and ')} ${n === 1 ? 'matches' : 'match'} ‘${q}’`
  }
  if (category === ALL) return `${plural(nDishes, 'dish', 'dishes')} and ${plural(nCombos, 'combo deal')}`
  if (category === COMBOS_TAB) return `${plural(nCombos, 'combo deal')} · save up to ${formatINR(MAX_SAVING)}`
  return `${plural(nDishes, 'dish', 'dishes')} in ${category}`
}

/* ------------------------------------------------------------ cart lines */

const portionLabel = (id) => PORTIONS.find((p) => p.id === id)?.label ?? 'Full'

/**
 * Cart line for a dish with the chosen options (the shape useGuest().addToCart
 * and actions.placeOrder expect). Options that don't apply are dropped, so the
 * same choices always produce the same line and merge in the cart.
 */
export function dishLine(dish, { qty = 1, portionId = 'full', spice } = {}) {
  const pid = dish.halfOk ? portionId : 'full'
  return {
    kind: 'dish',
    dishId: dish.id,
    name: dish.name,
    emoji: dish.emoji,
    qty,
    unit: portionPrice(dish, pid),
    portion: portionLabel(pid),
    ...(dish.spicy ? { spice: spice || DEFAULT_SPICE } : {}),
  }
}

export const comboLine = (combo, qty = 1) => ({ kind: 'combo', comboId: combo.id, name: combo.name, emoji: combo.emoji, qty, unit: combo.price })

/** The options of a cart line in words, e.g. 'Half portion · Hot spice'. */
export function lineDetail(line) {
  if (line.kind === 'combo') {
    const c = comboById[line.comboId]
    return c ? `Combo · ${comboDishNames(c).join(' + ')}` : 'Combo deal'
  }
  if (line.kind === 'reward') {
    // The price column already reads "Free"; this names the reward it came from.
    return line.reward && line.reward !== line.name ? `Free · reward: ${line.reward}` : 'Free · paid with reward points'
  }
  const d = byId[line.dishId]
  return [d?.halfOk ? `${line.portion ?? 'Full'} portion` : null, line.spice ? `${line.spice} spice` : null].filter(Boolean).join(' · ')
}

/** Short options for toasts, e.g. 'Half · Hot'. */
function shortOptions(line) {
  const d = byId[line.dishId]
  return [d?.halfOk ? line.portion : null, line.spice].filter(Boolean).join(' · ')
}

/** Toast text after adding a line. */
export function addedText(line) {
  const what = `${line.qty > 1 ? `${line.qty} × ` : ''}${line.name}`
  const opts = line.kind === 'dish' ? shortOptions(line) : ''
  return `Added ${what}${opts ? ` (${opts})` : ''}`
}

/** Points a redeemed reward line gives back when removed (0 if it can't be refunded). */
export const refundablePoints = (line) => (line.kind === 'reward' && line.memberId && line.rewardPoints > 0 ? line.rewardPoints : 0)

/** Allergen ids in one cart line. */
export function lineAllergens(line) {
  if (line.kind === 'combo') {
    const c = comboById[line.comboId]
    return c ? comboAllergens(c) : []
  }
  return byId[line.dishId]?.allergens ?? []
}

/** Every allergen in the cart, in menu order. */
export const cartAllergens = (cart) => sortAllergens(cart.flatMap(lineAllergens))

/** How many of a dish (any options) are in the cart. */
export const dishQtyInCart = (cart, dishId) => cart.filter((l) => l.kind === 'dish' && l.dishId === dishId).reduce((n, l) => n + l.qty, 0)

/** How many of a combo are in the cart. */
export const comboQtyInCart = (cart, comboId) => cart.filter((l) => l.kind === 'combo' && l.comboId === comboId).reduce((n, l) => n + l.qty, 0)
