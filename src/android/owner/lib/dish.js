// Dish editor form helpers: blank form, dish ↔ form, validation. Pure — covered by owner.test.js.

import { STATIONS, ALLERGENS, findDishByName } from '../../store/selectors.js'

/** The emoji picker grid (24 food emoji). */
export const FOOD_EMOJI = ['🍛', '🍲', '🥘', '🍚', '🫓', '🥟', '🍢', '🧀', '🥦', '🌶️', '🍗', '🍖', '🐟', '🦐', '🥚', '🥗', '🍜', '🥙', '🍳', '🥞', '🍡', '🍨', '🍵', '🥭']

export const NEW_CATEGORY = '__new__'

/** A blank form for "Add a dish". */
export function emptyForm(category = 'Mains') {
  return { name: '', category, newCategory: '', price: '', desc: '', veg: true, spicy: false, halfOk: false, allergens: [], station: 'Curry', minutes: 12, emoji: '🍛', available: true }
}

/** Existing dish → editable form. */
export function dishToForm(d) {
  return {
    name: d.name,
    category: d.category,
    newCategory: '',
    price: String(d.price ?? ''),
    desc: d.desc ?? '',
    veg: !!d.veg,
    spicy: !!d.spicy,
    halfOk: !!d.halfOk,
    allergens: [...(d.allergens ?? [])],
    station: STATIONS.includes(d.station) ? d.station : 'Curry',
    minutes: d.minutes ?? 10,
    emoji: d.emoji || '🍽️',
    available: d.available !== false,
  }
}

/** The category the form will save into (a typed new one wins when chosen). */
export const formCategory = (f) => (f.category === NEW_CATEGORY ? f.newCategory.trim() : f.category)

/**
 * Field errors (empty object = valid).
 * selfId: the dish being edited (so it doesn't clash with its own name).
 */
export function validateDish(f, s, selfId = null) {
  const e = {}
  const name = f.name.trim()
  if (name.length < 2) e.name = 'Give the dish a name (at least 2 letters).'
  else if (name.length > 60) e.name = 'Keep the name under 60 letters.'
  else {
    const clash = findDishByName(s, name)
    if (clash && clash.id !== selfId) e.name = `“${clash.name}” is already on the menu.`
  }
  const cat = formCategory(f)
  if (!cat) e.category = f.category === NEW_CATEGORY ? 'Type a name for the new category.' : 'Pick a category.'
  else if (cat.length > 30) e.category = 'Keep the category under 30 letters.'
  const price = Number(String(f.price).replace(/[,\s₹]/g, ''))
  if (!String(f.price).trim() || !Number.isFinite(price)) e.price = 'Enter a price in rupees.'
  else if (price <= 0) e.price = 'The price must be more than ₹0.'
  else if (price > 100000) e.price = 'That price looks too high.'
  const min = Number(f.minutes)
  if (!Number.isFinite(min) || min < 1 || min > 90) e.minutes = 'Prep time is 1 to 90 minutes.'
  if (f.desc.length > 240) e.desc = 'Keep the description under 240 letters.'
  return e
}

/** Form → the dish fields addDish / updateDish take. */
export function formToDish(f) {
  return {
    name: f.name.trim(),
    category: formCategory(f),
    price: Math.round(Number(String(f.price).replace(/[,\s₹]/g, ''))),
    desc: f.desc.trim(),
    veg: !!f.veg,
    spicy: !!f.spicy,
    halfOk: !!f.halfOk,
    allergens: f.allergens.filter((a) => a in ALLERGENS),
    station: STATIONS.includes(f.station) ? f.station : 'Curry',
    minutes: Math.round(Number(f.minutes)),
    emoji: f.emoji || '🍽️',
    available: !!f.available,
  }
}

/** Non-archived dish count per category name. */
export function categoryCounts(s) {
  const out = Object.fromEntries(s.menu.categories.map((c) => [c, 0]))
  Object.values(s.menu.items).forEach((d) => {
    if (!d.archived) out[d.category] = (out[d.category] ?? 0) + 1
  })
  return out
}
