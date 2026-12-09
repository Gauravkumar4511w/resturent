// "Needs you now": everything the owner should act on, plus nav badge counts and new-arrival
// detection for toasts. Pure — covered by owner/owner.test.js.

import { newOrders, openRequests, pendingPayments, readyOrders } from '../../store/selectors.js'

const readyAt = (o) => Math.max(0, ...o.items.map((i) => i.readyAt || 0))

/**
 * Actionable items, most urgent first: guest requests (open, then acknowledged), new orders,
 * pending cash / bank payments, orders ready to carry out.
 * Each: { kind: 'request'|'order'|'payment'|'ready', key, id, table, at, data }
 */
export function needsYou(s) {
  const reqs = openRequests(s)
  const out = [
    ...reqs.filter((q) => q.status === 'open').map((q) => ({ kind: 'request', key: `q-${q.id}`, id: q.id, table: q.table, at: q.at, data: q })),
    ...reqs.filter((q) => q.status === 'ack').map((q) => ({ kind: 'request', key: `q-${q.id}`, id: q.id, table: q.table, at: q.at, data: q })),
    ...newOrders(s).map((o) => ({ kind: 'order', key: `o-${o.id}`, id: o.id, table: o.table, at: o.placedAt, data: o })),
    ...pendingPayments(s).map((p) => ({ kind: 'payment', key: `p-${p.id}`, id: p.id, table: p.table, at: p.at, data: p })),
    ...readyOrders(s).map((o) => ({ kind: 'ready', key: `r-${o.id}`, id: o.id, table: o.table, at: readyAt(o) || o.placedAt, data: o })),
  ]
  return out
}

/** Bottom-nav badges: Home = everything that needs you, Orders = new orders, Tables = requests + payments. */
export function alertCounts(s) {
  const orders = newOrders(s).length
  const requests = openRequests(s).length
  const payments = pendingPayments(s).length
  const ready = readyOrders(s).length
  return { home: orders + requests + payments + ready, orders, requests, payments, ready, tables: requests + payments }
}

/* ------------------------------------------------------------ new arrivals */

const orderKey = (o) => `o:${o.id}@${o.placedAt}`
const reqKey = (q) => `q:${q.id}@${q.at}`

/** Every order and request the owner has "seen" (keys survive id reuse after a reset). */
export function arrivalKeys(s) {
  return new Set([...Object.values(s.orders).map(orderKey), ...Object.values(s.requests).map(reqKey)])
}

/**
 * What arrived since `seen` was taken: orders still waiting to be sent to the kitchen and
 * requests still open. Returns { orders, requests, keys } — `keys` is the new seen set.
 */
export function newArrivals(seen, s) {
  const orders = Object.values(s.orders)
    .filter((o) => !seen.has(orderKey(o)) && !o.dispatchedAt && !o.servedAt)
    .sort((a, b) => a.placedAt - b.placedAt)
  const requests = Object.values(s.requests)
    .filter((q) => !seen.has(reqKey(q)) && q.status === 'open')
    .sort((a, b) => a.at - b.at)
  const keys = arrivalKeys(s)
  seen.forEach((k) => keys.add(k))
  return { orders, requests, keys }
}
