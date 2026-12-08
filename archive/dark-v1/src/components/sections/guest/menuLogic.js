// Pure helpers for the guest menu demo (cart maths + order payload).

import { COMBOS, PORTIONS, byId } from '../../../data/menu.js'

export const DEFAULT_SPICE = 'Medium'
export const DEFAULT_PORTION = 'regular'

export const portionById = Object.fromEntries(PORTIONS.map((p) => [p.id, p]))

/** Unit price of a dish at a given portion size (price × multiplier). */
export const portionPrice = (dish, portionId) => Math.round(dish.price * (portionById[portionId]?.mult ?? 1))

/**
 * Expand a combo into its component dishes so the KDS can split them by
 * station. Each part's price is a share of the combo price (weighted by the
 * dish's menu price) and the parts always sum exactly to the combo price.
 */
function comboParts(combo) {
  const dishes = combo.items.map((id) => byId[id]).filter(Boolean)
  const base = dishes.reduce((s, d) => s + d.price, 0) || 1
  let allocated = 0
  return dishes.map((d, i) => {
    const price = i === dishes.length - 1 ? combo.price - allocated : Math.round((combo.price * d.price) / base)
    allocated += price
    return {
      id: d.id,
      name: d.name,
      station: d.station,
      veg: d.veg,
      ...(d.spicy ? { spice: DEFAULT_SPICE } : {}),
      portion: portionById[DEFAULT_PORTION].label,
      price,
    }
  })
}

export const COMBO_PARTS = Object.fromEntries(COMBOS.map((c) => [c.id, comboParts(c)]))

export const cartCount = (cart) => cart.reduce((s, l) => s + l.qty, 0)
export const cartTotal = (cart) => cart.reduce((s, l) => s + l.unit * l.qty, 0)

/**
 * Cart lines → ORDER_PLACED items: [{ id, name, qty, station, spice?, portion, price }]
 * `price` is the unit price; total = Σ price × qty. Combos are expanded into
 * their dishes (tagged with `combo`) so each lands on its own KDS station.
 */
export function toOrderItems(cart) {
  const items = []
  for (const line of cart) {
    if (line.kind === 'combo') {
      for (const part of COMBO_PARTS[line.id] ?? []) {
        items.push({
          id: part.id,
          name: part.name,
          qty: line.qty,
          station: part.station,
          ...(part.spice ? { spice: part.spice } : {}),
          portion: part.portion,
          price: part.price,
          combo: line.name,
        })
      }
    } else {
      items.push({
        id: line.id,
        name: line.name,
        qty: line.qty,
        station: line.station,
        ...(line.spice ? { spice: line.spice } : {}),
        portion: line.portion,
        price: line.unit,
      })
    }
  }
  return items
}

/** Sequential order ids: #1044, #1045, … */
// Monotonic per page-load so two demo orders never share an id
// (StaffConsole / KDS dedupe on id). Scheme: see src/data/seedOrder.js.
let nextOrderNo = 1044
export const makeOrderId = () => '#' + String(nextOrderNo++)

export const matchesDish = (dish, q) =>
  dish.name.toLowerCase().includes(q) || dish.desc.toLowerCase().includes(q) || dish.category.toLowerCase().includes(q)

export const matchesCombo = (combo, q) =>
  combo.name.toLowerCase().includes(q) || (COMBO_PARTS[combo.id] ?? []).some((p) => p.name.toLowerCase().includes(q))
