// Layout + data for the feature overview bento grid and the journey strip.

import { QrCode, Star, Timer, UtensilsCrossed, Wallet } from 'lucide-react'
import { MENU } from '../../../data/menu.js'
import { GUESTS, ORDER_SUBTOTAL, TAX_RATE } from '../../../data/table.js'

/**
 * Bento layout per feature id. Spans are full static class strings.
 *   sm (2 cols):  qr(2) | menu customize | tracking wifi | rewards games | service pay | receipt(2)
 *   lg (4 cols):  qr(2×2) menu(2) / customize tracking / wifi rewards games(2) / service pay(2) receipt
 * size: 'big' | 'wide' | 'small' — controls heading size and mini-visual placement.
 * soft: use the feature's tint wash instead of a white card.
 */
export const TILE_LAYOUT = {
  qr: { span: 'sm:col-span-2 lg:row-span-2', size: 'big', soft: true },
  menu: { span: 'lg:col-span-2', size: 'wide', soft: false },
  customize: { span: '', size: 'small', soft: false },
  tracking: { span: '', size: 'small', soft: false },
  wifi: { span: '', size: 'small', soft: false },
  rewards: { span: '', size: 'small', soft: false },
  games: { span: 'lg:col-span-2', size: 'wide', soft: true },
  service: { span: '', size: 'small', soft: false },
  pay: { span: 'lg:col-span-2', size: 'wide', soft: true },
  receipt: { span: 'sm:col-span-2 lg:col-span-1', size: 'small', soft: false },
}

/** Scan → Order → Wait → Pay → Rate. Each step jumps to the section that shows it. */
export const JOURNEY = [
  { label: 'Scan', note: 'the table QR', href: '#qr', icon: QrCode, tint: 'tomato' },
  { label: 'Order', note: 'from the menu', href: '#menu', icon: UtensilsCrossed, tint: 'saffron' },
  { label: 'Wait', note: 'track, play, relax', href: '#tracking', icon: Timer, tint: 'ocean' },
  { label: 'Pay', note: 'split and tip', href: '#pay', icon: Wallet, tint: 'basil' },
  { label: 'Rate', note: 'in one tap', href: '#receipt', icon: Star, tint: 'plum' },
]

/** Menu mini-visual: a search for "tikka" and what it finds. */
export const MENU_QUERY = 'tikka'
export const MENU_RESULTS = MENU.filter((d) => d.name.toLowerCase().includes(MENU_QUERY))

/** Pay mini-visual: T5's bill with 5% tax and a 10% tip (₹2,822), split four ways. */
export const DEMO_TIP_PCT = 10
const BILL_TOTAL = Math.round(ORDER_SUBTOTAL * (1 + TAX_RATE + DEMO_TIP_PCT / 100))
const BASE_SHARE = Math.floor(BILL_TOTAL / GUESTS.length)
const LEFTOVER = BILL_TOTAL - BASE_SHARE * GUESTS.length
/** One share per guest, in GUESTS order; the leftover rupees go to the first guests (706/706/705/705). */
export const SPLIT_SHARES = GUESTS.map((_, i) => BASE_SHARE + (i < LEFTOVER ? 1 : 0))
