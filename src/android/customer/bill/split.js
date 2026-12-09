// Bill maths for the diner's Bill tab (pure — tested in customer.test.js).
// All money is whole rupees and works on sessionBill() from store/selectors.js:
//   { lines, subtotal, tax, total, paid, pending, remaining, payments }

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const MIN_PEOPLE = 2
export const MAX_PEOPLE = 8
export const clampPeople = (n) => Math.max(MIN_PEOPLE, Math.min(MAX_PEOPLE, Math.round(Number(n) || MIN_PEOPLE)))

export const sumLines = (lines) => lines.reduce((n, l) => n + l.unit * l.qty, 0)

/** Loyalty points for a bill payment: 1 point for every ₹10 (tips excluded), as pay() awards. */
export const pointsFor = (amount, per = 10) => Math.floor(Math.max(0, amount) / per)

/** Bill rupees (incl. GST) this guest has paid or is waiting on staff to confirm. */
export const coveredBy = (bill, guestId) => bill.payments.filter((p) => p.guestId === guestId).reduce((n, p) => n + p.amount, 0)

/** A food subtotal with its part of the GST added (GST is shared in proportion). */
export const withTax = (bill, sub) => (bill.subtotal > 0 ? Math.round((sub * bill.total) / bill.subtotal) : 0)

/**
 * What this phone should pay now.
 *   mode 'full'  → everything the table still owes
 *   mode 'equal' → one of `people` equal shares of the whole bill, minus what I already covered
 *   mode 'items' → my own lines (+ their GST), minus what I already covered
 * Never more than the bill's remaining amount, never negative.
 */
export function shareFor(bill, { mode = 'full', people = MIN_PEOPLE, guestId = null } = {}) {
  const covered = coveredBy(bill, guestId)
  if (mode === 'equal') {
    const n = clampPeople(people)
    const each = Math.ceil(bill.total / n)
    return { mode, amount: Math.min(bill.remaining, Math.max(0, each - covered)), each, people: n, covered }
  }
  if (mode === 'items') {
    const lines = bill.lines.filter((l) => guestId && l.guestId === guestId)
    const target = withTax(bill, sumLines(lines))
    return { mode, amount: Math.min(bill.remaining, Math.max(0, target - covered)), target, lines, covered }
  }
  return { mode: 'full', amount: bill.remaining, covered }
}

/** Tip on the share, from a preset percentage. */
export const tipFor = (amount, pct) => (pct > 0 && amount > 0 ? Math.round((amount * pct) / 100) : 0)

/**
 * Who has paid what across the table.
 *   rows: one per guest (+ anyone who paid and has left): { id, name, bot, ordered, paid, pending }
 *   paidPct / pendingPct of the total; settled when nothing is owed or waiting.
 */
export function tableStatus(bill, guests = []) {
  const byGuest = new Map()
  for (const g of guests) byGuest.set(g.id, { id: g.id, name: g.name || 'Guest', bot: !!g.bot, ordered: 0, paid: 0, pending: 0 })
  for (const l of bill.lines) {
    const r = byGuest.get(l.guestId)
    if (r) r.ordered += l.unit * l.qty
  }
  for (const p of bill.payments) {
    const key = p.guestId ?? `name:${p.guestName}`
    if (!byGuest.has(key)) byGuest.set(key, { id: key, name: p.guestName || 'Guest', bot: false, ordered: 0, paid: 0, pending: 0, left: true })
    const r = byGuest.get(key)
    if (p.status === 'paid') r.paid += p.amount
    else r.pending += p.amount
  }
  const rows = [...byGuest.values()].map((r) => ({ ...r, ordered: withTax(bill, r.ordered) }))
  const pct = (n) => (bill.total > 0 ? Math.min(100, (n / bill.total) * 100) : 0)
  return {
    rows,
    paidPct: pct(bill.paid),
    pendingPct: Math.min(100 - pct(bill.paid), pct(bill.pending)),
    settled: bill.total > 0 && bill.remaining <= 0 && bill.pending <= 0,
  }
}

/** Detail text under a bill line: 'Half · Hot · Curry Night Thali'. */
export function billLineMeta(l) {
  return [l.portion === 'Half' ? 'Half' : null, l.spice ?? null, l.combo ? `Combo: ${l.combo}` : null, l.reward ? 'Free reward' : null].filter(Boolean).join(' · ')
}
