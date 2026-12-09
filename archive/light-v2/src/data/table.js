// The one dinner every section tells the story of: four guests at table T5.
// Read-only for section builders — put section-specific data in your own folder.

import { byId } from './menu.js'

export const TABLE = { id: 'T5', number: 5, label: 'Table 5', seats: 4 }

/** Guests at the table. `tint` is one of the ui.jsx TINTS keys. */
export const GUESTS = [
  { id: 'you', name: 'You', initials: 'YO', tint: 'tomato' },
  { id: 'priya', name: 'Priya', initials: 'PR', tint: 'saffron' },
  { id: 'arjun', name: 'Arjun', initials: 'AR', tint: 'basil' },
  { id: 'sam', name: 'Sam', initials: 'SA', tint: 'ocean' },
]

/** Other tables in the restaurant (for table-vs-table games, staff views). */
export const OTHER_TABLES = ['T2', 'T3', 'T7', 'T8', 'T11']

export const ORDER_ID = '#1040'
export const ORDER_ETA_MIN = 18 // estimated minutes from order to ready

// guest: who ordered it ('shared' = split across everyone).
const LINES = [
  { id: 'paneer-tikka', qty: 1, portion: 'Full', spice: 'Medium', guest: 'shared' },
  { id: 'butter-chicken', qty: 1, portion: 'Full', spice: 'Hot', guest: 'you' },
  { id: 'malai-kofta', qty: 1, portion: 'Full', spice: 'Mild', guest: 'priya' },
  { id: 'dal-makhani', qty: 1, portion: 'Half', guest: 'arjun' },
  { id: 'veg-biryani', qty: 1, portion: 'Full', spice: 'Medium', guest: 'sam' },
  { id: 'garlic-naan', qty: 4, portion: 'Full', guest: 'shared' },
  { id: 'mango-lassi', qty: 2, portion: 'Full', guest: 'shared' },
  { id: 'masala-chai', qty: 2, portion: 'Full', guest: 'shared' },
]

/**
 * T5's order as line items: { id, name, emoji, qty, portion, spice?, guest, unit, total }.
 * `unit` respects the Half portion (60% of Full).
 */
export const ORDER_ITEMS = LINES.map((l) => {
  const d = byId[l.id]
  const unit = Math.round(d.price * (l.portion === 'Half' ? 0.6 : 1))
  return { ...l, name: d.name, emoji: d.emoji, unit, total: unit * l.qty }
})

export const ORDER_SUBTOTAL = ORDER_ITEMS.reduce((s, i) => s + i.total, 0)
export const TAX_RATE = 0.05 // 5% GST
