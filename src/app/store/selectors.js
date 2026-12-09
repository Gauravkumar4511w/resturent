// Pure read helpers over the store state. Safe to call during render.

import { PAYMENT_METHODS } from '../../data/menu.js'

export const TAX_RATE = 0.05
export const STATIONS = ['Tandoor', 'Curry', 'Drinks']

export const REQUEST_TYPES = {
  waiter: { label: 'Waiter', ask: 'Call a waiter', emoji: '🙋' },
  water: { label: 'Water', ask: 'Water', emoji: '💧' },
  napkins: { label: 'Napkins', ask: 'Napkins', emoji: '🧻' },
  bill: { label: 'The bill', ask: 'The bill', emoji: '🧾' },
  cutlery: { label: 'Cutlery', ask: 'Extra cutlery', emoji: '🍴' },
}

export const METHOD_LABEL = Object.fromEntries(PAYMENT_METHODS.map((m) => [m.id, m.label]))

/* ------------------------------------------------------------------ time */

/** Real milliseconds that one "menu minute" lasts at the current demo speed. */
export const menuMinuteMs = (settings) => 60_000 / (settings?.speed || 1)

/** '9:41 pm' */
export function fmtTime(ts) {
  return new Date(ts).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase()
}

/** 'mm:ss' from milliseconds (floors, never negative). */
export function mmss(ms) {
  const t = Math.max(0, Math.floor(ms / 1000))
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
}

export function startOfDay(now) {
  const d = new Date(now)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

/* ---------------------------------------------------------------- orders */

/** 'ordered' | 'cooking' | 'ready' | 'served' — what the guest's stage bar shows. */
export function orderStage(order) {
  if (order.servedAt) return 'served'
  if (!order.dispatchedAt) return 'ordered'
  if (order.items.every((i) => i.status === 'ready')) return 'ready'
  if (order.items.some((i) => i.status !== 'queued')) return 'cooking'
  return 'ordered'
}

/**
 * When the kitchen expects the order to be ready (real ms timestamp). The quote runs from when
 * staff send the order to the kitchen; until then it holds at the full quote from `now`, so a
 * slow hand-off never shows "any minute now" for food the kitchen hasn't seen yet.
 */
export const orderEtaAt = (order, settings, now) => (order.dispatchedAt ?? now) + order.etaMin * menuMinuteMs(settings)

/** Remaining time in restaurant minutes, as ms for mmss() — scaled by demo speed. */
export function orderRemainingMs(order, settings, now) {
  const stage = orderStage(order)
  if (stage === 'ready' || stage === 'served') return 0
  return Math.max(0, orderEtaAt(order, settings, now) - now) * (settings?.speed || 1)
}

/** Elapsed restaurant time since a timestamp, as ms (scaled by demo speed). */
export const elapsedMs = (since, settings, now) => Math.max(0, now - since) * (settings?.speed || 1)

export const itemCount = (items) => items.reduce((n, i) => n + i.qty, 0)

/* ---------------------------------------------------------------- bills */

/**
 * Everything the table owes. Amounts in rupees.
 *   lines: every order item with orderId
 *   subtotal, tax (5% GST), total = subtotal + tax
 *   paid / pending: bill rupees covered by confirmed / pending payments (tips excluded)
 *   remaining = total − paid − pending
 */
export function sessionBill(s, sessionId) {
  const orders = Object.values(s.orders)
    .filter((o) => o.sessionId === sessionId)
    .sort((a, b) => a.placedAt - b.placedAt)
  const lines = orders.flatMap((o) => o.items.map((i) => ({ ...i, orderId: o.id })))
  const subtotal = lines.reduce((sum, i) => sum + i.unit * i.qty, 0)
  const tax = Math.round(subtotal * TAX_RATE)
  const total = subtotal + tax
  const payments = Object.values(s.payments)
    .filter((p) => p.sessionId === sessionId)
    .sort((a, b) => a.at - b.at)
  const paid = payments.filter((p) => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0)
  const pending = payments.filter((p) => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0)
  const tips = payments.reduce((sum, p) => sum + p.tip, 0)
  return { orders, lines, subtotal, tax, total, paid, pending, tips, remaining: Math.max(0, total - paid - pending), payments }
}

/* ---------------------------------------------------------------- tables */

/**
 * Live view of one table for maps and dashboards.
 * status: 'free' | 'seated' | 'ordered' | 'cooking' | 'ready' | 'eating' | 'paying' | 'paid'
 * help: open/acknowledged requests at the table (drive the HELP alert).
 */
export function tableView(s, tableId) {
  const t = s.tables[tableId]
  const session = t.sessionId ? s.sessions[t.sessionId] : null
  if (!session) return { id: tableId, seats: t.seats, session: null, status: 'free', help: [], orders: [], bill: null }
  const bill = sessionBill(s, session.id)
  const help = Object.values(s.requests)
    .filter((q) => q.sessionId === session.id && q.status !== 'done')
    .sort((a, b) => a.at - b.at)
  const stages = bill.orders.map(orderStage)
  // Priority: paid > food still in progress > paying > eating > seated.
  let status = 'seated'
  if (session.status === 'paid') status = 'paid'
  else if (stages.includes('ordered')) status = 'ordered'
  else if (stages.includes('cooking')) status = 'cooking'
  else if (stages.includes('ready')) status = 'ready'
  else if (bill.pending > 0 || bill.payments.length) status = 'paying'
  else if (stages.length) status = 'eating'
  return { id: tableId, seats: t.seats, session, status, help, orders: bill.orders, bill }
}

export const allTables = (s) => Object.keys(s.tables).map((id) => tableView(s, id))

/* --------------------------------------------------------------- kitchen */

/**
 * Tickets for one station: dispatched, unserved orders with items at that station.
 * done = every item of this station is ready (shown briefly so the cook can recall).
 */
export function stationTickets(s, station) {
  return Object.values(s.orders)
    .filter((o) => o.dispatchedAt && !o.servedAt && s.sessions[o.sessionId]?.status !== 'closed')
    .map((o) => {
      const items = o.items.filter((i) => i.station === station)
      return { order: o, items, done: items.length > 0 && items.every((i) => i.status === 'ready') }
    })
    .filter((t) => t.items.length)
    .sort((a, b) => a.order.dispatchedAt - b.order.dispatchedAt)
}

/* --------------------------------------------------------------- manager */

/** Today's numbers for the manager view. */
export function todayKpis(s, now) {
  const day = startOfDay(now)
  const orders = Object.values(s.orders).filter((o) => o.placedAt >= day)
  const payments = Object.values(s.payments).filter((p) => p.status === 'paid' && p.at >= day)
  const revenue = payments.reduce((sum, p) => sum + p.amount, 0)
  const tips = payments.reduce((sum, p) => sum + p.tip, 0)
  const tables = allTables(s)
  const occupied = tables.filter((t) => t.status !== 'free').length
  const seatsUsed = tables.reduce((n, t) => n + (t.session ? t.session.guests.length : 0), 0)
  const seats = tables.reduce((n, t) => n + t.seats, 0)
  const open = orders.filter((o) => !o.servedAt && s.sessions[o.sessionId]?.status !== 'closed').length
  const prepTimes = orders
    .filter((o) => o.dispatchedAt && o.items.every((i) => i.readyAt))
    .map((o) => Math.max(...o.items.map((i) => i.readyAt)) - o.dispatchedAt)
  const avgPrepMs = prepTimes.length ? prepTimes.reduce((a, b) => a + b, 0) / prepTimes.length : 0
  const ratings = s.ratings.filter((r) => r.at >= day)
  const avgRating = ratings.length ? ratings.reduce((a, r) => a + r.stars, 0) / ratings.length : 0
  const sessionsPaid = new Set(payments.map((p) => p.sessionId)).size
  const byMethod = Object.fromEntries(PAYMENT_METHODS.map((m) => [m.id, 0]))
  payments.forEach((p) => (byMethod[p.method] = (byMethod[p.method] ?? 0) + p.amount))
  const byHour = {}
  payments.forEach((p) => {
    const h = new Date(p.at).getHours()
    byHour[h] = (byHour[h] ?? 0) + p.amount
  })
  const dishCounts = {}
  for (const o of orders) {
    for (const i of o.items) {
      dishCounts[i.dishId] ??= { name: i.name, emoji: i.emoji, qty: 0 }
      dishCounts[i.dishId].qty += i.qty
    }
  }
  return {
    revenue,
    tips,
    ordersToday: orders.length,
    openOrders: open,
    occupied,
    tableCount: tables.length,
    seatsUsed,
    seats,
    avgPrepMs,
    avgRating,
    ratingCount: ratings.length,
    avgTicket: sessionsPaid ? revenue / sessionsPaid : 0,
    openRequests: Object.values(s.requests).filter((q) => q.status !== 'done').length,
    byMethod,
    byHour,
    topDishes: Object.entries(dishCounts)
      .map(([id, d]) => ({ id, ...d }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5),
  }
}
