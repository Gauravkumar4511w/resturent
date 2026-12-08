// Data for the hero: quick facts, the guest-app quick actions and the floating cards.

import { BellRing, Gamepad2, Gift, Globe, LayoutGrid, Smartphone, Swords, UtensilsCrossed, Wallet, Wifi } from 'lucide-react'
import { LOYALTY, RESTAURANT } from '../../../data/menu.js'
import { ORDER_ETA_MIN, ORDER_SUBTOTAL } from '../../../data/table.js'

export const HERO_FACTS = [
  { icon: Smartphone, label: 'No app install' },
  { icon: Globe, label: 'Works in any phone browser' },
  { icon: LayoutGrid, label: '10 diner features' },
]

/** Quick actions on the guest-app home screen. Each one jumps to its section. */
export const QUICK_ACTIONS = [
  { label: 'Menu', href: '#menu', icon: UtensilsCrossed, tint: 'saffron' },
  { label: 'Call waiter', href: '#service', icon: BellRing, tint: 'basil' },
  { label: 'WiFi', href: '#wifi', icon: Wifi, tint: 'plum' },
  { label: 'Games', href: '#games', icon: Gamepad2, tint: 'tomato' },
  { label: 'Rewards', href: '#rewards', icon: Gift, tint: 'saffron' },
  { label: 'Pay the bill', href: '#pay', icon: Wallet, tint: 'ocean' },
]

/** Hero order card: Butter Chicken, cooking, 06:12 left of an 18-minute estimate. */
export const HERO_ORDER = {
  dish: 'Butter Chicken',
  emoji: '🍛',
  more: 7,
  startSeconds: 6 * 60 + 12,
  totalSeconds: ORDER_ETA_MIN * 60,
}

const POINTS_TONIGHT = Math.round(ORDER_SUBTOTAL * LOYALTY.pointsPerRupee)

/**
 * Floating notification cards around the phone. `pos` holds full static class
 * strings (Tailwind only sees complete class names). `delay` staggers the float.
 */
export const FLOATERS = [
  {
    id: 'points',
    icon: Gift,
    tint: 'saffron',
    title: `+${POINTS_TONIGHT} points`,
    sub: "On tonight's meal",
    pos: '-left-6 top-[14%]',
    delay: '0s',
  },
  {
    id: 'wifi',
    icon: Wifi,
    tint: 'plum',
    title: 'WiFi password copied',
    sub: RESTAURANT.wifi.ssid,
    pos: '-right-6 top-[33%]',
    delay: '-1.6s',
  },
  {
    id: 'water',
    icon: BellRing,
    tint: 'basil',
    title: 'Water on the way',
    sub: 'Your waiter saw it',
    pos: '-left-6 top-[58%]',
    delay: '-3.1s',
  },
  {
    id: 'game',
    icon: Swords,
    tint: 'tomato',
    title: 'Table 7 challenged you',
    sub: 'to Spice Trivia',
    pos: '-right-6 bottom-[10%]',
    delay: '-4.4s',
  },
]
