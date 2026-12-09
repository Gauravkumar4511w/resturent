// Pure helpers for the owner app: formatting, ticket aging and the activity feed look.
// No React, no DOM — covered by owner/owner.test.js.

import { REQUEST_TYPES, METHOD_LABEL, tableLabel } from '../../store/selectors.js'

/* ------------------------------------------------------------- formatting */

/** 'Kavya Rao' → 'Kavya' */
export const firstName = (name = '') => String(name).trim().split(/\s+/)[0] || 'there'

/** Greeting for the dashboard header by local hour. */
export function greeting(hour) {
  if (hour < 5) return 'Good evening'
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

/** plural(2, 'item') → '2 items' */
export const plural = (n, word, many = `${word}s`) => `${n} ${n === 1 ? word : many}`

/** Average prep time (ms) → '14 min' ('—' when nothing cooked yet). */
export function fmtPrep(ms) {
  if (!ms || ms < 0) return '—'
  return `${Math.max(1, Math.round(ms / 60_000))} min`
}

/** Average star rating → '4.6' ('—' when none). */
export const fmtRating = (avg) => (avg > 0 ? avg.toFixed(1) : '—')

/** Share of a total as a whole percent (0 when total is 0). */
export const pctOf = (part, total) => (total > 0 ? Math.round((part / total) * 100) : 0)

/** 0..23 → '6 pm', '12 am', '12 pm' */
export function hourLabel(h) {
  const hh = ((h % 24) + 24) % 24
  const n = hh % 12 === 0 ? 12 : hh % 12
  return `${n} ${hh < 12 ? 'am' : 'pm'}`
}

/** 0..23 → compact axis label: '6p', '12a' */
export const hourShort = (h) => hourLabel(h).replace(' am', 'a').replace(' pm', 'p')

/** Request type → { label, emoji } with a safe fallback. */
export const requestMeta = (type) => REQUEST_TYPES[type] ?? { label: String(type), ask: String(type), emoji: '🔔' }

/** Payment method id → label ('Bank transfer'). */
export const methodLabel = (id) => METHOD_LABEL[id] ?? String(id)

/** Short table number for the floor map: 'T12' → '12'. */
export const tableNo = (id) => String(id).replace(/^T/i, '')

export { tableLabel }

/* ------------------------------------------------------------ ticket aging */

/**
 * Kitchen ticket aging in restaurant minutes since the ticket reached the kitchen:
 * under 8 min 'ok' (basil), 8–15 'soon' (saffron), over 15 'late' (tomato).
 */
export function ageLevel(minutes) {
  if (minutes > 15) return 'late'
  if (minutes >= 8) return 'soon'
  return 'ok'
}

/** Full class strings per aging level (Tailwind needs to see them whole). */
export const AGE = {
  ok: { label: 'On time', tint: 'basil', band: 'bg-basil-600 text-white', ring: 'ring-line/70' },
  soon: { label: 'Getting long', tint: 'saffron', band: 'bg-saffron-300 text-ink-900', ring: 'ring-saffron-400' },
  late: { label: 'Running late', tint: 'tomato', band: 'bg-tomato-600 text-white', ring: 'ring-tomato-500' },
}

/** Whole restaurant minutes in an elapsed-ms value. */
export const wholeMinutes = (ms) => Math.max(0, Math.floor(ms / 60_000))

/* ------------------------------------------------------------- order lines */

/** Extra details for one order line: ['Half', 'Hot', 'Combo: Curry Night Thali', 'Reward']. */
export function lineDetails(item) {
  const out = []
  if (item.portion === 'Half') out.push('Half')
  if (item.spice) out.push(item.spice)
  if (item.combo) out.push(`Combo: ${item.combo}`)
  if (item.reward) out.push('Reward')
  if (item.note) out.push(`Note: ${item.note}`)
  return out
}

export const ITEM_STATUS = {
  queued: { label: 'Waiting', tint: 'neutral' },
  cooking: { label: 'Cooking', tint: 'saffron' },
  ready: { label: 'Ready', tint: 'basil' },
}

export const STAGE = {
  ordered: { label: 'New', tint: 'tomato' },
  cooking: { label: 'Cooking', tint: 'saffron' },
  ready: { label: 'Ready', tint: 'basil' },
  served: { label: 'Served', tint: 'plum' },
}

/* ----------------------------------------------------------- activity feed */

const FEED = {
  'order:placed': { emoji: '🧾', tint: 'saffron' },
  'order:dispatched': { emoji: '📨', tint: 'ocean' },
  'order:stage': { emoji: '🔥', tint: 'tomato' },
  'item:ready': { emoji: '✅', tint: 'basil' },
  'order:served': { emoji: '🍽️', tint: 'plum' },
  'help:request': { emoji: '🙋', tint: 'tomato' },
  'help:ack': { emoji: '👋', tint: 'saffron' },
  'help:resolved': { emoji: '✔️', tint: 'basil' },
  'payment:pending': { emoji: '⏳', tint: 'saffron' },
  'payment:done': { emoji: '💳', tint: 'basil' },
  'table:opened': { emoji: '📱', tint: 'ocean' },
  'table:joined': { emoji: '👤', tint: 'ocean' },
  'table:left': { emoji: '🚶', tint: 'neutral' },
  'table:paid': { emoji: '💰', tint: 'basil' },
  'table:closed': { emoji: '🧹', tint: 'neutral' },
  'table:reopened': { emoji: '↩️', tint: 'saffron' },
  'rating:submitted': { emoji: '⭐', tint: 'saffron' },
  'receipt:sent': { emoji: '📧', tint: 'ocean' },
  'loyalty:joined': { emoji: '🎁', tint: 'plum' },
  'loyalty:earned': { emoji: '🎁', tint: 'plum' },
  'loyalty:redeemed': { emoji: '🎁', tint: 'plum' },
  'menu:added': { emoji: '🆕', tint: 'basil' },
  'menu:updated': { emoji: '✏️', tint: 'neutral' },
  'menu:availability': { emoji: '🚫', tint: 'saffron' },
  'menu:removed': { emoji: '🗑️', tint: 'neutral' },
  'menu:imported': { emoji: '✨', tint: 'plum' },
  'game:challenge': { emoji: '🎮', tint: 'plum' },
  'restaurant:updated': { emoji: '🏪', tint: 'neutral' },
  'service:open': { emoji: '🔥', tint: 'tomato' },
}

/** Look of one event type in the live feed. */
export const feedMeta = (type) => FEED[type] ?? (String(type).startsWith('game') ? { emoji: '🎮', tint: 'plum' } : { emoji: '•', tint: 'neutral' })

/** Newest events first. */
export const recentEvents = (s, n = 15) => s.events.slice(-n).reverse()
