// Options + cart maths for the dish customization demo (DishCustomize).

import { Bean, Egg, Fish, Milk, Nut, Wheat } from 'lucide-react'
import { ALLERGENS, COMBOS, PORTIONS, SPICE_LEVELS, byId, portionPrice } from '../../../data/menu.js'

/** Dishes visitors can switch between. Chosen so the options visibly differ:
 *  Butter Chicken (dairy + nuts, spicy, Half/Full, combo), Malai Kofta (no combo),
 *  Paneer Tikka (another combo), Mango Lassi (no spice, Full only). */
export const CUSTOM_DISHES = ['butter-chicken', 'malai-kofta', 'paneer-tikka', 'mango-lassi'].map((id) => byId[id])

export const FIRST_ORDER_NO = 1044
export const MAX_QTY = 9
export const DEFAULT_SPICE = 'Medium'
export const CUSTOM_STEPS = ['Choose options', 'Add to order', 'Place order']

export const ALLERGEN_ICONS = { dairy: Milk, nuts: Nut, gluten: Wheat, egg: Egg, fish: Fish, soy: Bean }

/** Spice levels with their chilli count (1–4). */
export const SPICE_OPTIONS = SPICE_LEVELS.map((label, i) => ({ label, heat: i + 1 }))

export const allergenLabels = (ids) => ids.map((id) => ALLERGENS[id])

/** The combo deal that includes this dish, if any. */
export const comboFor = (dishId) => COMBOS.find((c) => c.items.includes(dishId)) ?? null

export const comboDishNames = (combo) => combo.items.map((id) => byId[id].name)

/** Allergens a combo adds on top of the main dish: [{ id, label, from }]. */
export function comboExtraAllergens(combo, dish) {
  const extra = new Map()
  for (const id of combo.items) {
    if (id === dish.id) continue
    for (const a of byId[id].allergens) {
      if (dish.allergens.includes(a)) continue
      extra.set(a, [...(extra.get(a) ?? []), byId[id].name])
    }
  }
  return [...extra].map(([id, from]) => ({ id, label: ALLERGENS[id], from: from.join(', ') }))
}

/** Build a cart line from the current choices. Same choices → same key, so repeats merge. */
export function makeLine(dish, { spice, portion, qty, combo }) {
  const deal = combo ? comboFor(dish.id) : null
  const portionId = deal || !dish.halfOk ? 'full' : portion
  const spiceLabel = dish.spicy ? spice : null
  const portionLabel = dish.halfOk && !deal ? PORTIONS.find((p) => p.id === portionId).label : null
  return {
    key: [dish.id, deal?.id ?? '', portionId, spiceLabel ?? ''].join('|'),
    qty,
    unit: deal ? deal.price : portionPrice(dish, portionId),
    name: deal ? deal.name : dish.name,
    emoji: deal ? deal.emoji : dish.emoji,
    detail: (deal ? [`with ${dish.name}`, spiceLabel && `${spiceLabel} spice`] : [portionLabel, spiceLabel && `${spiceLabel} spice`])
      .filter(Boolean)
      .join(' · '),
  }
}

export function addLine(cart, line) {
  if (!cart.some((l) => l.key === line.key)) return [...cart, line]
  return cart.map((l) => (l.key === line.key ? { ...l, qty: Math.min(99, l.qty + line.qty) } : l))
}

export const cartCount = (cart) => cart.reduce((s, l) => s + l.qty, 0)
export const cartTotal = (cart) => cart.reduce((s, l) => s + l.unit * l.qty, 0)
export const itemsLabel = (n) => `${n} ${n === 1 ? 'item' : 'items'}`
