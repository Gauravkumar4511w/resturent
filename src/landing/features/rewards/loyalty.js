// Numbers for the loyalty demo (pure logic: no React, no three.js).
// Shared by the rewards card and its WebGL coin scene.

import { LOYALTY, formatINR } from '../../../data/menu.js'
import { ORDER_SUBTOTAL } from '../../../data/table.js'

export const START_BALANCE = LOYALTY.balance
/** Tonight's order earns ₹2,454 × 0.1 = 245 points. */
export const MEAL_POINTS = Math.round(ORDER_SUBTOTAL * LOYALTY.pointsPerRupee)
/** "1 point for every ₹10" */
export const EARN_RULE = `1 point for every ${formatINR(1 / LOYALTY.pointsPerRupee)}`
export const REWARDS = LOYALTY.rewards
export const TOP_POINTS = REWARDS[REWARDS.length - 1].points

/** First reward not yet reached and not already redeemed, or null. */
export const nextRewardFor = (points, redeemed = {}) => REWARDS.find((r) => points < r.points && !redeemed[r.points]) ?? null

/**
 * More dinners can be added while some reward is still out of reach (not unlocked, not redeemed),
 * so every reward can always be reached, even after redeeming. The balance therefore never goes
 * past TOP_POINTS + MEAL_POINTS (2,244), which keeps the coin stacks under MAX_COINS.
 */
export const canEarn = (points, redeemed = {}) => nextRewardFor(points, redeemed) !== null

/** Rewards crossed when the balance goes from `before` to `after`. */
export const newlyUnlocked = (before, after) => REWARDS.filter((r) => before < r.points && after >= r.points)

/** 'locked' | 'unlocked' | 'redeemed' for each reward. */
export const rewardStates = (points, redeemed = {}) =>
  REWARDS.map((r) => (redeemed[r.points] ? 'redeemed' : points >= r.points ? 'unlocked' : 'locked'))

export const fmtPoints = (n) => Math.round(n).toLocaleString('en-IN')

/** The 3D scene shows one coin per 50 points, on two stacks (max balance 2,244 → 45 coins). */
export const POINTS_PER_COIN = 50
export const COIN_STACKS = 2
export const MAX_COINS = 50
export const coinsFor = (points) => Math.max(0, Math.min(MAX_COINS, Math.round(points / POINTS_PER_COIN)))
