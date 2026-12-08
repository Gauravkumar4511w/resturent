// Shared demo order + bill maths for the WhileYouWait and Checkout sections.
// The seeded order is shaped exactly like an ORDER_PLACED payload so both
// sections treat "nothing has arrived yet" and "a live order arrived" the same way.

import { byId } from '../../../data/menu.js'
import { SEED_T5_ID, makeSeedT5Order } from '../../../data/seedOrder.js'

export { SEED_T5_ID }

/** Order lifecycle shown on the guest's stage bar (only ever moves forward). */
export const STAGE_IDS = ['ordered', 'cooking', 'ready']

/** The one seeded T5 dinner every section shows (#1040, ₹1,450, cooking). */
export function makeSeedOrder(now = Date.now()) {
  return makeSeedT5Order(now)
}

/** Order ids are strings like '#1044' — compare them loosely. */
export const sameId = (a, b) => a != null && b != null && String(a) === String(b)

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
function labelOf(v) {
  if (v == null || v === '') return null
  if (typeof v === 'object') return v.label ?? v.name ?? null
  return cap(String(v))
}

/**
 * Normalise an ORDER_PLACED payload into bill lines.
 * The contract says `price` per item; we treat it as a unit price unless the
 * numbers only add up to `total` when read as line totals.
 */
export function toLines(order) {
  const items = Array.isArray(order?.items) ? order.items : []
  const qtyOf = (i) => Math.max(1, Math.round(Number(i?.qty) || 1))
  const priceOf = (i) => Number(i?.price) || 0
  const unitSum = items.reduce((s, i) => s + priceOf(i) * qtyOf(i), 0)
  const lineSum = items.reduce((s, i) => s + priceOf(i), 0)
  const total = Number(order?.total)
  const priceIsLineTotal =
    Number.isFinite(total) && Math.abs(unitSum - total) > 1 && Math.abs(lineSum - total) <= 1

  return items.map((i, idx) => {
    const qty = qtyOf(i)
    const price = priceOf(i)
    const portion = labelOf(i.portion)
    // Combos arrive pre-split into dishes, each tagged with `combo: '<combo name>'`.
    const combo = typeof i.combo === 'string' && i.combo ? i.combo : null
    const meta = [portion && portion !== 'Regular' ? portion : null, labelOf(i.spice), combo]
      .filter(Boolean)
      .join(' · ')
    return {
      key: `${i.id ?? 'item'}-${idx}`,
      id: i.id,
      name: i.name ?? byId[i.id]?.name ?? 'Item',
      qty,
      station: i.station ?? byId[i.id]?.station ?? null,
      meta,
      amount: Math.round(priceIsLineTotal ? price : price * qty),
    }
  })
}

/** Display label for an order id with exactly one leading '#' (long ids are shortened). */
export function shortId(id) {
  const core = String(id ?? '').replace(/^#+/, '').trim()
  if (!core) return '#—'
  return `#${core.length > 8 ? core.slice(-6).toUpperCase() : core.toUpperCase()}`
}

/**
 * Split an integer `total` across `weights` so the parts always add back up
 * to the total exactly (largest-remainder rounding).
 */
export function allocate(total, weights) {
  const sum = weights.reduce((a, b) => a + b, 0)
  if (sum <= 0) return weights.map((_, i) => (i === 0 ? total : 0))
  const raw = weights.map((w) => (total * w) / sum)
  const parts = raw.map((r) => Math.floor(r))
  const rem = total - parts.reduce((a, b) => a + b, 0)
  const order = raw.map((r, i) => [r - parts[i], i]).sort((a, b) => b[0] - a[0])
  for (let k = 0; k < rem; k++) parts[order[k % order.length][1]] += 1
  return parts
}
