// Kitchen display helpers: station look, ticket aging, per-dish progress and
// the "all day" counts. Pure functions over store data — safe during render.

import { AlarmClock, Clock, CookingPot, CupSoda, FlameKindling, Hourglass, LayoutGrid } from 'lucide-react'
import { byId } from '../../data/menu.js'
import { STATIONS, elapsedMs, menuMinuteMs, mmss } from '../store/selectors.js'

const MIN = 60_000

/** How long a new ticket keeps its "New" highlight (real ms since staff sent it). */
export const FRESH_MS = 8_000
/** How long a new ticket stays in the screen-reader log (real ms). */
export const ANNOUNCE_MS = 60_000
/** Share of the expected cook time after which a ticket reads "Due soon". */
export const SOON_AT = 0.75
/** Restaurant minutes a cook gets to pick up a new ticket before waiting time counts against it. */
export const PICKUP_MIN = 1
/** Bumped tickets shown per station rail (newest first). */
export const RAIL_MAX = 8

/** Station filter values, in display order. */
export const FILTERS = ['all', ...STATIONS]

export const STATION_META = {
  all: { label: 'All stations', Icon: LayoutGrid, tile: 'bg-paper-2 text-ink-700', hint: 'Every station side by side' },
  Tandoor: { label: 'Tandoor', Icon: FlameKindling, tile: 'bg-tomato-100 text-tomato-700', hint: 'Clay oven: tikkas and breads' },
  Curry: { label: 'Curry', Icon: CookingPot, tile: 'bg-saffron-100 text-saffron-700', hint: 'Stove: curries, biryani, fried starters' },
  Drinks: { label: 'Drinks', Icon: CupSoda, tile: 'bg-ocean-100 text-ocean-700', hint: 'Bar: drinks and desserts' },
}

/**
 * Ticket aging. Text always goes with the color.
 *   band/ink  – solid ticket header + its text color (AA)
 *   pill      – text color for the white status pill on that band
 *   bar       – progress-bar fill   text – colored text on white
 */
export const AGE = {
  ok: { label: 'On time', Icon: Clock, band: 'bg-basil-600', ink: 'text-white', pill: 'text-basil-700', bar: 'bg-basil-500', text: 'text-basil-700', ring: 'ring-line' },
  soon: { label: 'Due soon', Icon: Hourglass, band: 'bg-saffron-300', ink: 'text-ink-900', pill: 'text-saffron-700', bar: 'bg-saffron-400', text: 'text-saffron-700', ring: 'ring-saffron-400' },
  late: { label: 'Running late', Icon: AlarmClock, band: 'bg-tomato-600', ink: 'text-white', pill: 'text-tomato-700', bar: 'bg-tomato-600', text: 'text-tomato-700', ring: 'ring-tomato-600' },
}

/** Spice level → number of chili icons + chip style (hotter = louder). */
export const SPICE = {
  Mild: { heat: 1, cls: 'bg-white text-saffron-700 ring-1 ring-saffron-300' },
  Medium: { heat: 2, cls: 'bg-white text-tomato-700 ring-1 ring-tomato-200' },
  Hot: { heat: 3, cls: 'bg-tomato-50 text-tomato-700 ring-2 ring-tomato-500' },
  'Extra hot': { heat: 4, cls: 'bg-tomato-100 text-tomato-800 ring-2 ring-tomato-700' },
}

/** Color for another station's status in the "Same order" line. */
export const OTHER_STATUS_TEXT = { queued: 'text-ink-700', cooking: 'text-tomato-700', ready: 'text-basil-700' }

/** 'T7' → 'Table 7' */
export const tableLabel = (t) => `Table ${String(t).replace(/^T/i, '')}`

/** plural(2, 'ticket') → '2 tickets' */
export const plural = (n, word, many = `${word}s`) => `${n} ${n === 1 ? word : many}`

const levelOf = (ratio) => (ratio >= 1 ? 'late' : ratio >= SOON_AT ? 'soon' : 'ok')

/** When a station's part of an order was bumped (latest readyAt of its items). */
export const bumpedAt = (items) => Math.max(0, ...items.map((i) => i.readyAt ?? 0))

/**
 * Aging of one station ticket, in restaurant time.
 *   elapsed – time since staff sent the ticket (the big timer)
 *   ageMs   – time since cooking started: the earliest startedAt of this
 *             station's dishes, but never later than PICKUP_MIN after the
 *             ticket arrived (a ticket nobody starts still goes late)
 * Level compares ageMs with the longest cook time among the station's dishes:
 * "Running late" only once the ticket is genuinely past that time.
 * A bumped ticket's clock stops at the bump.
 */
export function ticketAge(ticket, settings, now) {
  const { order, items, done } = ticket
  const expectedMs = Math.max(1, ...items.map((i) => i.minutes)) * MIN
  const until = done ? bumpedAt(items) || now : now
  const starts = items.map((i) => i.startedAt).filter(Boolean)
  const pickupBy = order.dispatchedAt + PICKUP_MIN * menuMinuteMs(settings)
  const ageFrom = Math.min(pickupBy, ...starts)
  const elapsed = elapsedMs(order.dispatchedAt, settings, until)
  const ageMs = elapsedMs(ageFrom, settings, until)
  const level = levelOf(ageMs / expectedMs)
  const detail = level === 'late' ? `+${mmss(ageMs - expectedMs)} over` : `${mmss(expectedMs - ageMs)} left`
  return { elapsed, ageMs, expectedMs, expectedMin: expectedMs / MIN, level, detail }
}

/** Progress of one dish toward its cook time: { pct, tone, text } (tone: idle|ok|soon|late|done). */
export function itemProgress(item, settings, now) {
  const expected = Math.max(1, item.minutes) * MIN
  if (item.status === 'ready') {
    const took = item.startedAt && item.readyAt ? elapsedMs(item.startedAt, settings, item.readyAt) : null
    return { pct: 100, tone: 'done', text: took != null ? `Ready · took ${mmss(took)}` : 'Ready' }
  }
  if (item.status !== 'cooking' || !item.startedAt) return { pct: 0, tone: 'idle', text: `Not started · ${item.minutes} min` }
  const el = elapsedMs(item.startedAt, settings, now)
  const ratio = el / expected
  const tone = levelOf(ratio)
  return { pct: Math.min(100, ratio * 100), tone, text: ratio >= 1 ? `+${mmss(el - expected)} over` : `${mmss(expected - el)} left` }
}

export const PROGRESS_STYLE = {
  idle: { bar: 'bg-ink-300', text: 'text-ink-500' },
  ok: { bar: 'bg-basil-500', text: 'text-ink-700' },
  soon: { bar: 'bg-saffron-400', text: 'text-saffron-700' },
  late: { bar: 'bg-tomato-600', text: 'text-tomato-700' },
  done: { bar: 'bg-basil-500', text: 'text-basil-700' },
}

/** Whether to show a portion chip (always for Half; Full only where Half exists). */
export const showPortion = (item) => item.portion === 'Half' || Boolean(byId[item.dishId]?.halfOk)

/** Counts for one station from stationTickets(): open tickets, dishes cooking / queued, late tickets. */
export function stationSummary(tickets, settings, now) {
  let cooking = 0
  let queued = 0
  let late = 0
  let open = 0
  for (const t of tickets) {
    if (t.done) continue
    open++
    for (const i of t.items) {
      if (i.status === 'cooking') cooking += i.qty
      else if (i.status === 'queued') queued += i.qty
    }
    if (ticketAge(t, settings, now).level === 'late') late++
  }
  return { tickets: open, cooking, queued, late, bumped: tickets.length - open }
}

/** "All day": every dish still to cook (queued or cooking) across the given tickets. */
export function allDay(tickets) {
  const rows = new Map()
  for (const t of tickets) {
    for (const i of t.items) {
      if (i.status === 'ready') continue
      const r = rows.get(i.dishId) ?? { dishId: i.dishId, name: i.name, emoji: i.emoji, station: i.station, qty: 0, cooking: 0 }
      r.qty += i.qty
      if (i.status === 'cooking') r.cooking += i.qty
      rows.set(i.dishId, r)
    }
  }
  return [...rows.values()].sort((a, b) => b.qty - a.qty || a.name.localeCompare(b.name))
}

/** The same order's other stations and how far along they are. */
export function otherStations(order, station) {
  return STATIONS.filter((s) => s !== station)
    .map((s) => {
      const items = order.items.filter((i) => i.station === s)
      if (!items.length) return null
      const status = items.every((i) => i.status === 'ready') ? 'ready' : items.some((i) => i.status !== 'queued') ? 'cooking' : 'queued'
      return { station: s, status }
    })
    .filter(Boolean)
}

/** Stations whose part of the order is not ready yet. */
export const waitingOn = (order) => STATIONS.filter((s) => order.items.some((i) => i.station === s && i.status !== 'ready'))

/** Screen-reader line for a newly sent ticket, limited to the stations on screen. */
export function newTicketText(order, stations) {
  const parts = stations
    .map((st) => [st, order.items.filter((i) => i.station === st).reduce((n, i) => n + i.qty, 0)])
    .filter(([, n]) => n > 0)
  if (!parts.length) return null
  return `New ticket ${order.id} for ${tableLabel(order.table)}: ${parts.map(([st, n]) => `${st} ${plural(n, 'dish', 'dishes')}`).join(', ')}.`
}
