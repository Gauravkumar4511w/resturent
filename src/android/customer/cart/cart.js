// Cart maths for the diner app (pure — no React, no DOM; tested in customer.test.js).
//
// A cart is { lines, note }. Lines store WHAT was chosen, never the price: prices, names and
// sold-out status are read live from the menu in the store, because the owner can edit the menu
// (or the AI scanner can add to it) while the diner is looking at their cart.
//
//   { id, kind: 'dish',   dishId, qty, portion: 'Full'|'Half', spice?, note? }
//   { id, kind: 'combo',  comboId, qty }
//   { id, kind: 'reward', dishId, qty: 1, reward: 'Free Masala Chai', points, rewardId, memberId }

import { portionPrice } from '../../store/selectors.js'

export const MAX_QTY = 20
export const EMPTY_CART = Object.freeze({ lines: [], note: '' })

let seq = 0
export const newLineId = () => `c${Date.now().toString(36)}${(seq++).toString(36)}`

const clean = (t) => String(t ?? '').trim()

/** Same dish + portion + spice + note (or same combo) → one line. Reward lines never merge. */
export function sameLine(a, b) {
  if (a.kind === 'reward' || b.kind === 'reward' || a.kind !== b.kind) return false
  if (a.kind === 'combo') return a.comboId === b.comboId
  return a.dishId === b.dishId && (a.portion ?? 'Full') === (b.portion ?? 'Full') && (a.spice ?? null) === (b.spice ?? null) && clean(a.note) === clean(b.note)
}

/** Add a line (merging quantities with an identical one). */
export function addLine(cart, line) {
  const qty = line.kind === 'reward' ? 1 : Math.max(1, Math.min(MAX_QTY, Math.round(line.qty ?? 1)))
  const next = { ...line, qty, id: line.id ?? newLineId() }
  if (next.kind === 'dish') {
    next.portion = next.portion ?? 'Full'
    if (clean(next.note)) next.note = clean(next.note)
    else delete next.note
  }
  const i = cart.lines.findIndex((l) => sameLine(l, next))
  if (i < 0) return { ...cart, lines: [...cart.lines, next] }
  const lines = cart.lines.slice()
  lines[i] = { ...lines[i], qty: Math.min(MAX_QTY, lines[i].qty + qty) }
  return { ...cart, lines }
}

/** Change a line's quantity (0 or less removes it; reward lines stay at 1). */
export function setLineQty(cart, id, qty) {
  if (qty <= 0) return removeLine(cart, id)
  return { ...cart, lines: cart.lines.map((l) => (l.id === id ? { ...l, qty: l.kind === 'reward' ? 1 : Math.min(MAX_QTY, Math.round(qty)) } : l)) }
}

export function removeLine(cart, id) {
  return { ...cart, lines: cart.lines.filter((l) => l.id !== id) }
}

/** 'ok' | 'soldout' (on the menu but not orderable now) | 'gone' (removed from the menu). */
export function lineStatus(s, line) {
  if (line.kind === 'combo') {
    const c = s.menu.combos.find((x) => x.id === line.comboId)
    if (!c) return 'gone'
    const dishes = c.items.map((id) => s.menu.items[id])
    if (dishes.some((d) => !d || d.archived)) return 'gone'
    return c.available === false || dishes.some((d) => !d.available) ? 'soldout' : 'ok'
  }
  const d = s.menu.items[line.dishId]
  if (!d || d.archived) return 'gone'
  return d.available ? 'ok' : 'soldout'
}

/** Unit price right now (rewards are free). */
export function lineUnit(s, line) {
  if (line.kind === 'reward') return 0
  if (line.kind === 'combo') return s.menu.combos.find((x) => x.id === line.comboId)?.price ?? 0
  const d = s.menu.items[line.dishId]
  return d ? portionPrice(d, line.portion) : 0
}

function lineInfo(s, line) {
  if (line.kind === 'combo') {
    const c = s.menu.combos.find((x) => x.id === line.comboId)
    const items = (c?.items ?? []).map((id) => s.menu.items[id]?.name).filter(Boolean)
    return { name: c?.name ?? 'Combo', emoji: c?.emoji ?? '🍱', veg: (c?.items ?? []).every((id) => s.menu.items[id]?.veg), items }
  }
  const d = s.menu.items[line.dishId]
  return { name: line.kind === 'reward' ? line.reward ?? d?.name ?? 'Reward' : d?.name ?? 'Dish', emoji: d?.emoji ?? '🍽️', veg: d?.veg ?? true, items: [] }
}

/**
 * The cart priced against the live menu.
 *   lines    every line + { name, emoji, veg, items, status, ok, unit, total }
 *   ok       lines that can be ordered; blocked = sold out / removed (flagged, never ordered)
 *   count    items that will be ordered; subtotal = their price (before GST)
 */
export function priceCart(s, cart) {
  const lines = cart.lines.map((l) => {
    const status = lineStatus(s, l)
    const unit = lineUnit(s, l)
    return { ...l, ...lineInfo(s, l), status, ok: status === 'ok', unit, total: unit * l.qty }
  })
  const ok = lines.filter((l) => l.ok)
  return {
    lines,
    ok,
    blocked: lines.filter((l) => !l.ok),
    count: ok.reduce((n, l) => n + l.qty, 0),
    allCount: lines.reduce((n, l) => n + l.qty, 0),
    subtotal: ok.reduce((n, l) => n + l.total, 0),
  }
}

/** The orderable lines in the shape placeOrder() expects. */
export function orderLines(priced) {
  return priced.ok.map((l) => {
    if (l.kind === 'combo') return { kind: 'combo', comboId: l.comboId, qty: l.qty }
    if (l.kind === 'reward') return { kind: 'reward', dishId: l.dishId, reward: l.reward }
    return { kind: 'dish', dishId: l.dishId, qty: l.qty, portion: l.portion ?? 'Full', ...(l.spice ? { spice: l.spice } : {}) }
  })
}

/** One note for the kitchen: per-dish notes ('Paneer Tikka: no onion') + the cart note. */
export function kitchenNote(priced, note = '') {
  const parts = priced.ok.filter((l) => l.kind === 'dish' && clean(l.note)).map((l) => `${l.name}: ${clean(l.note)}`)
  if (clean(note)) parts.push(clean(note))
  return parts.join(' · ')
}

/** How many of a dish are in the cart (any portion / spice; rewards excluded). */
export const dishQtyInCart = (cart, dishId) => cart.lines.reduce((n, l) => n + (l.kind === 'dish' && l.dishId === dishId ? l.qty : 0), 0)

/** Small detail text under a cart line: 'Half · Hot · no onion'. */
export function cartLineMeta(l) {
  if (l.kind === 'combo') return l.items.join(' + ')
  if (l.kind === 'reward') return `Reward · ${l.points} points`
  return [l.portion === 'Half' ? 'Half' : null, l.spice ?? null, clean(l.note) || null].filter(Boolean).join(' · ')
}
