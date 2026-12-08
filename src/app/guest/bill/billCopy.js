// Copy, constants and shared class strings for the guest Bill screen.
// Full static class strings only, so Tailwind v4 can see them.

import { PAYMENT_METHODS, TIP_PRESETS } from '../../../data/menu.js'
import { STAFF } from '../../store/seed.js'

/** The waiter who collects cash at the table. */
export const COLLECTOR = STAFF[0]

export const SPLIT_MODES = [
  { value: 'full', label: 'Pay all' },
  { value: 'equal', label: 'Split equally' },
  { value: 'items', label: 'By item' },
]

export const TIP_OPTIONS = TIP_PRESETS.map((p) => ({ value: p, label: p === 0 ? 'No tip' : `${p}%` }))
export const METHOD_OPTIONS = PAYMENT_METHODS.map((m) => ({ value: m.id, label: m.label }))

/** Lines shown before "Show all N items". */
export const COLLAPSED_LINES = 4

/** How long the demo "processes" a card / wallet payment (ms). */
export const PROCESSING_MS = 1200

/**
 * Per-method copy.
 *   sub:     one line under the method name
 *   cta:     pay-button text, e.g. cta('₹1,050') → 'Pay ₹1,050 by card'
 *   working: shown while a card / wallet payment processes
 */
export const METHOD_INFO = {
  cash: {
    sub: `${COLLECTOR} collects it at your table`,
    cta: (a) => `Pay ${a} in cash`,
    working: '',
  },
  bank: {
    sub: 'Account details and a reference to copy',
    cta: (a) => `Pay ${a} by bank transfer`,
    working: '',
  },
  card: {
    sub: 'Demo card ending 4242',
    cta: (a) => `Pay ${a} by card`,
    working: 'Paying by card…',
  },
  apple: {
    sub: 'Confirm on your device',
    cta: (a) => `Pay ${a} with Apple Pay`,
    working: 'Waiting for Apple Pay…',
  },
  google: {
    sub: 'UPI · confirm on your device',
    cta: (a) => `Pay ${a} with Google Pay`,
    working: 'Waiting for Google Pay…',
  },
}

/** Methods that stay "waiting for staff" until someone confirms them in the staff console. */
export const isManual = (method) => method === 'cash' || method === 'bank'

/** Obviously fictional transfer details (demo only). */
export const BANK_DETAILS = [
  { label: 'Payee', value: 'Spice Route Kitchen' },
  { label: 'Bank', value: 'Demo Bank (not real)' },
  { label: 'Account no.', value: '0000 0000 2026', copy: '000000002026' },
  { label: 'IFSC', value: 'DEMO0000001', copy: 'DEMO0000001' },
]

/** How table companions pay when you tap "Priya pays" (demo). Anyone else pays by card. */
export const COMPANION_METHOD = { Priya: 'google', Arjun: 'cash', Sam: 'card' }
export const COMPANION_TIP_PCT = 10

export const RATING_WORDS = ['', 'Poor', 'Not great', 'Okay', 'Good', 'Loved it']
export const RATING_TAGS = ['Great food', 'Fast service', 'Friendly staff', 'Good value']

export const RECEIPT_FROM = 'receipts@spice-route.example'

/* ---------------------------------------------------------------- classes */

/** Focus ring for a <label> wrapping a visually hidden radio. */
export const FOCUS_RING_WITHIN =
  'has-[:focus-visible]:outline-[2.5px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-tomato-500'

/** Small uppercase label used for sub-headings. */
export const MINI_LABEL = 'font-mono text-[11px] font-bold tracking-[0.14em] text-ink-500 uppercase'

/** A section card on the white guest screen. */
export const CARD = 'rounded-3xl bg-white p-4 ring-1 ring-line shadow-soft'

/** Section heading inside a card. */
export const CARD_TITLE = 'font-display text-lg leading-tight font-bold tracking-tight text-ink-900'

export const PILL_OUTLINE =
  'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-ink-900 ring-1 ring-line-strong transition hover:bg-paper-2 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50'
export const PILL_GHOST =
  'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-paper-2 px-3 py-1.5 text-xs font-bold text-ink-700 transition hover:bg-line hover:text-ink-900 active:scale-[0.98]'
export const LINK_BTN = 'cursor-pointer rounded-md text-[13px] font-bold text-ocean-700 underline-offset-2 hover:underline'
