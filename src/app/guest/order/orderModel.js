// Pure helpers for the guest order screen (no React).

import { orderEtaAt, orderStage } from '../../store/selectors.js'

const MIN = 60_000

/** The four steps of the guest stage bar, in order. */
export const STAGES = [
  { id: 'ordered', label: 'Ordered' },
  { id: 'cooking', label: 'Cooking' },
  { id: 'ready', label: 'Ready' },
  { id: 'served', label: 'Served' },
]

export const STAGE_INDEX = { ordered: 0, cooking: 1, ready: 2, served: 3 }

/**
 * Colors per stage, as full static class strings (Tailwind needs to see them).
 *   panel  – countdown panel wash      track / arc – SVG ring strokes
 *   label  – AA colored text           solid – filled step circle (AA text)
 *   fill   – progress fill / dots      ping  – soft halo on the current step
 */
export const STAGE_THEME = {
  ordered: {
    panel: 'bg-saffron-50 ring-saffron-100',
    track: 'stroke-saffron-100',
    arc: 'stroke-saffron-400',
    label: 'text-saffron-700',
    solid: 'bg-saffron-300 text-ink-900',
    fill: 'bg-saffron-400',
    ping: 'bg-saffron-200',
    ring: 'ring-saffron-400',
  },
  cooking: {
    panel: 'bg-tomato-50 ring-tomato-100',
    track: 'stroke-tomato-100',
    arc: 'stroke-tomato-500',
    label: 'text-tomato-700',
    solid: 'bg-tomato-600 text-white',
    fill: 'bg-tomato-500',
    ping: 'bg-tomato-200',
    ring: 'ring-tomato-500',
  },
  ready: {
    panel: 'bg-basil-50 ring-basil-100',
    track: 'stroke-basil-100',
    arc: 'stroke-basil-500',
    label: 'text-basil-700',
    solid: 'bg-basil-600 text-white',
    fill: 'bg-basil-500',
    ping: 'bg-basil-200',
    ring: 'ring-basil-500',
  },
  served: {
    panel: 'bg-plum-50 ring-plum-100',
    track: 'stroke-plum-100',
    arc: 'stroke-plum-500',
    label: 'text-plum-700',
    solid: 'bg-plum-600 text-white',
    fill: 'bg-plum-500',
    ping: 'bg-plum-200',
    ring: 'ring-plum-500',
  },
}

/** Headline + supporting line for the order's current state. */
export function stageMessage(order) {
  const stage = orderStage(order)
  const total = itemTotal(order.items)
  const ready = readyQty(order)
  if (stage === 'served') return { title: 'Served. Enjoy!', text: 'Everything from this order is at your table.' }
  if (stage === 'ready') return { title: 'Ready — coming to your table', text: 'Your server is bringing it over now.' }
  if (stage === 'cooking') {
    return {
      title: 'The kitchen is cooking',
      text: ready ? `${ready} of ${total} items ready. The rest are cooking now.` : 'The cooks have started your order.',
    }
  }
  if (order.dispatchedAt) return { title: 'Sent to the kitchen', text: 'The cooks will start it in a moment.' }
  return { title: 'Order received', text: 'Waiting for the staff to send it to the kitchen.' }
}

/** Real timestamps for each step (null = not reached yet). */
export function orderTimes(order) {
  const started = order.items.map((i) => i.startedAt).filter(Boolean)
  const allReady = order.items.length > 0 && order.items.every((i) => i.status === 'ready' && i.readyAt)
  return {
    placed: order.placedAt,
    sent: order.dispatchedAt,
    cooking: started.length ? Math.min(...started) : null,
    ready: allReady ? Math.max(...order.items.map((i) => i.readyAt)) : null,
    served: order.servedAt,
  }
}

/** The time on the stage bar under each step. */
export function stepTime(times, stageId) {
  if (stageId === 'ordered') return times.placed
  if (stageId === 'cooking') return times.cooking ?? (times.ready ? times.sent : null)
  if (stageId === 'ready') return times.ready
  return times.served
}

/**
 * When the kitchen expects the order to be ready (real clock, follows the demo
 * speed, so it agrees with when the order actually turns ready). Counts from
 * dispatch; before that it's `now` + the full quote.
 */
export const estimatedReadyAt = (order, settings, now) => orderEtaAt(order, settings, now)

/** Total restaurant time the order was quoted, in ms (for the progress ring). */
export const quotedMs = (order) => order.etaMin * MIN

/** Active (not served) orders newest first, then served orders newest first. */
export function splitOrders(orders) {
  const byNewest = [...orders].sort((a, b) => b.placedAt - a.placedAt)
  return {
    active: byNewest.filter((o) => !o.servedAt),
    served: byNewest.filter((o) => o.servedAt),
  }
}

/** Display name for a guest at this table: 'You', their name, or null. */
export function guestName(session, guestId, meId) {
  if (!guestId) return null
  if (guestId === meId) return 'You'
  return session?.guests.find((g) => g.id === guestId)?.name ?? null
}

export const itemTotal = (items) => items.reduce((n, i) => n + i.qty, 0)
/** Number of items (counting quantities) that are ready. */
export const readyQty = (order) => itemTotal(order.items.filter((i) => i.status === 'ready'))
export const orderAmount = (order) => order.items.reduce((sum, i) => sum + i.unit * i.qty, 0)

/** Stable text for the screen's polite live region: only changes when a stage changes. */
export function stageAnnouncement(order) {
  const { title } = stageMessage(order)
  return `Order ${order.id}: ${/[.!?]$/.test(title) ? title : `${title}.`}`
}

/** Line under the dish name: portion, spice, combo, station. */
export function lineMeta(item) {
  return [item.portion === 'Half' ? 'Half' : null, item.spice ?? null, item.combo ?? null].filter(Boolean).join(' · ')
}
