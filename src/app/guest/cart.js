// Cart helpers (pure).

let n = 0
export const newLineId = () => `c${Date.now().toString(36)}${n++}`

/** Same dish + portion + spice (or same combo) → merge quantities. Reward lines never merge (one free item each). */
export const sameLine = (a, b) =>
  a.kind !== 'reward' &&
  a.kind === b.kind &&
  a.dishId === b.dishId &&
  a.comboId === b.comboId &&
  a.portion === b.portion &&
  a.spice === b.spice

export const cartCount = (cart) => cart.reduce((s, l) => s + l.qty, 0)
export const cartTotal = (cart) => cart.reduce((s, l) => s + l.unit * l.qty, 0)
