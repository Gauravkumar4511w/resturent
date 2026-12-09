// Search + category logic for the menu demo (MenuBrowse).
// The search applies inside the selected tab ("All" by default); every tab shows
// how many dishes it holds — or, while searching, how many of them match.

import { CATEGORIES, MENU } from '../../../data/menu.js'

export const ALL = 'All'
export const MENU_TABS = [ALL, ...CATEGORIES]

/** Quick searches offered next to the phone. "pizza" is there on purpose to show the empty state. */
export const SUGGESTIONS = ['naan', 'paneer', 'lassi', 'pizza']

/** One emoji per course for the 3D course ring (decorative). */
export const COURSE_EMOJI = { Starters: '🥟', Mains: '🍛', Breads: '🫓', Drinks: '🥭', Desserts: '🍨' }

export const normalize = (q) => q.trim().toLowerCase()

/** Dishes matching a query across the whole menu: name matches first, then description matches. */
export function matchDishes(query) {
  const q = normalize(query)
  if (!q) return MENU
  const byName = MENU.filter((d) => d.name.toLowerCase().includes(q))
  const byDesc = MENU.filter((d) => !byName.includes(d) && d.desc.toLowerCase().includes(q))
  return [...byName, ...byDesc]
}

/** Dishes to show for a query inside a tab. */
export function visibleDishes(query, category) {
  const base = matchDishes(query)
  return category === ALL ? base : base.filter((d) => d.category === category)
}

/** { [tab]: count } for a query (or the plain counts when the query is empty). */
export function tabCounts(query) {
  const base = matchDishes(query)
  return Object.fromEntries(MENU_TABS.map((c) => [c, c === ALL ? base.length : base.filter((d) => d.category === c).length]))
}

/** Group dishes under their course, in menu order: [{ category, dishes }]. */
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

/**
 * Status line (also announced politely to screen readers).
 * count – dishes shown in this tab; total – matches across every tab.
 */
export function resultStatus(query, category, count, total) {
  const q = query.trim()
  if (!q) return category === ALL ? `All ${dishCount(count)}` : `${dishCount(count)} in ${category}`
  if (total === 0) return `No dishes match ‘${q}’`
  if (category === ALL) return `${dishCount(count)} ${count === 1 ? 'matches' : 'match'} ‘${q}’`
  if (count === 0) return `No ${category.toLowerCase()} match ‘${q}’ · ${total} in other courses`
  return `${dishCount(count)} in ${category} ${count === 1 ? 'matches' : 'match'} ‘${q}’`
}

/** Which course the 3D ring should face: the selected tab, else the first course with a match. */
export function ringCourse(query, category, counts) {
  if (category !== ALL) return category
  if (!normalize(query)) return null
  return CATEGORIES.find((c) => counts[c] > 0) ?? null
}
