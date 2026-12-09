// Data for the "For restaurants" section: kitchen tickets, Table 7's new order,
// the manager's figures and the tech strip. All figures are fictional.
// (The floor map lives in floor.js, which the 3D scene also reads.)

import { Atom, Database, Palette, Server, Zap } from 'lucide-react'
import { byId } from '../../../data/menu.js'
import { ORDER_ID, ORDER_ITEMS } from '../../../data/table.js'

export const STATIONS = ['Tandoor', 'Curry', 'Drinks']

/** Splits an order into one ticket per kitchen station. */
const toTickets = ({ table, order, lines, startedAgo }) =>
  STATIONS.map((station) => ({
    key: `${table}-${station}`,
    table,
    order,
    station,
    startedAgo,
    items: lines
      .filter((l) => byId[l.id].station === station)
      .map((l) => ({ name: byId[l.id].name, qty: l.qty, note: l.portion === 'Half' ? 'Half' : '' })),
  })).filter((t) => t.items.length > 0)

/** Table 5's order, already in the kitchen for 6:40, one ticket per station. */
export const T5_TICKETS = toTickets({ table: 'T5', order: ORDER_ID, lines: ORDER_ITEMS, startedAgo: 6 * 60 + 40 })

/** Table 7's new order, waiting on the staff console until someone sends it to the kitchen. */
const T7_LINES = [
  { id: 'chicken-tikka', qty: 1 },
  { id: 'gobi-65', qty: 1 },
  { id: 'nimbu-soda', qty: 2 },
]
export const T7_ORDER = {
  table: 'T7',
  order: '#1041',
  count: T7_LINES.reduce((n, l) => n + l.qty, 0),
  total: T7_LINES.reduce((s, l) => s + byId[l.id].price * l.qty, 0),
}
export const T7_TICKETS = toTickets({ table: 'T7', order: T7_ORDER.order, lines: T7_LINES, startedAgo: 0 })

/** Manager view: today's figures before Table 7's order is sent. */
export const MANAGER = {
  tables: 12,
  occupied: 9,
  orders: 47,
  revenue: 46280,
  /** Revenue per hour, 3 pm to 9 pm (₹), summing to `revenue`. The last bar is the current hour (9:41 pm). */
  hourly: [2100, 2900, 4100, 6800, 9400, 12600, 8380],
  hours: ['3p', '4p', '5p', '6p', '7p', '8p', '9p'],
  /** Top of the chart scale (₹). */
  chartMax: 14000,
}

/** The stack. `tint` picks the clay icon tile; `key` highlights the real-time layer. */
export const TECH = [
  { name: 'React', role: 'Guest app and every staff screen', icon: Atom, tint: 'ocean' },
  { name: 'Tailwind CSS', role: 'One light, consistent design system', icon: Palette, tint: 'plum' },
  { name: 'Node.js + Express', role: 'API for menus, orders and tables', icon: Server, tint: 'basil' },
  { name: 'Socket.IO WebSockets', role: 'Instant sync across every screen', icon: Zap, tint: 'tomato', key: true },
  { name: 'MongoDB', role: 'Menus, orders, guests and points', icon: Database, tint: 'saffron' },
]
