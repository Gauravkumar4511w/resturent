// Staff actions: call the shared store action, confirm with a toast (which the
// Toaster also announces to screen readers) and keep keyboard focus somewhere
// sensible when the button that was pressed disappears from the queue.

import { formatINR } from '../../data/menu.js'
import { ackRequest, closeTable, confirmPayment, dispatchOrder, resolveRequest, serveOrder } from '../store/actions.js'
import { toast } from '../ui/toast.js'
import { payLabel, requestType, tableName } from './staffData.js'

/** If focus was lost (the pressed button was removed), move it to `fallbackId`. */
function refocus(fallbackId) {
  if (!fallbackId || typeof requestAnimationFrame === 'undefined') return
  requestAnimationFrame(() => {
    const a = document.activeElement
    if (!a || a === document.body || !a.isConnected) document.getElementById(fallbackId)?.focus({ preventScroll: true })
  })
}

function alreadyDone() {
  toast('Someone already handled that. The screen is up to date.', { tone: 'warning' })
}

export function sendToKitchen(order, by, focusId) {
  if (dispatchOrder(order.id, by) === false) alreadyDone()
  else toast(`${order.id} for ${tableName(order.table)} sent to the kitchen`, { tone: 'success' })
  refocus(focusId)
}

export function sendAllToKitchen(orders, by, focusId) {
  const sent = orders.filter((o) => dispatchOrder(o.id, by) !== false)
  if (!sent.length) alreadyDone()
  else toast(`${sent.length} ${sent.length === 1 ? 'order' : 'orders'} sent to the kitchen`, { tone: 'success' })
  refocus(focusId)
}

export function markServed(order, by, focusId) {
  if (serveOrder(order.id, by) === false) alreadyDone()
  else toast(`${order.id} served at ${tableName(order.table)}`, { tone: 'success' })
  refocus(focusId)
}

export function acknowledge(q, by, focusId) {
  if (ackRequest(q.id, by) === false) alreadyDone()
  else toast(`${tableName(q.table)} can see you're on the way`, { tone: 'success' })
  refocus(focusId)
}

export function resolve(q, by, focusId) {
  if (resolveRequest(q.id, by) === false) alreadyDone()
  else toast(`${requestType(q.type).label} at ${tableName(q.table)} marked done`, { tone: 'success' })
  refocus(focusId)
}

export function confirmPaid(p, by, focusId) {
  if (confirmPayment(p.id, by) === false) alreadyDone()
  else toast(`${payLabel(p.method)} from ${tableName(p.table)} confirmed · ${formatINR(p.amount + p.tip)}`, { tone: 'success' })
  refocus(focusId)
}

export function clearTable(tableId, by, focusId) {
  if (closeTable(tableId, by) === false) alreadyDone()
  else toast(`${tableName(tableId)} is free for the next guests`, { tone: 'success' })
  refocus(focusId)
}
