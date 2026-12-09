// Headlines, leads and bullet points for the waiter-call, pay and receipt sections.

import { BellRing, CheckCheck, GlassWater, Mail, Percent, ReceiptText, Split, Star, Wallet } from 'lucide-react'

export const WAITER_COPY = {
  title: 'Need something? One tap and Ravi knows.',
  lead: 'No waving across the room. Call a waiter, or ask for water, napkins or the bill, from the menu you already have open. The request lands on the staff tablet straight away.',
  points: [
    {
      icon: BellRing,
      title: 'Call a waiter in one tap',
      text: 'One big button on the table screen. No hand in the air, no trying to catch anyone’s eye.',
    },
    {
      icon: GlassWater,
      title: 'Quick requests',
      text: 'Water, napkins, the bill or extra cutlery. Staff know what to bring before they walk over.',
    },
    {
      icon: CheckCheck,
      title: 'See that it landed',
      text: 'Sent, seen, on the way. Each step shows on your phone with the time.',
    },
  ],
}

export const PAY_COPY = {
  title: 'Split it, tip, pay. Right at the table.',
  lead: 'Nobody waits for the bill folder or the card machine. Each guest pays their share from their own phone, and the table settles itself.',
  points: [
    {
      icon: Split,
      title: 'Split it your way',
      text: 'Pay the whole bill, split it equally, or pay for what you ordered. Shared plates are divided evenly.',
    },
    {
      icon: Percent,
      title: 'Tip in one tap',
      text: 'Pick 0 to 20%. The tip is split the same way as the bill.',
    },
    {
      icon: Wallet,
      title: 'Five ways to pay',
      text: 'Cash, Bank Transfer, Card, Apple Pay or Google Pay. No waiting for the card machine.',
    },
  ],
}

export const RECEIPT_COPY = {
  title: 'Receipt in your inbox. Rating in one tap.',
  lead: 'Once the table is paid, an itemized receipt goes to any email you give. Then one tap tells the kitchen how the meal was.',
  points: [
    {
      icon: ReceiptText,
      title: 'Itemized, not just a total',
      text: 'Every dish with quantity and price, plus GST, tip, payment method, table and order number.',
    },
    {
      icon: Mail,
      title: 'Sent by email',
      text: 'Type an address and it’s there. Easy to find later, handy for expenses.',
    },
    {
      icon: Star,
      title: 'One-tap rating',
      text: 'Tap a star and it’s saved. Add a quick tag if you like, or change your mind.',
    },
  ],
}
