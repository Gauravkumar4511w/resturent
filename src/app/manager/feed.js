// The manager's activity feed: every logged event in state.events, plus two kinds
// of entries rebuilt from the data so the feed tells the whole evening:
//   1. history — what happened before this demo session started (the seed has
//      ~7 hours of service but writes no events for it);
//   2. kitchen progress — the autopilot cooks and readies dishes without logging,
//      so "started" / "ready" moments are read from the item timestamps.
// Rebuilt entries are skipped whenever a logged event already covers them.

import {
  Award,
  BadgeCheck,
  BellRing,
  CircleCheck,
  Flame,
  Gift,
  Hand,
  HandPlatter,
  Hourglass,
  Mail,
  QrCode,
  ReceiptText,
  Send,
  Sparkles,
  Star,
  Store,
  Trophy,
  Undo2,
  UserPlus,
  Wallet,
} from 'lucide-react'
import { REQUEST_TYPES } from '../store/selectors.js'

export const FEED_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'orders', label: 'Orders' },
  { id: 'requests', label: 'Requests' },
  { id: 'payments', label: 'Payments' },
  { id: 'kitchen', label: 'Kitchen' },
]

const T = {
  saffron: 'bg-saffron-100 text-saffron-700',
  ocean: 'bg-ocean-100 text-ocean-700',
  tomato: 'bg-tomato-100 text-tomato-700',
  basil: 'bg-basil-100 text-basil-700',
  plum: 'bg-plum-100 text-plum-700',
  ink: 'bg-paper-2 text-ink-700',
}

const META = {
  'order:placed': { group: 'orders', Icon: ReceiptText, tint: T.saffron },
  'order:dispatched': { group: 'orders', Icon: Send, tint: T.ocean },
  'order:served': { group: 'orders', Icon: HandPlatter, tint: T.plum },
  'order:stage': { group: 'kitchen', Icon: Flame, tint: T.tomato },
  'item:ready': { group: 'kitchen', Icon: CircleCheck, tint: T.basil },
  'help:request': { group: 'requests', Icon: BellRing, tint: T.tomato },
  'help:ack': { group: 'requests', Icon: Hand, tint: T.saffron },
  'help:resolved': { group: 'requests', Icon: CircleCheck, tint: T.basil },
  'payment:pending': { group: 'payments', Icon: Hourglass, tint: T.saffron },
  'payment:done': { group: 'payments', Icon: Wallet, tint: T.basil },
  'table:paid': { group: 'payments', Icon: BadgeCheck, tint: T.basil },
  'receipt:sent': { group: 'payments', Icon: Mail, tint: T.ocean },
  'table:opened': { group: 'tables', Icon: QrCode, tint: T.ocean },
  'table:joined': { group: 'tables', Icon: UserPlus, tint: T.ocean },
  'table:closed': { group: 'tables', Icon: Sparkles, tint: T.ink },
  'rating:submitted': { group: 'tables', Icon: Star, tint: T.saffron },
  'loyalty:joined': { group: 'tables', Icon: Gift, tint: T.plum },
  'loyalty:earned': { group: 'tables', Icon: Award, tint: T.plum },
  'loyalty:redeemed': { group: 'tables', Icon: Gift, tint: T.plum },
  'game:challenge': { group: 'tables', Icon: Trophy, tint: T.plum },
  'service:open': { group: 'tables', Icon: Store, tint: T.ink },
}
const FALLBACK = { group: 'tables', Icon: Sparkles, tint: T.ink }

/** Icon, tint and filter group for one feed entry. */
export function eventMeta(e) {
  const m = META[e.type] ?? FALLBACK
  if (e.type === 'order:stage') {
    if (/ is ready | done for /.test(e.text)) return { ...m, Icon: CircleCheck, tint: T.basil }
    if (/ recalled /.test(e.text)) return { ...m, Icon: Undo2, tint: T.saffron }
  }
  return m
}

const AUTO = ' (autopilot)'
const METHOD_WORD = { cash: 'cash', bank: 'bank transfer', card: 'card', apple: 'Apple Pay', google: 'Google Pay' }
const rupees = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`

/**
 * Every feed entry, newest first:
 *   { id, type, at, table, text, auto, group }
 * `auto` marks actions the autopilot took for staff / kitchen.
 */
export function buildFeed(s) {
  const start = s.createdAt ?? 0
  const out = []
  const add = (id, type, at, table, text) => {
    if (at) out.push({ id, type, at, table, text })
  }
  const before = (t) => t && t < start

  for (const e of s.events) out.push(e)

  // ---- 1. History from before this demo session started
  for (const sess of Object.values(s.sessions)) {
    if (before(sess.openedAt)) add(`H-open-${sess.id}`, 'table:opened', sess.openedAt, sess.table, `${sess.table} opened from the table QR`)
    if (before(sess.paidAt)) add(`H-paid-${sess.id}`, 'table:paid', sess.paidAt, sess.table, `${sess.table} has paid in full`)
    if (before(sess.closedAt)) add(`H-close-${sess.id}`, 'table:closed', sess.closedAt, sess.table, `${sess.table} cleared`)
  }
  for (const o of Object.values(s.orders)) {
    const n = o.items.reduce((sum, i) => sum + i.qty, 0)
    if (before(o.placedAt)) add(`H-place-${o.id}`, 'order:placed', o.placedAt, o.table, `${o.table} placed order ${o.id} (${n} items)`)
    if (before(o.dispatchedAt)) add(`H-send-${o.id}`, 'order:dispatched', o.dispatchedAt, o.table, `${o.id} sent to the kitchen`)
    if (before(o.servedAt)) add(`H-serve-${o.id}`, 'order:served', o.servedAt, o.table, `${o.id} served at ${o.table}`)
  }
  for (const p of Object.values(s.payments)) {
    if (!before(p.at)) continue
    const word = METHOD_WORD[p.method] ?? p.method
    const waited = (p.method === 'cash' || p.method === 'bank') && p.confirmedAt !== p.at
    add(`H-pay-${p.id}`, waited ? 'payment:pending' : 'payment:done', p.at, p.table, `${p.guestName} ${waited ? 'chose' : 'paid by'} ${word} · ${rupees(p.amount + p.tip)}`)
    if (waited && before(p.confirmedAt)) add(`H-conf-${p.id}`, 'payment:done', p.confirmedAt, p.table, `${word[0].toUpperCase()}${word.slice(1)} from ${p.table} confirmed`)
  }
  for (const r of s.ratings) {
    if (before(r.at)) add(`H-rate-${r.id}`, 'rating:submitted', r.at, r.table, `${r.table} rated the meal ${r.stars}★`)
  }
  for (const q of Object.values(s.requests)) {
    const label = REQUEST_TYPES[q.type]?.label ?? q.type
    if (before(q.at)) add(`H-req-${q.id}`, 'help:request', q.at, q.table, `${q.table} asked for ${label.toLowerCase()}`)
    if (before(q.ackAt)) add(`H-ack-${q.id}`, 'help:ack', q.ackAt, q.table, `${q.ackBy ?? 'Staff'} is on the way to ${q.table}`)
    if (before(q.doneAt) && !q.cancelled) add(`H-done-${q.id}`, 'help:resolved', q.doneAt, q.table, `${label} done at ${q.table}`)
  }

  // ---- 2. Kitchen progress nobody logged (autopilot cooking, seeded tickets)
  const stageTexts = s.events.filter((e) => e.type === 'order:stage').map((e) => e.text)
  const loggedStart = (id) => stageTexts.some((t) => t === `Kitchen started ${id}` || t.startsWith(`Kitchen started ${id} `))
  const loggedReady = (o) => stageTexts.includes(`${o.id} is ready for ${o.table}`)
  for (const o of Object.values(s.orders)) {
    if (!o.dispatchedAt || !o.items.length) continue
    const starts = o.items.map((i) => i.startedAt).filter(Boolean)
    if (starts.length && !loggedStart(o.id)) add(`K-start-${o.id}`, 'order:stage', Math.min(...starts), o.table, `Kitchen started ${o.id}`)
    if (o.items.every((i) => i.status === 'ready' && i.readyAt)) {
      const at = Math.max(...o.items.map((i) => i.readyAt))
      const readiedByServing = o.servedAt && at >= o.servedAt - 1500
      if (!readiedByServing && !loggedReady(o)) add(`K-ready-${o.id}`, 'order:stage', at, o.table, `${o.id} is ready for ${o.table}`)
    }
  }

  // Newest first; entries with the same timestamp keep their logged order (reversed).
  return out
    .map((e, i) => {
      const auto = typeof e.text === 'string' && e.text.endsWith(AUTO)
      return { ...e, i, text: auto ? e.text.slice(0, -AUTO.length) : e.text, auto, group: eventMeta(e).group }
    })
    .sort((a, b) => b.at - a.at || b.i - a.i)
}

/** Entry counts per filter chip. */
export function feedCounts(feed) {
  const counts = { all: feed.length, orders: 0, requests: 0, payments: 0, kitchen: 0 }
  for (const e of feed) if (e.group in counts) counts[e.group] += 1
  return counts
}
