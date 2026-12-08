// Bill-splitting maths for the guest Bill screen. Pure functions over the
// store's sessionBill(). All money is whole rupees; every split is allocated
// with the largest-remainder method so the shares add up to exactly what the
// table still owes.

import { formatINR } from '../../../data/menu.js'

/** Tint per guest, by their position in the session (same color on every phone). */
const TINT_CYCLE = ['tomato', 'ocean', 'plum', 'basil', 'saffron']

const FRACTION = { 2: '½', 3: '⅓', 4: '¼', 5: '⅕', 6: '⅙', 7: '⅐', 8: '⅛', 9: '⅑', 10: '⅒' }

/** Split `total` across `weights` in whole rupees (largest remainder), so the parts sum to `total`. */
export function allocate(total, weights) {
  const sum = weights.reduce((s, w) => s + w, 0)
  if (!weights.length) return []
  if (sum <= 0 || total <= 0) return weights.map(() => 0)
  const raw = weights.map((w) => (total * w) / sum)
  const out = raw.map((v) => Math.floor(v))
  let left = total - out.reduce((s, v) => s + v, 0)
  const order = raw.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1])
  for (let k = 0; left > 0; k += 1, left -= 1) out[order[k % order.length][1]] += 1
  return out
}

/** 'Priya' → 'P', 'Asha Rao' → 'AR'. */
export function initials(name) {
  const parts = String(name || 'Guest').trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return 'G'
  const a = parts[0][0]
  const b = parts.length > 1 ? parts[parts.length - 1][0] : ''
  return (a + b).toUpperCase()
}

/**
 * Guests at the table in display order: this phone first, then everyone else in
 * the order they joined. Each gets initials and a tint that matches on every phone.
 */
export function tableGuests(session, meId) {
  const list = (session?.guests ?? []).map((g, i) => ({
    id: g.id,
    name: g.name || 'Guest',
    bot: !!g.bot,
    isMe: g.id === meId,
    placeholder: false,
    tint: TINT_CYCLE[i % TINT_CYCLE.length],
    initials: initials(g.name),
  }))
  const me = list.find((g) => g.isMe)
  return me ? [me, ...list.filter((g) => !g.isMe)] : list
}

/** Someone counted in an equal split who has no phone at the table (e.g. "Guest 5"). */
function placeholder(sessionId, index) {
  const name = `Guest ${index + 1}`
  return {
    id: `${sessionId}-extra-${index + 1}`,
    name,
    bot: true,
    isMe: false,
    placeholder: true,
    tint: TINT_CYCLE[index % TINT_CYCLE.length],
    initials: String(index + 1),
  }
}

/** Payments grouped by guestId: { amount, tip, status: 'paid'|'pending', methods[], payments[] }. */
export function coverageByGuest(payments) {
  const map = {}
  for (const p of payments) {
    if (!p.guestId) continue
    const c = (map[p.guestId] ??= { amount: 0, tip: 0, status: 'paid', methods: [], payments: [] })
    c.amount += p.amount
    c.tip += p.tip
    if (p.status === 'pending') c.status = 'pending'
    if (!c.methods.includes(p.method)) c.methods.push(p.method)
    c.payments.push(p)
  }
  return map
}

export const lineTotal = (l) => l.unit * l.qty
const sumLines = (lines) => lines.reduce((s, l) => s + lineTotal(l), 0)

function describeOwn(own, sharedSub, people, isMe) {
  const names = own.map((l) => (l.qty > 1 ? `${l.qty}× ${l.name}` : l.name))
  let text = names.slice(0, 2).join(', ')
  if (names.length > 2) text += ` +${names.length - 2} more`
  const frac = FRACTION[people] ?? `1/${people}`
  if (sharedSub > 0) return text ? `${text} + ${frac} of shared` : `${frac} of the shared plates`
  return text || (isMe ? 'Nothing of your own' : 'Nothing of their own')
}

/** Tip on the food part (subtotal portion, before GST) of `amount`. */
export function tipFor(amount, pct, bill) {
  if (!bill.total || amount <= 0 || pct <= 0) return 0
  return Math.round((((amount * bill.subtotal) / bill.total) * pct) / 100)
}

/** Loyalty points for a bill payment: 1 point per ₹10 (tips excluded), as the store's pay() does. */
export const pointsFor = (amount) => Math.floor(Math.max(0, amount) / 10)

/**
 * Who pays what, live.
 *   mode: 'full' (this phone pays everything still owed) | 'equal' | 'items'
 *   people: head count for 'equal' (extra heads beyond the phones at the table become "Guest N")
 *
 * 'equal' / 'items': each person's target share of the whole bill is allocated
 * first (equal weights, or what they ordered plus an equal part of the shared
 * lines). What they already paid (paid or waiting for staff) is taken off, and
 * the bill's remaining amount is allocated over those outstanding amounts — so
 * the shares always sum to exactly bill.remaining, and someone who paid earlier
 * owes their part of anything the table ordered afterwards.
 * 'full': this phone owes everything that's left; earlier payers are listed.
 *
 * Returns { slots, mine, open, remaining } where each slot is
 *   { id, name, isMe, bot, placeholder, tint, initials,
 *     amount,      // rupees (incl. GST) this person still owes now
 *     paidSoFar,   // their payments so far ({ amount, status, methods, payments }) or null
 *     covered,     // = paidSoFar when they owe nothing more, else null
 *     target, detail, own }
 * `open` = the slots that share bill.remaining.
 */
export function planSplit({ bill, guests, mode, people, sessionId }) {
  const cover = coverageByGuest(bill.payments)
  let slots
  let open

  if (mode === 'full') {
    const me = guests.find((g) => g.isMe)
    const payers = guests.filter((g) => !g.isMe && cover[g.id])
    slots = [
      ...(me ? [{ ...me, own: [], target: bill.remaining, amount: bill.remaining, detail: 'Everything the table still owes' }] : []),
      ...payers.map((g) => ({ ...g, own: [], target: 0, amount: 0, detail: '' })),
    ]
    open = slots.filter((s) => s.isMe)
  } else {
    let weights
    if (mode === 'equal') {
      const n = Math.max(1, people)
      const base = guests.slice(0, n)
      for (let k = base.length; k < n; k++) base.push(placeholder(sessionId, k))
      slots = base.map((g) => ({ ...g, own: [], detail: `1 of ${n} equal shares` }))
      weights = slots.map(() => 1)
    } else {
      const ids = new Set(guests.map((g) => g.id))
      const sharedSub = sumLines(bill.lines.filter((l) => !ids.has(l.guestId)))
      const m = Math.max(1, guests.length)
      slots = guests.map((g) => {
        const own = bill.lines.filter((l) => l.guestId === g.id)
        return { ...g, own, detail: describeOwn(own, sharedSub, m, g.isMe) }
      })
      weights = slots.map((s) => sumLines(s.own) + sharedSub / m)
      if (weights.reduce((a, b) => a + b, 0) <= 0) weights = slots.map(() => 1)
    }
    const targets = allocate(bill.total, weights)
    let outstanding = slots.map((s, i) => Math.max(0, targets[i] - (cover[s.id]?.amount ?? 0)))
    if (outstanding.reduce((a, b) => a + b, 0) <= 0) outstanding = weights
    const amounts = allocate(bill.remaining, outstanding)
    slots.forEach((s, i) => {
      s.target = targets[i]
      s.amount = amounts[i]
    })
    open = slots
  }

  slots.forEach((s) => {
    s.paidSoFar = cover[s.id] ?? null
    s.covered = s.paidSoFar && s.amount === 0 ? s.paidSoFar : null
    if (s.paidSoFar && s.amount > 0 && mode !== 'full') {
      s.detail = `Paid ${formatINR(s.paidSoFar.amount)} of ${formatINR(s.target)} so far`
    }
  })

  return { slots, mine: slots.find((s) => s.isMe) ?? null, open, remaining: bill.remaining }
}

/**
 * Table-wide progress for the status card.
 * guests paid = people (phones, companions, extra heads) whose payments are all
 * confirmed and who owe nothing more under `plan` (e.g. after the table orders more).
 */
export function tableProgress(bill, guests, plan) {
  const cover = coverageByGuest(bill.payments)
  const ids = new Set(guests.map((g) => g.id))
  Object.keys(cover).forEach((id) => ids.add(id))
  const owes = new Set((plan?.slots ?? []).filter((s) => s.amount > 0).map((s) => s.id))
  const people = ids.size
  const paidPeople = [...ids].filter((id) => cover[id]?.status === 'paid' && !owes.has(id)).length
  const waitingPeople = [...ids].filter((id) => cover[id]?.status === 'pending' && !owes.has(id)).length
  const pct = (n) => (bill.total > 0 ? Math.min(100, (n / bill.total) * 100) : 0)
  return {
    people,
    paidPeople,
    waitingPeople,
    paidPct: pct(bill.paid),
    pendingPct: Math.min(100 - pct(bill.paid), pct(bill.pending)),
  }
}

/**
 * Who a payment was for. Payments made for someone else are recorded as
 * "Asha for Priya", so extra heads ("Guest 5") are found even without a phone.
 */
export function payeeName(p, guestsById) {
  const g = guestsById[p.guestId]
  if (g) return g.name
  const i = p.guestName?.lastIndexOf(' for ') ?? -1
  return i >= 0 ? p.guestName.slice(i + 5) : (p.guestName ?? 'a guest')
}

/** Fictional bank-transfer reference for the table's first order, e.g. 'EMB-1044'. */
export const transferReference = (bill) => `EMB-${(bill.orders[0]?.id ?? '#0000').replace('#', '')}`

/** '8 Dec 2026' */
export const fmtDate = (ts) => new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

/** Basic shape check for an email address. */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
