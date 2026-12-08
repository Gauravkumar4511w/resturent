// Pure helpers and constants for the staff console (no components here).
// Everything is derived from the shared store state on each render.

import { formatINR } from '../../data/menu.js'
import { STAFF } from '../store/seed.js'
import { allTables, fmtTime, orderRemainingMs, orderStage, REQUEST_TYPES, STATIONS } from '../store/selectors.js'
import { TABLE_STATUS } from '../ui/status.js'

export { STAFF }

/** 'T7' → 'Table 7' */
export const tableName = (id) => `Table ${String(id).replace(/^T/, '')}`

/* ------------------------------------------------------------------ time */

/**
 * Real elapsed time since `ts`. Everything staff wait on (orders to dispatch,
 * guest requests, food at the pass, payments to confirm) is measured in real
 * time, so it matches the manager view and the guest's phone. Only cooking
 * progress uses the demo speed (selectors.orderRemainingMs).
 */
export const realMs = (ts, now) => Math.max(0, now - ts)

/** Duration for waits: '0:42', '12:05', '1h 05m'. */
export function fmtWait(ms) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const m = Math.floor(total / 60)
  if (m >= 60) return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`
  return `${m}:${String(total % 60).padStart(2, '0')}`
}

/** 'ok' | 'warn' | 'late' for a real-time wait of `ms`. */
export function ageOf(ms, warnMin, lateMin) {
  const min = ms / 60_000
  if (min >= lateMin) return 'late'
  if (min >= warnMin) return 'warn'
  return 'ok'
}

export const AGE_TEXT = {
  ok: 'text-ink-500',
  warn: 'text-saffron-700',
  late: 'text-tomato-700',
}

/** Thresholds (real minutes) at which a wait turns amber / red. */
export const AGE_LIMITS = {
  dispatch: [1, 3],
  request: [1, 2],
  serve: [1, 3],
  payment: [1, 3],
}

/** Arrived within the last 30 real seconds — gets the "Just in" highlight. */
export const isFresh = (ts, now) => now - ts < 30_000

/* ---------------------------------------------------------------- orders */

/** When every item of an order was ready (latest item). */
export const orderReadyAt = (o) => Math.max(0, ...o.items.map((i) => i.readyAt || 0))

export const itemsSummary = (items) => items.map((i) => (i.qty > 1 ? `${i.qty}× ${i.name}` : i.name)).join(', ')

const TAG_TONE = {
  portion: 'bg-ocean-50 text-ocean-700 ring-ocean-200',
  spice: 'bg-tomato-50 text-tomato-700 ring-tomato-200',
  combo: 'bg-plum-50 text-plum-700 ring-plum-200',
  reward: 'bg-basil-50 text-basil-700 ring-basil-200',
}

/** Option chips for one order line: portion, spice, combo, reward. */
export function itemTags(it) {
  const tags = []
  if (it.portion === 'Half') tags.push({ key: 'portion', label: 'Half portion', cls: TAG_TONE.portion })
  if (it.spice) tags.push({ key: 'spice', label: `${it.spice} spice`, cls: TAG_TONE.spice })
  if (it.combo) tags.push({ key: 'combo', label: `Combo: ${it.combo}`, cls: TAG_TONE.combo })
  if (it.reward) tags.push({ key: 'reward', label: `Reward: ${it.reward}`, cls: TAG_TONE.reward })
  return tags
}

/** Display name of the guest at a table session, or null. */
export function guestName(s, sessionId, guestId) {
  if (!guestId) return null
  return s.sessions[sessionId]?.guests.find((g) => g.id === guestId)?.name ?? null
}

/** Kitchen progress of a dispatched order, overall and per station. */
export function kitchenProgress(o) {
  const done = o.items.filter((i) => i.status === 'ready').length
  const started = o.items.some((i) => i.status !== 'queued')
  const stations = STATIONS.map((station) => {
    const its = o.items.filter((i) => i.station === station)
    return its.length ? { station, done: its.filter((i) => i.status === 'ready').length, total: its.length } : null
  }).filter(Boolean)
  return { done, total: o.items.length, started, stations }
}

/* ---------------------------------------------------------------- payments */

export const CONFIRM_LABEL = { cash: 'Confirm cash received', bank: 'Confirm transfer' }

const PAY_LABEL = { cash: 'Cash', bank: 'Bank transfer', card: 'Card', apple: 'Apple Pay', google: 'Google Pay' }
/** 'Bank transfer' — sentence-case payment method for staff copy. */
export const payLabel = (method) => PAY_LABEL[method] ?? method

/* ---------------------------------------------------------------- requests */

// Staff-facing wording (the guest app says "The bill"; the floor just says "Bill").
const STAFF_REQUEST_LABEL = { bill: 'Bill' }

export const requestType = (type) => {
  const t = REQUEST_TYPES[type] ?? { label: type, ask: type, emoji: '🔔' }
  return STAFF_REQUEST_LABEL[type] ? { ...t, label: STAFF_REQUEST_LABEL[type] } : t
}

const REQUEST_PHRASE = {
  waiter: 'is calling a waiter',
  water: 'asked for water',
  napkins: 'asked for napkins',
  bill: 'asked for the bill',
  cutlery: 'asked for cutlery',
}
export const requestPhrase = (type) => REQUEST_PHRASE[type] ?? `asked for ${requestType(type).label.toLowerCase()}`

/* ---------------------------------------------------------------- buttons */

const BASIL_BTN =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-basil-600 font-bold text-white shadow-[0_10px_24px_-12px_var(--color-basil-600)] transition hover:bg-basil-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50'

/** Button looks (combine one look with one size; sizes never conflict with each other). */
export const BTN = {
  primary: 'btn-primary',
  ink: 'btn-ink',
  secondary: 'btn-secondary',
  basil: BASIL_BTN,
  md: 'px-4 py-2.5 text-sm',
  sm: 'px-3.5 py-2 text-xs',
  xs: 'px-3 py-1.5 text-xs',
}

/* ---------------------------------------------------------------- tables */

/** Table top width by seat count (full class strings for Tailwind). */
export const TABLE_TOP = { 2: 'w-9', 4: 'w-14', 6: 'w-20', 8: 'w-24' }

/**
 * The short live line under each table on the map. Waits staff act on tick in
 * real time; cooking shows the kitchen's estimate (demo-speed restaurant time,
 * like the kitchen display); calm states show the clock time.
 * Returns { text, tone } or null for a free table.
 */
export function tableClock(t, settings, now) {
  const sess = t.session
  if (!sess) return null
  const open = t.orders.filter((o) => !o.servedAt)
  const since = (ts, label, limits) => {
    const ms = realMs(ts, now)
    return { text: `${label} ${fmtWait(ms)}`, tone: limits ? ageOf(ms, ...limits) : 'ok' }
  }
  switch (t.status) {
    case 'ordered': {
      const waiting = open.filter((o) => !o.dispatchedAt)
      if (waiting.length) return since(Math.min(...waiting.map((o) => o.placedAt)), 'Waiting', AGE_LIMITS.dispatch)
      const sent = open.filter((o) => o.dispatchedAt)
      return sent.length ? since(Math.min(...sent.map((o) => o.dispatchedAt)), 'Sent', null) : null
    }
    case 'cooking': {
      const cooking = open.filter((o) => o.dispatchedAt && orderStage(o) === 'cooking')
      if (!cooking.length) return null
      const left = Math.min(...cooking.map((o) => orderRemainingMs(o, settings, now)))
      return { text: left > 0 ? `${Math.ceil(left / 60_000)} min left` : 'Due now', tone: left > 0 ? 'ok' : 'warn' }
    }
    case 'ready': {
      const ready = open.filter((o) => orderStage(o) === 'ready')
      return ready.length ? since(Math.min(...ready.map(orderReadyAt)), 'Ready', AGE_LIMITS.serve) : null
    }
    case 'paying': {
      const pending = t.bill.payments.filter((p) => p.status === 'pending')
      if (pending.length) return since(Math.min(...pending.map((p) => p.at)), 'Paying', AGE_LIMITS.payment)
      return { text: `${formatINR(t.bill.remaining)} owed`, tone: 'ok' }
    }
    case 'paid':
      return { text: `Paid ${fmtTime(sess.paidAt ?? now)}`, tone: 'ok' }
    case 'eating': {
      const served = t.orders.map((o) => o.servedAt).filter(Boolean)
      return { text: served.length ? `Served ${fmtTime(Math.max(...served))}` : `Since ${fmtTime(sess.openedAt)}`, tone: 'ok' }
    }
    default:
      return { text: `Since ${fmtTime(sess.openedAt)}`, tone: 'ok' }
  }
}

/** Accessible name for a table on the map (no ticking numbers, starts with the visible id). */
export function tileLabel(t) {
  const parts = [t.id, `${t.seats} seats`]
  if (t.session) {
    const n = t.session.guests.length
    parts.push(`${n} ${n === 1 ? 'guest' : 'guests'}`)
  }
  parts.push(TABLE_STATUS[t.status]?.label ?? t.status)
  const open = t.help.filter((q) => q.status === 'open')
  const ack = t.help.filter((q) => q.status === 'ack')
  if (open.length) parts.push(`help needed: ${open.map((q) => requestType(q.type).label).join(', ')}`)
  if (ack.length) parts.push(`staff on the way: ${ack.map((q) => requestType(q.type).label).join(', ')}`)
  return `${parts.join(', ')}. Open table details`
}

/* ------------------------------------------------------------------ board */

/**
 * Everything the console shows, derived from the store state:
 * the table map plus one list per action queue, and the header counts.
 */
export function staffBoard(s) {
  const tables = allTables(s)
  const liveSession = (id) => {
    const sess = s.sessions[id]
    return !!sess && sess.status !== 'closed'
  }
  const live = Object.values(s.orders).filter((o) => !o.servedAt && liveSession(o.sessionId))

  const newOrders = live.filter((o) => !o.dispatchedAt).sort((a, b) => b.placedAt - a.placedAt)
  const ready = live.filter((o) => o.dispatchedAt && orderStage(o) === 'ready').sort((a, b) => orderReadyAt(a) - orderReadyAt(b))
  const kitchen = live.filter((o) => o.dispatchedAt && orderStage(o) !== 'ready').sort((a, b) => a.dispatchedAt - b.dispatchedAt)

  const requests = Object.values(s.requests)
    .filter((q) => q.status !== 'done')
    .sort((a, b) => (a.status === b.status ? a.at - b.at : a.status === 'open' ? -1 : 1))

  const payments = Object.values(s.payments)
    .filter((p) => p.status === 'pending')
    .sort((a, b) => a.at - b.at)
  const paidTables = tables.filter((t) => t.session?.status === 'paid')
  const partPaid = tables.filter((t) => t.session?.status === 'open' && t.bill?.payments.length > 0 && t.bill.pending === 0 && t.bill.remaining > 0)

  const payTables = new Set([...payments.map((p) => p.table), ...paidTables.map((t) => t.id)])

  return {
    tables,
    newOrders,
    ready,
    kitchen,
    requests,
    payments,
    paidTables,
    partPaid,
    counts: {
      orders: newOrders.length,
      requests: requests.length,
      unseen: requests.filter((q) => q.status === 'open').length,
      ready: ready.length,
      payTables: payTables.size,
    },
  }
}
