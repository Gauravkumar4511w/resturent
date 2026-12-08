// The one T5 dinner every section tells the story of before a visitor
// places their own order. Shape = ORDER_PLACED payload (+ dispatchedAt).
//
// Order-id scheme used across the page (strings, always with '#'):
//   #1038 T2 · #1039 T7 · #1040 T5 (this seed) · #1041 T8 · #1042 T3
//   #1043 hero / how-it-works animation · #1044+ live orders placed in the guest demo

import { byId } from './menu.js'

export const SEED_T5_ID = '#1040'
export const SEED_T5_TABLE = 'T5'

const SEED_LINES = [
  { id: 'paneer-tikka', qty: 1, spice: 'Medium', portion: 'Regular' },
  { id: 'butter-chicken', qty: 1, spice: 'Hot', portion: 'Regular' },
  { id: 'dal-makhani', qty: 1, portion: 'Regular' },
  { id: 'garlic-naan', qty: 2, portion: 'Regular' },
  { id: 'mango-lassi', qty: 1, portion: 'Regular' },
  { id: 'masala-chai', qty: 1, portion: 'Regular' },
]

/** T5's in-progress order: placed ~4 min ago, dispatched ~3.5 min ago, now cooking. */
export function makeSeedT5Order(now = Date.now()) {
  const items = SEED_LINES.map((l) => {
    const d = byId[l.id]
    const item = { id: d.id, name: d.name, qty: l.qty, station: d.station, portion: l.portion, price: d.price }
    if (l.spice) item.spice = l.spice
    return item
  })
  const total = items.reduce((s, i) => s + i.price * i.qty, 0) // ₹1,450
  return {
    id: SEED_T5_ID,
    table: SEED_T5_TABLE,
    items,
    total,
    placedAt: now - 250_000,
    dispatchedAt: now - 210_000,
    stage: 'cooking',
    seeded: true,
  }
}
