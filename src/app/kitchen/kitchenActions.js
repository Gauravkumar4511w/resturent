// Kitchen-side actions. Start, bump and recall go through the shared actions in
// store/actions.js; the two below add what the kitchen screen needs on top:
//   recallItem   – undo a single dish (tap a ready dish again)
//   recallTicket – recallStation() plus a fresh cook clock for the recalled
//                  dishes, so the autopilot doesn't re-bump them a second later.

import { getState, update } from '../store/store.js'
import { bumpItem, recallStation } from '../store/actions.js'

function logStage(s, table, text) {
  s.events.push({ id: `E${s.seq.event++}`, type: 'order:stage', at: Date.now(), table, text })
  if (s.events.length > 250) s.events.splice(0, s.events.length - 250)
}

/** Put one ready dish back to cooking with a fresh cook clock. Event: order:stage */
export function recallItem(orderId, lineId) {
  return update((s) => {
    const o = s.orders[orderId]
    const it = o?.items.find((x) => x.lineId === lineId)
    if (!o || o.servedAt || !it || it.status !== 'ready') return false
    it.status = 'cooking'
    it.readyAt = null
    it.startedAt = Date.now()
    logStage(s, o.table, `${it.name} back on the stove for ${o.table}`)
  })
}

/** Tap on a dish: mark it ready, or (if it already is) put it back to cooking. */
export function toggleItem(orderId, item) {
  return item.status === 'ready' ? recallItem(orderId, item.lineId) : bumpItem(orderId, item.lineId)
}

/**
 * Recall a bumped station ticket (recallStation) and restart the recalled
 * dishes' cook clocks. Returns false if nothing was recalled (e.g. already served).
 */
export function recallTicket(orderId, station) {
  const before = getState().orders[orderId]
  if (!before || before.servedAt) return false
  const ids = before.items.filter((i) => i.station === station && i.status === 'ready').map((i) => i.lineId)
  if (recallStation(orderId, station) === false) return false
  update((s) => {
    const o = s.orders[orderId]
    if (!o) return false
    const t = Date.now()
    let n = 0
    for (const i of o.items) {
      if (ids.includes(i.lineId) && i.status === 'cooking') {
        i.startedAt = t
        n++
      }
    }
    if (!n) return false
  })
  return true
}

/** Is this station's part of the order fully ready (after an action)? */
export function stationDone(orderId, station) {
  const o = getState().orders[orderId]
  const items = o?.items.filter((i) => i.station === station) ?? []
  return items.length > 0 && items.every((i) => i.status === 'ready')
}

/** Is the whole order ready (every station)? */
export function orderReady(orderId) {
  const o = getState().orders[orderId]
  return Boolean(o && o.items.every((i) => i.status === 'ready'))
}
