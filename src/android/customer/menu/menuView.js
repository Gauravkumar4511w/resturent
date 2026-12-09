// What the Menu tab shows, from the live menu in the store (pure helpers).
import { menuItems, searchMenu } from '../../store/selectors.js'

export const ALL = 'all'
export const COMBOS = 'combos'

/** Dishes for the current search / tab / veg filter. A search looks across the whole menu. */
export function visibleDishes(s, { query = '', tab = ALL, vegOnly = false } = {}) {
  const q = query.trim()
  let list = q ? searchMenu(s, q) : menuItems(s)
  if (!q && tab !== ALL) list = tab === COMBOS ? [] : list.filter((d) => d.category === tab)
  return vegOnly ? list.filter((d) => d.veg) : list
}

const comboDishes = (s, c) => c.items.map((id) => s.menu.items[id])

/** Combos still on the menu (every dish exists), matching the search / veg filter. */
export function visibleCombos(s, { query = '', vegOnly = false } = {}) {
  const q = query.trim().toLowerCase()
  return s.menu.combos.filter((c) => {
    const dishes = comboDishes(s, c)
    if (dishes.some((d) => !d || d.archived)) return false
    if (vegOnly && !dishes.every((d) => d.veg)) return false
    return !q || `${c.name} ${dishes.map((d) => d.name).join(' ')}`.toLowerCase().includes(q)
  })
}

export function comboAvailable(s, c) {
  return c.available !== false && comboDishes(s, c).every((d) => d && !d.archived && d.available)
}

/** [{ category, dishes }] in the owner's category order (unknown categories last). */
export function groupByCategory(list, categories) {
  const map = new Map()
  for (const d of list) {
    if (!map.has(d.category)) map.set(d.category, [])
    map.get(d.category).push(d)
  }
  const order = [...categories.filter((c) => map.has(c)), ...[...map.keys()].filter((c) => !categories.includes(c))]
  return order.map((category) => ({ category, dishes: map.get(category) }))
}

/** Tabs: All · each category that has dishes · Combos. */
export function menuTabs(s) {
  const dishes = menuItems(s)
  const counts = {}
  dishes.forEach((d) => (counts[d.category] = (counts[d.category] ?? 0) + 1))
  const cats = [...s.menu.categories.filter((c) => counts[c]), ...Object.keys(counts).filter((c) => !s.menu.categories.includes(c))]
  const combos = visibleCombos(s).length
  return [{ id: ALL, label: 'All' }, ...cats.map((c) => ({ id: c, label: c, count: counts[c] })), ...(combos ? [{ id: COMBOS, label: 'Combos', count: combos }] : [])]
}

/** Dishes the owner added tonight (by hand or with the AI menu scan) get a "New" tag. */
export const isNewDish = (d) => d.source === 'ai' || d.source === 'manual'
