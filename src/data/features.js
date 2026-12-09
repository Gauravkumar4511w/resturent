// The ten diner features, in page order. Used by the nav, the feature
// overview and each feature section's number — keep ids in sync with the
// <section id> of each feature. `act` groups them into the page's three acts
// (see src/landing/data/acts.js).

import { BellRing, Gamepad2, Gift, QrCode, Search, SlidersHorizontal, Star, Timer, Wallet, Wifi } from 'lucide-react'

export const FEATURES = [
  {
    id: 'qr',
    act: 'order',
    n: '01',
    title: 'Table QR ordering',
    short: 'Scan the code on the table and the menu opens in the browser, already linked to your table. Nothing to install.',
    icon: QrCode,
    tint: 'tomato',
  },
  {
    id: 'menu',
    act: 'order',
    n: '02',
    title: 'Menu search & categories',
    short: 'Search any dish by name, or flip between Starters, Mains, Breads and Drinks.',
    icon: Search,
    tint: 'saffron',
  },
  {
    id: 'customize',
    act: 'order',
    n: '03',
    title: 'Dish info & customization',
    short: 'See allergen warnings, set the spice level, pick Half or Full and add combo deals before you order.',
    icon: SlidersHorizontal,
    tint: 'basil',
  },
  {
    id: 'tracking',
    act: 'wait',
    n: '04',
    title: 'Live order tracking',
    short: 'Watch your order go from Ordered to Cooking to Ready, with a countdown to when it lands.',
    icon: Timer,
    tint: 'ocean',
  },
  {
    id: 'wifi',
    act: 'wait',
    n: '05',
    title: 'Guest WiFi access',
    short: 'The network name and password sit right on the order screen. Copy them with one tap.',
    icon: Wifi,
    tint: 'plum',
  },
  {
    id: 'rewards',
    act: 'wait',
    n: '06',
    title: 'Loyalty rewards & points',
    short: 'Every meal earns points toward rewards and free items.',
    icon: Gift,
    tint: 'saffron',
  },
  {
    id: 'games',
    act: 'wait',
    n: '07',
    title: 'While-you-wait mini-games',
    short: 'Play with the people at your table, or take on the tables around you, while the kitchen cooks.',
    icon: Gamepad2,
    tint: 'tomato',
  },
  {
    id: 'service',
    act: 'settle',
    n: '08',
    title: 'One-tap waiter call',
    short: 'Call a waiter, or ask for water, napkins or the bill, in a single tap.',
    icon: BellRing,
    tint: 'basil',
  },
  {
    id: 'pay',
    act: 'settle',
    n: '09',
    title: 'Bill splitting & tipping',
    short: 'Split the bill, choose a tip and pay at the table with Cash, Bank Transfer, Card, Apple Pay or Google Pay.',
    icon: Wallet,
    tint: 'ocean',
  },
  {
    id: 'receipt',
    act: 'settle',
    n: '10',
    title: 'Digital receipt & rating',
    short: 'An itemized receipt lands in your inbox, and rating the meal takes one tap.',
    icon: Star,
    tint: 'plum',
  },
]

export const featureById = Object.fromEntries(FEATURES.map((f) => [f.id, f]))

/** Top-level nav (desktop). The mobile menu lists every feature too. */
export const NAV_LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#act-order', label: 'Order' },
  { href: '#act-wait', label: 'Wait' },
  { href: '#act-settle', label: 'Pay' },
  { href: '#restaurants', label: 'For restaurants' },
]
