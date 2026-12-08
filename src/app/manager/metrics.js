// Manager-only derivations over the store state. Pure functions, safe in render.
// todayKpis() (selectors.js) gives the headline numbers; everything else the
// dashboard needs is worked out here from the same state.

import { PAYMENT_METHODS } from '../../data/menu.js'
import { elapsedMs, startOfDay, STATIONS } from '../store/selectors.js'

const HOUR = 3_600_000
const MAX_HOURS = 12

/* ----------------------------------------------------------------- format */

/** '3 pm' for an hour of the day (0–23). */
export function hourLabel(h) {
  const h12 = h % 12 || 12
  return `${h12} ${h < 12 ? 'am' : 'pm'}`
}

/** '7–8 pm' for the hour starting at h. */
export function hourRange(h) {
  const next = (h + 1) % 24
  const sameHalf = h < 12 === next < 12 && next !== 0
  return sameHalf ? `${h % 12 || 12}–${hourLabel(next)}` : `${hourLabel(h)}–${hourLabel(next)}`
}

/** ₹ amount for axis ticks: ₹800 · ₹2K · ₹12.5K · ₹1.2L */
export function compactINR(n) {
  if (n >= 100_000) return `₹${trim(n / 100_000)}L`
  if (n >= 1000) return `₹${trim(n / 1000)}K`
  return `₹${Math.round(n)}`
}
const trim = (x) => (Math.round(x * 10) / 10).toString()

/** '12.4 min' from restaurant milliseconds. */
export function fmtMinutes(ms) {
  if (!ms) return '—'
  const m = ms / 60_000
  return `${m >= 10 ? Math.round(m) : Math.round(m * 10) / 10} min`
}

/** Real time a table has been seated: '9 min', '1 h 12 min'. */
export function fmtSeated(ms) {
  const m = Math.max(0, Math.floor(ms / 60_000))
  if (m < 60) return `${m} min`
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`
}

/** Short relative time for the feed: 'just now', '24s ago', '6 min ago', then the clock time. */
export function relTime(at, now, clock) {
  const d = Math.max(0, now - at)
  if (d < 10_000) return 'just now'
  if (d < 60_000) return `${Math.floor(d / 1000)}s ago`
  if (d < HOUR) return `${Math.floor(d / 60_000)} min ago`
  return clock(at)
}

export const pct = (part, whole) => (whole > 0 ? Math.round((part / whole) * 100) : 0)

/* ------------------------------------------------------------------ till */

/** Clean axis: ticks of 1 / 2 / 2.5 / 5 × 10ⁿ covering `max` in about 3 steps. */
export function niceTicks(max, steps = 3) {
  if (!(max > 0)) return [0, 1000, 2000, 3000]
  const raw = max / steps
  const pow = 10 ** Math.floor(Math.log10(raw))
  const n = raw / pow
  const step = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * pow
  const top = Math.ceil(max / step) * step
  const ticks = []
  for (let v = 0; v <= top + step / 2; v += step) ticks.push(Math.round(v))
  return ticks
}

/**
 * Confirmed revenue per hour of today, from the first trading hour (max 12 bars,
 * at least 6 when the day allows) up to the current hour.
 * → [{ hour, amount, tips, count, current }]
 */
export function revenueByHour(s, now) {
  const day = startOfDay(now)
  const cur = new Date(now).getHours()
  const buckets = {}
  for (const p of Object.values(s.payments)) {
    if (p.status !== 'paid' || p.at < day || p.at > now) continue
    const h = new Date(p.at).getHours()
    buckets[h] ??= { amount: 0, tips: 0, count: 0 }
    buckets[h].amount += p.amount
    buckets[h].tips += p.tip
    buckets[h].count += 1
  }
  const hours = Object.keys(buckets).map(Number)
  let first = Math.min(cur, ...hours)
  first = Math.max(first, cur - (MAX_HOURS - 1))
  first = Math.min(first, Math.max(0, cur - 5))
  const out = []
  for (let h = first; h <= cur; h++) {
    const b = buckets[h] ?? { amount: 0, tips: 0, count: 0 }
    out.push({ hour: h, ...b, current: h === cur })
  }
  return out
}

/** Payment method mix for today (fixed order, so rows never jump around). */
export function methodMix(s, now) {
  const day = startOfDay(now)
  const rows = PAYMENT_METHODS.map((m) => ({ id: m.id, label: m.label, amount: 0, count: 0 }))
  const byId = Object.fromEntries(rows.map((r) => [r.id, r]))
  for (const p of Object.values(s.payments)) {
    if (p.status !== 'paid' || p.at < day || !byId[p.method]) continue
    byId[p.method].amount += p.amount
    byId[p.method].count += 1
  }
  const total = rows.reduce((n, r) => n + r.amount, 0)
  return { rows: rows.map((r) => ({ ...r, share: pct(r.amount, total) })), total }
}

/**
 * Cash / bank transfers waiting for staff (oldest first), and what open tables
 * still owe that nobody has paid yet. `tables` comes from allTables().
 */
export function moneyOutstanding(s, tables) {
  const pending = Object.values(s.payments)
    .filter((p) => p.status === 'pending')
    .sort((a, b) => a.at - b.at)
  const pendingTotal = pending.reduce((n, p) => n + p.amount, 0)
  const pendingTips = pending.reduce((n, p) => n + p.tip, 0)
  // Any table still seated counts, including a paid session that reopened because the table ordered more.
  const owing = tables.filter((t) => t.session && t.bill && t.session.status !== 'closed' && t.bill.remaining > 0)
  const owedTotal = owing.reduce((n, t) => n + t.bill.remaining, 0)
  return { pending, pendingTotal, pendingTips, owedTotal, owingTables: owing.length }
}

/** Today's till extras the KPI selector doesn't return. */
export function tillExtras(s, now) {
  const day = startOfDay(now)
  const paid = Object.values(s.payments).filter((p) => p.status === 'paid' && p.at >= day)
  const lastHour = paid.filter((p) => p.at >= now - HOUR)
  return {
    billsPaid: paid.length,
    tablesPaid: new Set(paid.map((p) => p.sessionId)).size,
    revenueLastHour: lastHour.reduce((n, p) => n + p.amount, 0),
    tipsLastHour: lastHour.reduce((n, p) => n + p.tip, 0),
  }
}

/* ---------------------------------------------------------------- orders */

const allReady = (o) => o.items.every((i) => i.status === 'ready')
/** False once the order's table session has been cleared — such orders no longer count as open work. */
const liveSession = (s, o) => s.sessions[o.sessionId]?.status !== 'closed'
const lastReadyAt = (o) => Math.max(...o.items.map((i) => i.readyAt || 0))

/**
 * Where every unserved order is right now, plus today's served count.
 * Waiting times: staff steps (dispatch, serve) in real time; the kitchen step in
 * restaurant time (demo speed applied), matching the kitchen display.
 */
export function orderPipeline(s, now) {
  const day = startOfDay(now)
  const all = Object.values(s.orders)
  const open = all.filter((o) => !o.servedAt && liveSession(s, o)).sort((a, b) => a.placedAt - b.placedAt)
  const awaiting = open.filter((o) => !o.dispatchedAt)
  const kitchen = open.filter((o) => o.dispatchedAt && !allReady(o))
  const ready = open.filter((o) => o.dispatchedAt && allReady(o))
  const served = all.filter((o) => o.servedAt && o.servedAt >= day)
  const today = all.filter((o) => o.placedAt >= day)
  const oldest = (list, since, scaled) => {
    if (!list.length) return 0
    const t = Math.min(...list.map(since))
    return scaled ? elapsedMs(t, s.settings, now) : Math.max(0, now - t)
  }
  return {
    open,
    stages: [
      { id: 'awaiting', label: 'Waiting to send', hint: 'Placed, not yet sent to the kitchen', count: awaiting.length, oldestMs: oldest(awaiting, (o) => o.placedAt, false) },
      { id: 'kitchen', label: 'In the kitchen', hint: 'Sent to the kitchen, still cooking', count: kitchen.length, oldestMs: oldest(kitchen, (o) => o.dispatchedAt, true) },
      { id: 'ready', label: 'Ready to serve', hint: 'Every dish ready at the pass', count: ready.length, oldestMs: oldest(ready, lastReadyAt, false) },
      { id: 'served', label: 'Served today', hint: 'Handed to the table today', count: served.length, oldestMs: 0 },
    ],
    todayCount: today.length,
    lastHourCount: today.filter((o) => o.placedAt >= now - HOUR).length,
  }
}

/** Where an open order is, in manager words. */
export function pipelineStage(o) {
  if (o.servedAt) return 'served'
  if (!o.dispatchedAt) return 'awaiting'
  return allReady(o) ? 'ready' : 'kitchen'
}

/**
 * Average prep time today in restaurant minutes (dispatch → last dish ready).
 * Seeded history is already on the restaurant clock; orders cooked during the
 * demo ran at demo speed, so they are scaled back up. Orders that straddle the
 * moment the demo started mix both clocks and are left out.
 */
export function prepStats(s, now) {
  const day = startOfDay(now)
  const start = s.createdAt ?? 0
  const speed = s.settings?.speed || 1
  const times = []
  for (const o of Object.values(s.orders)) {
    if (o.placedAt < day || !o.dispatchedAt || !o.items.length || !o.items.every((i) => i.readyAt)) continue
    const done = lastReadyAt(o)
    const raw = Math.max(0, done - o.dispatchedAt)
    if (o.dispatchedAt >= start) times.push(raw * speed)
    else if (done < start) times.push(raw)
  }
  const avgMs = times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0
  return { avgMs, count: times.length }
}

/**
 * Kitchen load per station from dispatched, unserved orders at tables still seated (counted in dishes).
 * oldestMs: restaurant time since the oldest unfinished ticket at that station was sent.
 */
export function stationLoad(s, now) {
  return STATIONS.map((station) => {
    let queued = 0
    let cooking = 0
    let ready = 0
    let tickets = 0
    let oldestAt = Infinity
    for (const o of Object.values(s.orders)) {
      if (!o.dispatchedAt || o.servedAt || !liveSession(s, o)) continue
      const items = o.items.filter((i) => i.station === station)
      if (!items.length) continue
      let unfinished = false
      for (const i of items) {
        if (i.status === 'queued') queued += i.qty
        else if (i.status === 'cooking') cooking += i.qty
        else ready += i.qty
        if (i.status !== 'ready') unfinished = true
      }
      if (unfinished) {
        tickets += 1
        oldestAt = Math.min(oldestAt, o.dispatchedAt)
      }
    }
    return {
      station,
      queued,
      cooking,
      ready,
      total: queued + cooking + ready,
      tickets,
      oldestMs: Number.isFinite(oldestAt) ? elapsedMs(oldestAt, s.settings, now) : 0,
    }
  })
}

/* --------------------------------------------------------------- service */

/** Guest requests not yet done, oldest first. */
export const openRequests = (s) =>
  Object.values(s.requests)
    .filter((q) => q.status !== 'done')
    .sort((a, b) => a.at - b.at)

/** Today's ratings: star distribution (5 → 1) and the newest few. */
export function ratingSummary(s, now, recent = 6) {
  const day = startOfDay(now)
  const today = s.ratings.filter((r) => r.at >= day)
  const dist = [5, 4, 3, 2, 1].map((stars) => ({ stars, count: today.filter((r) => r.stars === stars).length }))
  const latest = [...today].sort((a, b) => b.at - a.at).slice(0, recent)
  return { dist, latest, count: today.length }
}

/** Count tables per status, in the order statuses are listed in TABLE_STATUS. */
export function statusCounts(tables, order) {
  const counts = Object.fromEntries(order.map((k) => [k, 0]))
  tables.forEach((t) => (counts[t.status] = (counts[t.status] ?? 0) + 1))
  return order.map((k) => ({ status: k, count: counts[k] })).filter((x) => x.count > 0)
}
