// Demo timeline for T5's order #1040 (used by the tracking demo and the
// order-status strip on the WiFi phone). Times are seconds after the order
// was placed. Pure logic: no React, no three.js.

import { ChefHat, ConciergeBell, ReceiptText } from 'lucide-react'
import { byId } from '../../../data/menu.js'
import { ORDER_ETA_MIN, ORDER_ITEMS } from '../../../data/table.js'

/** The kitchen picks the ticket up 90 s after the order is placed. */
export const COOK_AT = 90
/** Whole order ready = the ETA (18 min). */
export const READY_AT = ORDER_ETA_MIN * 60

/** Clock time the order was placed: 9:23 pm, so 18 min later it is ready at 9:41. */
const PLACED_AT = 21 * 3600 + 23 * 60

export const STAGES = [
  { id: 'ordered', label: 'Ordered', icon: ReceiptText, at: 0 },
  { id: 'cooking', label: 'Cooking', icon: ChefHat, at: COOK_AT },
  { id: 'ready', label: 'Ready', icon: ConciergeBell, at: READY_AT },
]

/** Index into STAGES for a point on the timeline. */
export function stageIndexAt(elapsed) {
  if (elapsed >= READY_AT) return 2
  if (elapsed >= COOK_AT) return 1
  return 0
}

/** Seconds after placing when each dish is plated. Drinks come out first. */
const ITEM_READY_AT = {
  'mango-lassi': 300,
  'masala-chai': 390,
  'paneer-tikka': 600,
  'dal-makhani': 750,
  'malai-kofta': 870,
  'garlic-naan': 960,
  'butter-chicken': 1020,
  'veg-biryani': READY_AT,
}

const STATION_LABEL = { Tandoor: 'Tandoor', Curry: 'Curry station', Drinks: 'Bar' }

/** ORDER_ITEMS plus when each one is ready and which station makes it,
 *  in the order they come out, so the list turns green from the top down. */
export const TRACKED_ITEMS = ORDER_ITEMS.map((item) => ({
  ...item,
  readyAt: ITEM_READY_AT[item.id] ?? READY_AT,
  station: STATION_LABEL[byId[item.id]?.station] ?? 'Kitchen',
})).sort((a, b) => a.readyAt - b.readyAt)

/** 'waiting' | 'cooking' | 'ready' for one item at a point on the timeline. */
export function itemStatusAt(item, elapsed) {
  if (elapsed >= item.readyAt) return 'ready'
  if (elapsed >= COOK_AT) return 'cooking'
  return 'waiting'
}

/** 754 → "12:34" (rounds up, so the countdown never shows 00:00 early). */
export function mmss(seconds) {
  const s = Math.max(0, Math.ceil(seconds))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

/** 754 → "12 minutes 34 seconds" (for screen readers). */
export function spokenDuration(seconds) {
  const s = Math.max(0, Math.ceil(seconds))
  const m = Math.floor(s / 60)
  const r = s % 60
  const mins = `${m} minute${m === 1 ? '' : 's'}`
  return r ? `${mins} ${r} second${r === 1 ? '' : 's'}` : mins
}

/** Seconds after placing → "9:24 pm". */
export function clockAt(seconds) {
  const total = PLACED_AT + Math.floor(seconds)
  const h24 = Math.floor(total / 3600) % 24
  const m = Math.floor((total % 3600) / 60)
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h12}:${String(m).padStart(2, '0')} ${h24 < 12 ? 'am' : 'pm'}`
}

/** What the order screen says (and screen readers hear) at each stage. */
export const STAGE_MESSAGES = [
  { title: 'Order sent to the kitchen', text: 'A chef will pick up your ticket in a moment.' },
  { title: 'The kitchen is cooking', text: 'Drinks come out first. Each dish turns green when it is plated.' },
  { title: 'Your food is on its way to Table 5', text: 'Your server is bringing it out now. Enjoy your meal.' },
]

/** Where each stage jump lands on the timeline (the 3D steps and "Next stage"). */
export const STAGE_JUMP = [0, COOK_AT, READY_AT]
