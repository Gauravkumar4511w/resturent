// Receipt + rating demo data. The receipt is the whole Table 5 dinner (order #1040),
// settled the same way as the pay demo's default: split equally 4 ways with a 10% tip.

import { LOYALTY, RESTAURANT, formatINR } from '../../../data/menu.js'
import { ORDER_ID, ORDER_ITEMS, ORDER_SUBTOTAL, TABLE, TAX_RATE } from '../../../data/table.js'
import { METHOD_LABEL, SIM_METHOD, computeBill } from '../pay/bill.js'

const TIP_PCT = 10
const SPLIT = computeBill({ mode: 'equal', people: 4, tipPct: TIP_PCT })
// You pay by card (the pay demo's default); the others pay the way they do there.
const PAID_WITH = { you: 'card', ...SIM_METHOD }

export const RECEIPT = {
  restaurant: RESTAURANT.name,
  fromAddress: 'receipts@spice-route.example',
  subject: `Your receipt from ${RESTAURANT.name}`,
  orderId: ORDER_ID,
  table: TABLE.label,
  date: '8 Dec 2026',
  time: '10:02 pm',
  items: ORDER_ITEMS,
  itemCount: ORDER_ITEMS.reduce((s, i) => s + i.qty, 0),
  subtotal: ORDER_SUBTOTAL,
  taxPct: Math.round(TAX_RATE * 100),
  tax: SPLIT.tax,
  tipPct: TIP_PCT,
  tip: SPLIT.tip,
  total: SPLIT.total,
  paymentSummary: `Split ${SPLIT.shares.length} ways`,
  payments: SPLIT.shares.map((s) => ({
    guest: s.guest.name,
    method: METHOD_LABEL[PAID_WITH[s.guest.id]],
    amount: s.amount,
  })),
}

/** One receipt email in the demo inbox. */
export const receiptEmail = (id, to, time, extra = {}) => ({
  id,
  kind: 'receipt',
  from: RECEIPT.restaurant,
  subject: RECEIPT.subject,
  preview: `Order ${RECEIPT.orderId} · ${formatINR(RECEIPT.total)} · ${RECEIPT.paymentSummary}`,
  to,
  time,
  unread: false,
  ...extra,
})

/** The address the first receipt went to (matches the input's placeholder). */
export const DEFAULT_TO = 'you@example.com'

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** How long the demo email takes to "arrive" (ms). Skipped with reduced motion. */
export const SEND_DELAY = 800

/** Keep at most this many receipt emails in the inbox. */
export const MAX_RECEIPTS = 3

// Tonight's points, as in the loyalty section: 1 point per ₹10 of the order.
const POINTS_TONIGHT = Math.round(ORDER_SUBTOTAL * LOYALTY.pointsPerRupee)
const NEW_BALANCE = LOYALTY.balance + POINTS_TONIGHT
const unlocked = LOYALTY.rewards.filter((r) => r.points > LOYALTY.balance && r.points <= NEW_BALANCE)
const nextReward = LOYALTY.rewards.find((r) => r.points > NEW_BALANCE)

/** Other mail in the demo inbox (newest first), so it looks like a real one. */
export const OTHER_EMAILS = [
  {
    id: 'rewards',
    from: 'Spice Route Rewards',
    subject: `You earned ${POINTS_TONIGHT} points tonight`,
    preview: `New balance: ${NEW_BALANCE} points.`,
    time: RECEIPT.time,
    unread: true,
    body: [
      `Tonight’s dinner at ${RESTAURANT.name} earned you ${POINTS_TONIGHT} points. You had ${LOYALTY.balance}, so your new balance is ${NEW_BALANCE} points.`,
      ...unlocked.map((r) => `Unlocked: ${r.label}. Ask for it on your next visit.`),
      ...(nextReward
        ? [`Next reward: ${nextReward.label} at ${nextReward.points.toLocaleString('en-IN')} points. ${nextReward.points - NEW_BALANCE} to go.`]
        : []),
      `Every ${formatINR(1 / LOYALTY.pointsPerRupee)} you spend earns 1 point.`,
    ],
  },
  {
    id: 'booking',
    from: RESTAURANT.name,
    subject: 'Your table for 4 is booked',
    preview: 'See you tonight at 8:30 pm.',
    time: '6:12 pm',
    unread: false,
    body: [
      `Your table for 4 at ${RESTAURANT.name} is booked for tonight at 8:30 pm.`,
      'Scan the QR code on your table to see the menu and order. There’s nothing to install.',
    ],
  },
]

/** Star labels: index = stars. */
export const RATING_WORDS = ['', 'Poor', 'Not great', 'Okay', 'Good', 'Loved it']
export const RATING_TAGS = ['Great food', 'Fast service', 'Friendly staff']

/** Tiny uppercase label used for sub-headings inside the device screens. */
export const MINI_LABEL = 'font-gmono text-[10px] font-bold tracking-[0.14em] text-ink-500 uppercase'

/** Focus ring for a <label> wrapping a visually hidden radio. */
export const FOCUS_WITHIN =
  'has-[:focus-visible]:outline-[2.5px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-tomato-500'
