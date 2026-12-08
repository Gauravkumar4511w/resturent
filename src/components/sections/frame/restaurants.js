// Data for the "For restaurants" section: the floor map, kitchen tickets,
// manager figures and the tech strip. All figures are fictional.

import { Atom, CreditCard, Database, Mail, Palette, QrCode, Server, Zap } from 'lucide-react'
import { byId } from '../../../data/menu.js'
import { ORDER_ID, ORDER_ITEMS } from '../../../data/table.js'

export const STATIONS = ['Tandoor', 'Curry', 'Drinks']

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

/** Table 5's order, already in the kitchen for 6:40, split into one ticket per station. */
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

/**
 * Floor map tiles. `state` drives the look; T5 and T7 change when staff act.
 * Class strings are full and static so Tailwind generates them.
 */
export const TABLE_STATES = {
  free: { label: 'Free', cls: 'bg-white ring-line', text: 'text-ink-500' },
  eating: { label: 'Eating', cls: 'bg-white ring-line-strong', text: 'text-ink-700' },
  request: { label: 'Water ×4', cls: 'bg-tomato-50 ring-tomato-200', text: 'text-tomato-700' },
  coming: { label: 'On the way', cls: 'bg-basil-50 ring-basil-200', text: 'text-basil-700' },
  new: { label: 'New order', cls: 'bg-ocean-50 ring-ocean-200', text: 'text-ocean-700' },
  kitchen: { label: 'In kitchen', cls: 'bg-saffron-50 ring-saffron-200', text: 'text-saffron-700' },
  paying: { label: 'Paying', cls: 'bg-plum-50 ring-plum-200', text: 'text-plum-700' },
}

export const FLOOR = [
  { id: 'T2', state: 'eating' },
  { id: 'T3', state: 'free' },
  { id: 'T5', state: 'request' },
  { id: 'T7', state: 'new' },
  { id: 'T8', state: 'paying' },
  { id: 'T11', state: 'eating' },
]

/** Manager view: today's figures before Table 7's order is sent. */
export const MANAGER = {
  tables: 12,
  occupied: 9,
  orders: 47,
  revenue: 46280,
  /** Revenue per hour, 3 pm to 9 pm (₹), summing to `revenue`. The last bar is the current hour (it's 9:41 pm). */
  hourly: [2100, 2900, 4100, 6800, 9400, 12600, 8380],
  hours: ['3p', '4p', '5p', '6p', '7p', '8p', '9p'],
  /** Top of the chart scale (₹). */
  chartMax: 14000,
}

export const TECH = [
  { name: 'React', role: 'Guest app and every staff screen', icon: Atom },
  { name: 'Tailwind CSS', role: 'One light, consistent design system', icon: Palette },
  { name: 'Node.js + Express', role: 'API for menus, orders and tables', icon: Server },
  { name: 'Socket.IO WebSockets', role: 'Instant sync across every screen', icon: Zap, key: true },
  { name: 'MongoDB', role: 'Menus, orders, guests and points', icon: Database },
  { name: 'QR URL routing', code: '?table=T5', role: 'ties each code to its table', icon: QrCode },
  { name: 'Payment gateway', role: 'UPI and cards, paid at the table', icon: CreditCard },
  { name: 'Transactional email', role: 'Itemized receipts to the inbox', icon: Mail },
]
