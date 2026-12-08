// Numbers and decoration for the Loyalty rewards card.

import { LOYALTY, formatINR } from '../../../data/menu.js'
import { ORDER_SUBTOTAL } from '../../../data/table.js'

export const START_BALANCE = LOYALTY.balance
/** Tonight's order earns ₹2,454 × 0.1 = 245 points. */
export const TONIGHT_POINTS = Math.round(ORDER_SUBTOTAL * LOYALTY.pointsPerRupee)
/** "1 point for every ₹10" */
export const EARN_RULE = `1 point for every ${formatINR(1 / LOYALTY.pointsPerRupee)}`
export const REWARDS = LOYALTY.rewards
export const TOP_POINTS = REWARDS[REWARDS.length - 1].points

/** First reward not yet reached and not already redeemed, or null. */
export const nextRewardFor = (points, redeemed = {}) => REWARDS.find((r) => points < r.points && !redeemed[r.points]) ?? null

/** Rewards crossed when the balance goes from `before` to `after`. */
export const newlyUnlocked = (before, after) => REWARDS.filter((r) => before < r.points && after >= r.points)

export const fmtPoints = (n) => Math.round(n).toLocaleString('en-IN')

// Confetti pieces for the "points added" burst. The stamp sits at the card's
// top-right corner, so pieces fan out left, up and down (95°–285°, screen
// coordinates) and never push past the right edge of a 360px phone.
// Full static class strings so Tailwind sees them.
const COLORS = ['bg-tomato-500', 'bg-saffron-400', 'bg-basil-500', 'bg-ocean-500', 'bg-plum-500']
const SHAPES = ['size-2 rounded-full', 'h-2.5 w-1.5 rounded-sm', 'size-2 rotate-45 rounded-[2px]']
const FROM = (95 * Math.PI) / 180
const SPAN = (190 * Math.PI) / 180

export const BURST = Array.from({ length: 16 }, (_, i) => {
  const angle = FROM + (i / 15) * SPAN
  const dist = i % 2 ? 62 : 92
  return {
    dx: Math.round(Math.cos(angle) * dist),
    dy: Math.round(Math.sin(angle) * dist),
    rot: (i % 3) * 140 - 140,
    delay: (i % 4) * 30,
    cls: `${SHAPES[i % SHAPES.length]} ${COLORS[i % COLORS.length]}`,
  }
})
