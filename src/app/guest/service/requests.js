// Pure helpers for the guest "Call staff" sheet.

import { REQUEST_TYPES, fmtTime } from '../../store/selectors.js'

/** Requests in the "More requests" sheet, in display order (waiter spans the full row). */
export const SHEET_REQUESTS = ['waiter', 'water', 'napkins', 'bill', 'cutlery']

/** One-tap row on the Order screen. */
export const ORDER_SCREEN_REQUESTS = ['water', 'napkins', 'bill']

/** The open (not done) request of a type in a list, if any. */
export const openOfType = (list, type) => list.find((q) => q.type === type && q.status !== 'done')

/** Short name used in toasts and the request list. */
export const requestLabel = (type) => (type === 'waiter' ? 'Waiter call' : REQUEST_TYPES[type]?.ask ?? type)

const ON_WAY = {
  waiter: 'is coming to your table',
  water: 'is bringing water',
  napkins: 'is bringing napkins',
  bill: 'is bringing the bill',
  cutlery: 'is bringing extra cutlery',
}

/** 'Ravi is bringing water' */
export const onWayLine = (q) => `${q.ackBy ?? 'Staff'} ${ON_WAY[q.type] ?? 'is on the way'}`

export const isOpen = (q) => q.status !== 'done'

/** This table session's requests, newest first. */
export function sessionRequests(requests, sessionId) {
  return Object.values(requests)
    .filter((q) => q.sessionId === sessionId)
    .sort((a, b) => b.at - a.at)
}

/** One plain sentence for where a request stands. */
export function statusLine(q) {
  if (q.status === 'open') return `Sent ${fmtTime(q.at)} · waiting for staff`
  if (q.status === 'ack') return `Seen by ${q.ackBy ?? 'staff'} · on the way`
  if (q.cancelled) return `Canceled ${fmtTime(q.doneAt)}`
  return `Done ${fmtTime(q.doneAt)}${q.ackBy ? ` · ${q.ackBy}` : ''}`
}

/** The three steps a guest sees: Sent → Seen → Done, with the time each happened. */
export function steps(q) {
  return [
    { key: 'sent', label: 'Sent', at: q.at },
    { key: 'seen', label: q.ackBy ? `Seen by ${q.ackBy}` : 'Seen by staff', at: q.ackAt },
    { key: 'done', label: 'Done', at: q.cancelled ? null : q.doneAt },
  ]
}

/** Map of request id → status, used to spot staff updates between renders. */
export const statusMap = (list) => Object.fromEntries(list.map((q) => [q.id, q.status]))
