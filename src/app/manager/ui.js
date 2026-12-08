// Class strings and icons for the manager view (full static strings for Tailwind).

import { Banknote, CreditCard, Flame, Landmark, QrCode, Smartphone, CupSoda, Soup } from 'lucide-react'

/** Order pipeline stages (metrics.orderPipeline ids). */
export const PIPELINE_META = {
  awaiting: { label: 'Waiting to send', short: 'To send', tile: 'bg-saffron-50 ring-saffron-200', text: 'text-saffron-700', cls: 'bg-saffron-50 text-saffron-700 ring-saffron-200' },
  kitchen: { label: 'In the kitchen', short: 'Cooking', tile: 'bg-tomato-50 ring-tomato-200', text: 'text-tomato-700', cls: 'bg-tomato-50 text-tomato-700 ring-tomato-200' },
  ready: { label: 'Ready to serve', short: 'Ready', tile: 'bg-basil-50 ring-basil-200', text: 'text-basil-700', cls: 'bg-basil-50 text-basil-700 ring-basil-200' },
  served: { label: 'Served today', short: 'Served', tile: 'bg-plum-50 ring-plum-200', text: 'text-plum-700', cls: 'bg-plum-50 text-plum-700 ring-plum-200' },
}

/** Kitchen station icons. */
export const STATION_ICON = { Tandoor: Flame, Curry: Soup, Drinks: CupSoda }

/** Dish states in the station load bars: fill color + words (never color alone). */
export const LOAD_PARTS = [
  { key: 'cooking', label: 'Cooking', fill: 'bg-tomato-500' },
  { key: 'queued', label: 'Queued', fill: 'bg-ink-400' },
  { key: 'ready', label: 'Ready at the pass', fill: 'bg-basil-500' },
]

/** Payment method icons. */
export const METHOD_ICON = { cash: Banknote, bank: Landmark, card: CreditCard, apple: Smartphone, google: QrCode }
