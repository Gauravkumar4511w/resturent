// Shared order helpers + seed data for the Staff Console, KDS and Ops views.
// Seeds are backdated from one page-load timestamp so the three screens tell
// the same story (T3 waiting for dispatch, T2/T7/T8 on the line, T9 asking for water).

import { COMBOS, MENU, PORTIONS, SPICE_LEVELS, STATIONS, byId } from '../../../data/menu.js'
import { makeSeedT5Order } from '../../../data/seedOrder.js'

/** Page-load reference time for every seeded timestamp. */
export const T0 = Date.now()
const ago = (sec) => T0 - sec * 1000

const comboById = Object.fromEntries(COMBOS.map((c) => [c.id, c]))

/** Resolve the menu dish behind an order line (line ids may carry modifier suffixes). */
function dishFor(item) {
  if (!item) return null
  if (byId[item.id]) return byId[item.id]
  const id = String(item.id ?? '')
  return MENU.find((d) => id.startsWith(d.id)) ?? MENU.find((d) => d.name === item.name) ?? null
}

/** True when a line is a combo deal (spans several stations). */
export function isCombo(item) {
  const id = String(item?.id ?? '')
  return Boolean(comboById[id] || COMBOS.some((c) => id.startsWith(c.id))) && !STATIONS.includes(item?.station)
}

/** Which KDS station cooks this line. */
export function stationOf(item) {
  if (item?.station && STATIONS.includes(item.station)) return item.station
  return dishFor(item)?.station ?? 'Curry'
}

/** Expand combo lines into their dishes and make sure every line has a station. */
export function normalizeItems(items) {
  if (!Array.isArray(items)) return []
  const out = []
  items.forEach((it, i) => {
    if (!it) return
    const comboId = String(it.id ?? '')
    const combo = comboById[comboId] ?? COMBOS.find((c) => comboId.startsWith(c.id))
    if (combo && !STATIONS.includes(it.station)) {
      combo.items.forEach((dishId) => {
        const d = byId[dishId]
        if (!d) return
        out.push({ key: `${i}-${dishId}`, id: dishId, name: d.name, qty: it.qty ?? 1, station: d.station, note: combo.name })
      })
      return
    }
    out.push({ ...it, key: `${i}-${it.id ?? it.name}`, qty: it.qty ?? 1, name: it.name ?? dishFor(it)?.name ?? 'Item', station: stationOf(it) })
  })
  return out
}

/** Group normalized lines by station → { Tandoor: [...], Curry: [...] } (only stations with items). */
export function splitByStation(items) {
  const parts = {}
  for (const it of items) {
    ;(parts[it.station] ??= []).push(it)
  }
  return parts
}

export function portionLabel(p) {
  if (p == null || p === '') return null
  if (typeof p === 'object') return p.label ?? null
  const hit = PORTIONS.find((x) => x.id === p || x.label === p)
  return hit ? hit.label : String(p)
}

export function spiceLabel(s) {
  if (s == null || s === '') return null
  if (typeof s === 'number') return SPICE_LEVELS[s] ?? null
  return String(s)
}

/** Human-readable modifiers for a line: spice level, portion, combo name. */
export function modifiersOf(item) {
  const mods = []
  const spice = spiceLabel(item.spice)
  if (spice) mods.push({ kind: 'spice', label: spice })
  const portion = portionLabel(item.portion)
  if (portion) mods.push({ kind: 'portion', label: portion })
  // Combos arrive split into dishes, each tagged with `combo: '<combo name>'`.
  const combo = item.combo ?? item.note
  if (combo) mods.push({ kind: 'note', label: combo })
  return mods
}

export function fmtOrderId(id) {
  const s = String(id ?? '')
  return s.startsWith('#') ? s : `#${s}`
}

export function itemsTotal(items) {
  return (items ?? []).reduce((sum, it) => sum + (Number(it.price) || 0) * (it.qty ?? 1), 0)
}

export function itemCount(items) {
  return (items ?? []).reduce((n, it) => n + (it.qty ?? 1), 0)
}

/** mm:ss for a number of seconds. */
export function mmss(sec) {
  const s = Math.max(0, Math.round(sec))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

// ------------------------------------------------------------------
// Seed data
// ------------------------------------------------------------------

function line(id, qty, extra = {}) {
  const d = byId[id]
  const mult = PORTIONS.find((p) => p.id === extra.portion)?.mult ?? 1
  return { id, name: d.name, qty, station: d.station, price: Math.round(d.price * mult), ...extra }
}

function order(id, table, items, placedSec, dispatchedSec) {
  return {
    id,
    table,
    items,
    total: itemsTotal(items),
    placedAt: ago(placedSec),
    dispatchedAt: dispatchedSec == null ? null : ago(dispatchedSec),
  }
}

export const SEED_ORDERS = {
  o1038: order(
    '#1038',
    'T2',
    [line('chicken-tikka', 1, { spice: 'Hot' }), line('garlic-naan', 2), line('dal-makhani', 1, { portion: 'regular' })],
    13 * 60 + 5,
    11 * 60 + 20,
  ),
  o1039: order(
    '#1039',
    'T7',
    [
      line('tandoori-prawns', 1, { spice: 'Medium' }),
      line('fish-moilee', 1, { spice: 'Hot', portion: 'large' }),
      line('nimbu-soda', 2),
      line('masala-chai', 1),
    ],
    8 * 60 + 5,
    6 * 60 + 40,
  ),
  o1041: order(
    '#1041',
    'T8',
    [
      line('butter-chicken', 1, { spice: 'Medium', portion: 'large' }),
      line('dal-makhani', 1, { portion: 'regular' }),
      line('laccha-paratha', 2),
      line('mango-lassi', 2),
    ],
    3 * 60 + 10,
    1 * 60 + 50,
  ),
  o1042: order(
    '#1042',
    'T3',
    [
      line('paneer-tikka', 2, { spice: 'Hot', portion: 'regular' }),
      line('gobi-65', 1, { spice: 'Fiery', portion: 'half' }),
      line('garlic-naan', 3),
      line('masala-chai', 2),
    ],
    48,
  ),
}

/** T5's in-progress dinner (#1040) — the same seed WhileYouWait and Checkout show. */
const t5 = makeSeedT5Order(T0)
SEED_ORDERS.o1040 = {
  id: t5.id,
  table: t5.table,
  items: t5.items,
  total: t5.total,
  placedAt: t5.placedAt,
  dispatchedAt: t5.dispatchedAt,
}

/** Orders already on the kitchen screens at page load, oldest dispatch first. */
export const SEED_KITCHEN = [SEED_ORDERS.o1038, SEED_ORDERS.o1039, SEED_ORDERS.o1040, SEED_ORDERS.o1041]

export const SEED_HELP = { key: 'T9:Water', table: 'T9', type: 'Water', at: ago(40) }

/** Floor plan shared by the staff map and the ops heatmap: 9 of 12 tables occupied (T5 = the #1040 demo dinner). */
export const FLOOR = [
  { id: 'T1', seats: 2, status: 'eating', spend: 1480 },
  { id: 'T2', seats: 4, status: 'kitchen', spend: 1150 },
  { id: 'T3', seats: 4, status: 'ordering', spend: 1222 },
  { id: 'T4', seats: 2, status: 'free', spend: 0 },
  { id: 'T5', seats: 4, status: 'kitchen', spend: t5.total },
  { id: 'T6', seats: 6, status: 'eating', spend: 2980 },
  { id: 'T7', seats: 4, status: 'kitchen', spend: 1830 },
  { id: 'T8', seats: 6, status: 'kitchen', spend: 3420 },
  { id: 'T9', seats: 2, status: 'eating', spend: 760 },
  { id: 'T10', seats: 4, status: 'free', spend: 0 },
  { id: 'T11', seats: 6, status: 'paying', spend: 2860 },
  { id: 'T12', seats: 2, status: 'free', spend: 0 },
]
