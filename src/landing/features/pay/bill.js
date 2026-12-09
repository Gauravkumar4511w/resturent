// Bill maths and copy for the split / tip / pay demo (logic carried over from v2).
// All money is whole rupees: total = subtotal + GST + tip, and every split is allocated
// (largest remainder) so the shares add back up to the exact total.

import { PAYMENT_METHODS } from '../../../data/menu.js'
import { GUESTS, ORDER_ID, ORDER_ITEMS, ORDER_SUBTOTAL, TAX_RATE } from '../../../data/table.js'

export const SPLIT_MODES = [
  { value: 'full', label: 'Pay full' },
  { value: 'equal', label: 'Split equally' },
  { value: 'items', label: 'By item' },
]

export const PEOPLE_OPTIONS = [2, 3, 4].map((n) => ({ value: n, label: `${n} people` }))

/** Fictional bank-transfer reference for order #1040. */
export const REFERENCE = `EMB-${ORDER_ID.replace('#', '')}`

/** Obviously fictional transfer details (demo only). */
export const TRANSFER_DETAILS = [
  { label: 'Payee', value: 'Spice Route Kitchen' },
  { label: 'Bank', value: 'Demo Bank (not real)' },
  { label: 'Account no.', value: '0000 0000 1040' },
  { label: 'IFSC', value: 'DEMO0001040' },
]

export const METHOD_LABEL = Object.fromEntries(PAYMENT_METHODS.map((m) => [m.id, m.label]))

/**
 * Per-method copy.
 * sub:     one line on the method's card
 * cta:     pay-button text for an amount
 * working: shown while processing
 * title:   headline once paid
 * follow:  what happens next
 */
export const METHOD_INFO = {
  cash: {
    sub: 'Ravi collects it at your table',
    cta: (a) => `Pay ${a} in cash`,
    working: 'Letting Ravi know…',
    title: 'Cash it is',
    follow: 'Ravi is bringing your change.',
    detail: 'He’s on his way to Table 5 now. Leave the cash on the table.',
  },
  bank: {
    sub: 'Account details and a reference',
    cta: (a) => `Pay ${a} by transfer`,
    working: 'Checking for your transfer…',
    title: 'Transfer received',
    follow: `Matched by reference ${REFERENCE}.`,
    detail: 'The restaurant sees it straight away. Nothing else to do.',
  },
  card: {
    sub: 'Visa, Mastercard, RuPay',
    cta: (a) => `Pay ${a} by card`,
    working: 'Paying by card…',
    title: 'Card payment approved',
    follow: 'Paid from your phone.',
    detail: 'No card machine, nothing to sign.',
  },
  apple: {
    sub: 'Confirm on your phone',
    cta: (a) => `Pay ${a} with Apple Pay`,
    working: 'Waiting for Apple Pay…',
    title: 'Paid with Apple Pay',
    follow: 'Confirmed on your phone.',
    detail: 'No card machine, nothing to sign.',
  },
  google: {
    sub: 'Confirm on your phone',
    cta: (a) => `Pay ${a} with Google Pay`,
    working: 'Waiting for Google Pay…',
    title: 'Paid with Google Pay',
    follow: 'Confirmed on your phone.',
    detail: 'No card machine, nothing to sign.',
  },
}

/** How the other guests pay when you simulate them. */
export const SIM_METHOD = { priya: 'google', arjun: 'cash', sam: 'card' }

/** How long the demo "processes" a payment (ms). Skipped with reduced motion. */
export const PROCESSING_MS = 1400

/** Split `total` across `weights` in whole rupees (largest remainder), so the parts sum to `total`. */
export function allocate(total, weights) {
  const sum = weights.reduce((s, w) => s + w, 0)
  if (sum <= 0) return weights.map(() => 0)
  const raw = weights.map((w) => (total * w) / sum)
  const out = raw.map((v) => Math.floor(v))
  let left = total - out.reduce((s, v) => s + v, 0)
  const order = raw.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1])
  for (let k = 0; left > 0; k += 1, left -= 1) out[order[k % order.length][1]] += 1
  return out
}

const SHARED_TOTAL = ORDER_ITEMS.filter((i) => i.guest === 'shared').reduce((s, i) => s + i.total, 0)
const FRACTION = { 2: '½', 3: '⅓', 4: '¼' }
const ownItems = (guestId) => ORDER_ITEMS.filter((i) => i.guest === guestId)

/** GST in whole rupees for a subtotal. */
export const gstFor = (subtotal) => Math.round(subtotal * TAX_RATE)
/** Tip in whole rupees: a percentage of the subtotal (before GST). */
export const tipFor = (subtotal, pct) => Math.round((subtotal * pct) / 100)

/**
 * The whole bill for a split mode.
 * Returns { subtotal, tax, tip, total, shares: [{ guest, amount, detail }] } — "You" is always first.
 */
export function computeBill({ mode, people, tipPct }) {
  const subtotal = ORDER_SUBTOTAL
  const tax = gstFor(subtotal)
  const tip = tipFor(subtotal, tipPct)
  const total = subtotal + tax + tip

  let guests
  let weights
  let details
  if (mode === 'full') {
    guests = [GUESTS[0]]
    weights = [1]
    details = ['The whole table']
  } else if (mode === 'equal') {
    guests = GUESTS.slice(0, people)
    weights = guests.map(() => 1)
    details = guests.map(() => `1 of ${people} equal shares`)
  } else {
    guests = GUESTS
    const sharedPart = SHARED_TOTAL / GUESTS.length
    weights = guests.map((g) => ownItems(g.id).reduce((s, i) => s + i.total, 0) + sharedPart)
    details = guests.map((g) => {
      const names = ownItems(g.id).map((i) => i.name)
      return `${names.join(', ') || 'Nothing of their own'} + ${FRACTION[GUESTS.length] ?? 'a share'} of shared`
    })
  }
  const amounts = allocate(total, weights)
  return {
    subtotal,
    tax,
    tip,
    total,
    shares: guests.map((guest, i) => ({ guest, amount: amounts[i], detail: details[i] })),
  }
}

/** Tiny uppercase label used for sub-headings inside the phone screen. */
export const MINI_LABEL = 'font-gmono text-[10px] font-bold tracking-[0.14em] text-ink-500 uppercase'

/** Focus ring for a <label> wrapping a visually hidden radio. */
export const FOCUS_WITHIN =
  'has-[:focus-visible]:outline-[2.5px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-tomato-500'
