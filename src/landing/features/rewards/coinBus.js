// Tiny mailbox between the rewards card (React) and its lazily loaded WebGL
// coin scene. The card publishes the balance; the scene reads it every frame
// (or on invalidate() when it renders still frames under reduced motion).
// No three.js in here, so the main bundle stays light.

import { START_BALANCE, rewardStates } from './loyalty.js'

export const coinBus = {
  points: START_BALANCE,
  /** 'locked' | 'unlocked' | 'redeemed' per reward */
  rewards: rewardStates(START_BALANCE),
  /** Set by the scene while it is mounted: re-renders one frame. */
  invalidate: null,
}

export function publishCoins(points, rewards) {
  coinBus.points = points
  coinBus.rewards = rewards
  coinBus.invalidate?.()
}
