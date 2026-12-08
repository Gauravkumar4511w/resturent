// In-page stand-in for the Socket.IO channel.
// The real product syncs Guest app ⇄ Staff console ⇄ KDS through
// Socket.IO rooms; on the landing page every interactive demo talks
// through this tiny event bus so a click in one mock-up updates the
// others live — the same contract the production sockets use.

import { useEffect, useRef } from 'react'

const bus = new EventTarget()

/**
 * Event names + payload shapes (keep in sync with the server contract):
 *
 * ORDER_PLACED      { id, table, items: [{ id, name, qty, station, spice?, portion?, price }], total, placedAt }
 * ORDER_DISPATCHED  { id, table, items (same shape as ORDER_PLACED), dispatchedAt }
 * ORDER_STAGE       { id, table, stage: 'ordered' | 'cooking' | 'ready' }
 * HELP_REQUEST      { table, type: 'Water' | 'Napkins' | 'Bill', at }
 * HELP_RESOLVED     { table, type }
 * PAYMENT_DONE      { table, amount, method, email?, remaining }
 *                     amount = what this payment covered (one guest's share when split);
 *                     remaining = ₹ still owed on the table after it (0 ⇒ table fully settled → free it).
 *                     Treat a missing `remaining` as 0.
 *
 * Order ids are strings like '#1044' (see src/data/seedOrder.js for the full scheme).
 * RATING_SUBMITTED  { table, stars }
 */
export const EVENTS = {
  ORDER_PLACED: 'order:placed',
  ORDER_DISPATCHED: 'order:dispatched',
  ORDER_STAGE: 'order:stage',
  HELP_REQUEST: 'help:request',
  HELP_RESOLVED: 'help:resolved',
  PAYMENT_DONE: 'payment:done',
  RATING_SUBMITTED: 'rating:submitted',
}

/** Broadcast an event to every mock-up on the page. */
export function emit(type, detail = {}) {
  bus.dispatchEvent(new CustomEvent(type, { detail }))
  bus.dispatchEvent(new CustomEvent('*', { detail: { type, detail } }))
}

/** Subscribe to one event (or '*' for all) for the lifetime of a component. */
export function useLive(type, handler) {
  const ref = useRef(handler)
  useEffect(() => {
    ref.current = handler
  })
  useEffect(() => {
    const listener = (e) => ref.current(e.detail)
    bus.addEventListener(type, listener)
    return () => bus.removeEventListener(type, listener)
  }, [type])
}

/** The table every demo on the landing page is "sitting" at. */
export const DEMO_TABLE = 'T5'
