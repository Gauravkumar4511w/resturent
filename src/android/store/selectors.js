// Pure read helpers and constants over the Android store state. Safe to call during render.
// No React, no DOM — also usable from node tests.

import { ALLERGENS as BASE_ALLERGENS, SPICE_LEVELS as BASE_SPICE } from '../../data/menu.js'
import { STATIONS } from './seed.js'

export { STATIONS }

export const formatINR = (n) => '₹' + Math.round(n || 0).toLocaleString('en-IN')

export const ALLERGENS = BASE_ALLERGENS // { dairy: 'Dairy', nuts: 'Nuts', gluten, egg, fish, soy }
export const SPICE_LEVELS = BASE_SPICE // ['Mild', 'Medium', 'Hot', 'Extra hot']
export const PORTIONS = [
  { id: 'Half', label: 'Half', mult: 0.6 },
  { id: 'Full', label: 'Full', mult: 1 },
]
export const portionPrice = (dish, portion = 'Full') => Math.round(dish.price * (portion === 'Half' ? 0.6 : 1))

/** Pay at the table. On Android, UPI replaces Apple Pay. Cash & bank transfer wait for staff. */
export const PAYMENT_METHODS = [
  { id: 'upi', label: 'UPI', note: 'Any UPI app', instant: true },
  { id: 'google', label: 'Google Pay', note: 'Tap to pay', instant: true },
  { id: 'card', label: 'Card', note: 'Credit or debit', instant: true },
  { id: 'cash', label: 'Cash', note: 'Staff will collect', instant: false },
  { id: 'bank', label: 'Bank transfer', note: 'Staff will confirm', instant: false },
]
export const METHOD_LABEL = Object.fromEntries(PAYMENT_METHODS.map((m) => [m.id, m.label]))
export const TIP_PRESETS = [0, 5, 10, 15, 20]

/** Loyalty: 1 point per ₹10 paid. Rewards add a free item to the cart. */
export const LOYALTY = {
  pointsPer: 10, // rupees per point
  welcome: 50,
  rewards: [
    { id: 'rw-chai', points: 500, label: 'Free Masala Chai', emoji: '🍵', dishId: 'masala-chai' },
    { id: 'rw-dessert', points: 1000, label: 'Free Gulab Jamun', emoji: '🍡', dishId: 'gulab-jamun' },
    { id: 'rw-main', points: 2000, label: 'Free Butter Chicken', emoji: '🍛', dishId: 'butter-chicken' },
  ],
}

export const REQUEST_TYPES = {
  waiter: { label: 'Waiter', ask: 'Call a waiter', emoji: '🙋' },
  water: { label: 'Water', ask: 'Water', emoji: '💧' },
  napkins: { label: 'Napkins', ask: 'Napkins', emoji: '🧻' },
  bill: { label: 'The bill', ask: 'Bring the bill', emoji: '🧾' },
  cutlery: { label: 'Cutlery', ask: 'Extra cutlery', emoji: '🍴' },
}

/* ------------------------------------------------------------------ tables */

/** 'T5' → 'Table 5' */
export const tableLabel = (id) => (id ? `Table ${String(id).replace(/^T/i, '')}` : 'No table')

/** What a table's QR code encodes. The app accepts this URL, 'T5', '5' or 'table 5'. */
export const tableQrUrl = (slug, tableId) => `https://embertable.app/t/${slug}/${tableId}`

/** Read a table id out of a scanned QR / typed code. Returns 'T5' or null (validated against s.tables if given). */
export function parseTableCode(text, s) {
  if (!text) return null
  const raw = String(text).trim()
  const m = raw.match(/[?&]table=(T?\d+)/i) || raw.match(/\/(T\d+)\/?$/i) || raw.match(/^(?:table\s*)?(T?\d+)$/i)
  if (!m) return null
  const id = 'T' + m[1].replace(/^T/i, '')
  if (s && !s.tables[id]) return null
  return id
}

/* -------------------------------------------------------------------- time */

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

/** '2 min ago', 'just now' */
export function ago(ts, now = Date.now()) {
  const sec = Math.max(0, Math.round((now - ts) / 1000))
  if (sec < 45) return 'just now'
  const min = Math.round(sec / 60)
  if (min < 60) return `${min} min ago`
  const h = Math.round(min / 60)
  if (h < 36) return `${h} h ago`
  const d = Math.round(h / 24)
  return `${d} day${d === 1 ? '' : 's'} ago`
}

export function startOfDay(now) {
  const d = new Date(now)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

/* -------------------------------------------------------------------- menu */

/** Menu items as an array in category order (archived dishes never show). */
export function menuItems(s, { includeUnavailable = true } = {}) {
  const order = s.menu.categories
  return Object.values(s.menu.items)
    .filter((d) => !d.archived && (includeUnavailable || d.available))
    .sort((a, b) => (order.indexOf(a.category) - order.indexOf(b.category)) || a.createdAt - b.createdAt || a.name.localeCompare(b.name))
}

export const dishById = (s, id) => s.menu.items[id] ?? null
export const comboById = (s, id) => s.menu.combos.find((c) => c.id === id) ?? null

/** Case-insensitive search over name, description and category. */
export function searchMenu(s, query, { category = null } = {}) {
  const q = query.trim().toLowerCase()
  return menuItems(s).filter((d) => (!category || d.category === category) && (!q || `${d.name} ${d.desc} ${d.category}`.toLowerCase().includes(q)))
}

/** Normalised name for duplicate detection ('Paneer Tikka ' == 'paneer-tikka'). */
export const dishKey = (name) =>
  String(name || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ') // any script: 'पनीर टिक्का' stays distinct
    .trim()

/** Existing (non-archived) dish with the same name, if any. */
export function findDishByName(s, name) {
  const k = dishKey(name)
  return Object.values(s.menu.items).find((d) => !d.archived && dishKey(d.name) === k) ?? null
}

/* ------------------------------------------------------------------ orders */

/** 'ordered' | 'cooking' | 'ready' | 'served' — what the diner's stage bar shows. */
export function orderStage(order) {
  if (order.servedAt) return 'served'
  if (!order.dispatchedAt) return 'ordered'
  if (order.items.every((i) => i.status === 'ready')) return 'ready'
  if (order.items.some((i) => i.status !== 'queued')) return 'cooking'
  return 'ordered'
}

/** When the kitchen expects the order ready (real ms). The quote runs from dispatch. */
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

/** Orders of a table session, oldest first. */
export const sessionOrders = (s, sessionId) =>
  Object.values(s.orders)
    .filter((o) => o.sessionId === sessionId)
    .sort((a, b) => a.placedAt - b.placedAt)

/** The order the diner is waiting on most (first unserved), for countdown strips. */
export function nextOrder(s, sessionId) {
  return sessionOrders(s, sessionId).find((o) => !o.servedAt) ?? null
}

/* ------------------------------------------------------------------- bills */

/**
 * Everything the table owes. Amounts in rupees.
 *   lines: every order item with orderId; subtotal; tax (GST); total = subtotal + tax
 *   paid / pending: bill rupees covered by confirmed / pending payments (tips excluded)
 *   remaining = total − paid − pending
 */
export function sessionBill(s, sessionId) {
  const orders = sessionOrders(s, sessionId)
  const lines = orders.flatMap((o) => o.items.map((i) => ({ ...i, orderId: o.id })))
  const subtotal = lines.reduce((sum, i) => sum + i.unit * i.qty, 0)
  const tax = Math.round(subtotal * (s.restaurant.taxRate ?? 0.05))
  const total = subtotal + tax
  const payments = Object.values(s.payments)
    .filter((p) => p.sessionId === sessionId)
    .sort((a, b) => a.at - b.at)
  const paid = payments.filter((p) => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0)
  const pending = payments.filter((p) => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0)
  const tips = payments.reduce((sum, p) => sum + p.tip, 0)
  return { orders, lines, subtotal, tax, total, paid, pending, tips, remaining: Math.max(0, total - paid - pending), payments }
}

/* ------------------------------------------------------------------ tables */

/**
 * Live view of one table for maps and dashboards.
 * status: 'free' | 'seated' | 'ordered' | 'cooking' | 'ready' | 'eating' | 'paying' | 'paid'
 * help: open/acknowledged requests at the table.
 */
export function tableView(s, tableId) {
  const t = s.tables[tableId]
  const session = t.sessionId ? s.sessions[t.sessionId] : null
  if (!session) return { id: tableId, seats: t.seats, session: null, status: 'free', help: [], orders: [], bill: null }
  const bill = sessionBill(s, session.id)
  const help = Object.values(s.requests)
    .filter((q) => q.sessionId === session.id && q.status !== 'done')
    .sort((a, b) => a.at - b.at)
  const live = bill.orders.filter((o) => !o.servedAt)
  const stages = bill.orders.map(orderStage)
  let status = 'seated'
  if (session.status === 'paid') status = 'paid'
  else if (live.some((o) => !o.dispatchedAt)) status = 'ordered' // waiting for staff to send it
  else if (live.some((o) => orderStage(o) === 'ordered' || orderStage(o) === 'cooking')) status = 'cooking' // in the kitchen
  else if (stages.includes('ready')) status = 'ready'
  else if (bill.pending > 0 || bill.payments.length) status = 'paying'
  else if (stages.length) status = 'eating'
  return { id: tableId, seats: t.seats, session, status, help, orders: bill.orders, bill }
}

export const allTables = (s) => Object.keys(s.tables).map((id) => tableView(s, id))

export const TABLE_STATUS = {
  free: { label: 'Free', tint: 'neutral' },
  seated: { label: 'Seated', tint: 'ocean' },
  ordered: { label: 'New order', tint: 'tomato' },
  cooking: { label: 'Cooking', tint: 'saffron' },
  ready: { label: 'Food ready', tint: 'basil' },
  eating: { label: 'Eating', tint: 'plum' },
  paying: { label: 'Paying', tint: 'saffron' },
  paid: { label: 'Paid', tint: 'basil' },
}

/* ----------------------------------------------------------------- kitchen */

/** Tickets for one station (or all when station is null): dispatched, unserved orders. */
export function stationTickets(s, station = null) {
  return Object.values(s.orders)
    .filter((o) => o.dispatchedAt && !o.servedAt && s.sessions[o.sessionId]?.status !== 'closed')
    .map((o) => {
      const items = station ? o.items.filter((i) => i.station === station) : o.items
      return { order: o, items, done: items.length > 0 && items.every((i) => i.status === 'ready') }
    })
    .filter((t) => t.items.length)
    .sort((a, b) => a.order.dispatchedAt - b.order.dispatchedAt)
}

/** Orders placed but not yet sent to the kitchen. */
export const newOrders = (s) =>
  Object.values(s.orders)
    .filter((o) => !o.dispatchedAt && !o.servedAt && s.sessions[o.sessionId]?.status !== 'closed')
    .sort((a, b) => a.placedAt - b.placedAt)

/** Orders fully cooked and waiting to be carried out. */
export const readyOrders = (s) =>
  Object.values(s.orders)
    .filter((o) => o.dispatchedAt && !o.servedAt && o.items.every((i) => i.status === 'ready') && s.sessions[o.sessionId]?.status !== 'closed')
    .sort((a, b) => a.placedAt - b.placedAt)

export const openRequests = (s) =>
  Object.values(s.requests)
    .filter((q) => q.status !== 'done')
    .sort((a, b) => a.at - b.at)

export const pendingPayments = (s) =>
  Object.values(s.payments)
    .filter((p) => p.status === 'pending')
    .sort((a, b) => a.at - b.at)

/* ------------------------------------------------------------------- owner */

/** Today's numbers for the owner dashboard and analytics. */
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
    // Live orders run at demo speed; seeded history is already in restaurant time.
    .map((o) => (Math.max(...o.items.map((i) => i.readyAt)) - o.dispatchedAt) * (o.dispatchedAt >= s.createdAt ? s.settings.speed || 1 : 1))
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
      dishCounts[i.dishId] ??= { name: i.name, emoji: i.emoji, qty: 0, revenue: 0 }
      dishCounts[i.dishId].qty += i.qty
      dishCounts[i.dishId].revenue += i.qty * i.unit
    }
  }
  const gamesPlayed = s.games.history.filter((h) => h.at >= day).length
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
    openRequests: openRequests(s).length,
    pendingPayments: pendingPayments(s).length,
    byMethod,
    byHour,
    gamesPlayed,
    topDishes: Object.entries(dishCounts)
      .map(([id, d]) => ({ id, ...d }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5),
  }
}

/** Game leaderboard: tables ranked by points tonight (open sessions only). */
export function tableLeaderboard(s) {
  return Object.values(s.tables)
    .filter((t) => t.sessionId && s.sessions[t.sessionId]?.status !== 'closed')
    .map((t) => ({ table: t.id, points: s.games.tables[t.id] ?? 0, guests: s.sessions[t.sessionId].guests }))
    .sort((a, b) => b.points - a.points || a.table.localeCompare(b.table, undefined, { numeric: true }))
}

/** Players at one table session, ranked by game points. */
export function tablePlayers(s, sessionId) {
  const sess = s.sessions[sessionId]
  if (!sess) return []
  return sess.guests
    .map((g) => ({ ...g, points: s.games.players[g.id]?.sessionId === sessionId ? s.games.players[g.id].points : 0 }))
    .sort((a, b) => b.points - a.points)
}
