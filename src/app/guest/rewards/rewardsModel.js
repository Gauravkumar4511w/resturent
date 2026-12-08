// Pure helpers for the guest Rewards screen. Every reward is a free dish that
// goes into the cart at ₹0.

import { LOYALTY, byId, formatINR } from '../../../data/menu.js'
import { fmtTime } from '../../store/selectors.js'

export const REWARDS = LOYALTY.rewards
export const TOP_POINTS = REWARDS[REWARDS.length - 1].points
export const DEMO_PHONE = '90000 00000'

/** "1 point for every ₹10 you pay at the table" */
export const EARN_RULE = `1 point for every ${formatINR(1 / LOYALTY.pointsPerRupee)} you pay at the table`

/** Points a bill payment earns (mirrors the store's earn(): floor(rupees / 10)). */
export const pointsFor = (rupees) => Math.floor(Math.max(0, rupees) * LOYALTY.pointsPerRupee)

export const fmtPoints = (n) => Math.round(n).toLocaleString('en-IN')

// Older data had no dishId on rewards; fall back by label so nothing breaks.
const FALLBACK_DISH = [
  [/chai/i, 'masala-chai'],
  [/dessert/i, 'gulab-jamun'],
  [/butter chicken/i, 'butter-chicken'],
]

/** The dish a reward puts in the cart for free (from reward.dishId), or null. */
export function rewardDish(reward) {
  const id = reward.dishId ?? FALLBACK_DISH.find(([re]) => re.test(reward.label))?.[1]
  return (id && byId[id]) || null
}

/**
 * ₹0 cart line for a redeemed reward. memberId + rewardPoints let the cart
 * give the points back (refundReward) if the guest removes the line.
 */
export function rewardCartLine(reward, memberId) {
  const dish = rewardDish(reward)
  return { kind: 'reward', dishId: dish.id, name: dish.name, emoji: dish.emoji, qty: 1, unit: 0, reward: reward.label, memberId, rewardPoints: reward.points }
}

/** First reward the balance has not reached yet, or null. */
export const nextReward = (points) => REWARDS.find((r) => points < r.points) ?? null

/** Position along the whole ladder, as a CSS width. */
export const ladderPct = (points) => `${Math.min(100, Math.max(0, (points / TOP_POINTS) * 100))}%`

/** Normalize a typed phone number to 10 digits ('' if it isn't one). */
export function cleanPhone(raw) {
  let d = String(raw).replace(/\D/g, '')
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2)
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1)
  return d.length === 10 ? d : ''
}

/** '9000000000' → '90000 00000' */
export const prettyPhone = (digits) => `${digits.slice(0, 5)} ${digits.slice(5)}`

/** History entry → readable line. `payments` resolves 'Paid P12' to the table and amount. */
export function historyText(entry, payments) {
  const m = /^Paid (P\d+)$/.exec(entry.reason)
  if (m) {
    const p = payments[m[1]]
    return p ? `Paid at Table ${p.table.slice(1)} · ${formatINR(p.amount)}` : 'Paid a bill'
  }
  if (entry.delta < 0) return `Redeemed: ${entry.reason}`
  return entry.reason
}

/** 'Today 9:41 pm' or '29 Nov' */
export function historyWhen(at, now) {
  const d = new Date(at)
  const today = new Date(now)
  if (d.toDateString() === today.toDateString()) return `Today ${fmtTime(at)}`
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}
