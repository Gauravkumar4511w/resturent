// What the emailed receipt contained at the moment it was sent (pure).

import { TAX_RATE } from '../../store/selectors.js'
import { pointsFor } from './split.js'

/**
 * Snapshot of the table bill as of `at` (when the receipt was sent):
 * orders placed and payments made up to then. `isMine(payment)` picks the
 * payments made from this phone.
 */
export function receiptSnapshot(bill, at, isMine) {
  const cutoff = at + 1500
  const orders = bill.orders.filter((o) => o.placedAt <= cutoff)
  const ids = new Set(orders.map((o) => o.id))
  const lines = bill.lines.filter((l) => ids.has(l.orderId))
  const subtotal = lines.reduce((s, l) => s + l.unit * l.qty, 0)
  const tax = Math.round(subtotal * TAX_RATE)
  const total = subtotal + tax
  const payments = bill.payments.filter((p) => p.at <= cutoff)
  const mine = payments.filter(isMine)
  // Including tips. Cash / bank payments count as paid only once staff confirm them.
  const paidAll = payments.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount + p.tip, 0)
  const pendingAll = payments.filter((p) => p.status !== 'paid').reduce((s, p) => s + p.amount + p.tip, 0)
  const tips = payments.reduce((s, p) => s + p.tip, 0)
  const confirmed = payments.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0)
  const covered = payments.reduce((s, p) => s + p.amount, 0)
  // 'paid' only once staff have confirmed every cash / bank payment that covers the bill.
  let status = 'part'
  if (total > 0 && confirmed >= total) status = 'paid'
  else if (total > 0 && covered >= total) status = 'waiting'
  const points = mine.filter((p) => p.memberId).reduce((s, p) => s + pointsFor(p.amount), 0)
  const pointsPending = mine.some((p) => p.memberId && p.status !== 'paid')
  return {
    orders,
    lines,
    subtotal,
    tax,
    total,
    payments,
    mine,
    tips,
    paidAll, // confirmed payments, including tips
    pendingAll, // payments staff still have to confirm, including tips
    status, // 'paid' | 'waiting' (covered, staff still to confirm) | 'part'
    points,
    pointsPending,
  }
}
