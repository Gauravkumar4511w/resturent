// Search + category logic for the menu demo (MenuBrowse).

import { CATEGORIES, MENU } from '../../../data/menu.js'

export const ALL = 'All'
export const MENU_TABS = [ALL, ...CATEGORIES]

/** Chips under the phone. "pizza" is there on purpose to show the empty state. */
export const SUGGESTIONS = ['naan', 'paneer', 'lassi', 'pizza']

export const tabCount = Object.fromEntries(
  MENU_TABS.map((c) => [c, c === ALL ? MENU.length : MENU.filter((d) => d.category === c).length]),
)

export const normalize = (q) => q.trim().toLowerCase()

/**
 * Dishes to show. A non-empty query searches every category (dish name first,
 * then description); otherwise the active category (or everything for "All").
 */
export function visibleDishes(query, category) {
  const q = normalize(query)
  if (q) {
    const byName = MENU.filter((d) => d.name.toLowerCase().includes(q))
    const byDesc = MENU.filter((d) => !byName.includes(d) && d.desc.toLowerCase().includes(q))
    return [...byName, ...byDesc]
  }
  return category === ALL ? MENU : MENU.filter((d) => d.category === category)
}

/** Group dishes under their category, in menu order: [{ category, dishes }]. */
export function groupByCategory(dishes) {
  return CATEGORIES.map((category) => ({ category, dishes: dishes.filter((d) => d.category === category) })).filter(
    (g) => g.dishes.length > 0,
  )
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

export const dishCount = (n) => `${n} ${n === 1 ? 'dish' : 'dishes'}`

/** Status line (also announced politely to screen readers). */
export function resultStatus(query, category, count) {
  const q = query.trim()
  if (q) {
    if (count === 0) return `No dishes match ‘${q}’`
    return `${dishCount(count)} ${count === 1 ? 'matches' : 'match'} ‘${q}’ · searching all categories`
  }
  if (category === ALL) return `All ${dishCount(count)}`
  return `${dishCount(count)} in ${category}`
}
