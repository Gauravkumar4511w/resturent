// This phone's cart, kept in localStorage per device (`embertable-android-cart:<device>`), so it
// survives reloads and every showcase phone has its own. The maths lives in cart.js.
//
// const cart = useCart()            { lines, note }
// addToCart(line) · changeQty(line, qty) · removeFromCart(line) · setCartNote(text)
// emptyCart() — clears it, giving back points for any free reward that was never ordered.
// openCart()  — ask the customer shell to open the cart sheet from anywhere.

import { useSyncExternalStore } from 'react'
import { DEVICE_ID } from '../../device.js'
import { refundReward } from '../../store/actions.js'
import { EMPTY_CART, addLine, removeLine, setLineQty } from './cart.js'

export const CART_KEY = `embertable-android-cart:${DEVICE_ID}`
export const OPEN_CART_EVENT = 'embertable:open-cart'

const listeners = new Set()

function read() {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(CART_KEY) : null
    const c = raw ? JSON.parse(raw) : null
    return c && Array.isArray(c.lines) ? { lines: c.lines, note: typeof c.note === 'string' ? c.note : '' } : EMPTY_CART
  } catch {
    return EMPTY_CART
  }
}

let cart = read()

function commit(next) {
  cart = next
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(next))
  } catch {
    /* storage blocked — keep it in memory */
  }
  listeners.forEach((l) => l())
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== CART_KEY) return
    cart = read()
    listeners.forEach((l) => l())
  })
}

const subscribe = (l) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
export const getCart = () => cart

export function useCart() {
  return useSyncExternalStore(subscribe, getCart, getCart)
}

export function addToCart(line) {
  commit(addLine(cart, line))
}

function refund(line) {
  if (line.kind === 'reward' && line.memberId) refundReward(line.memberId, { points: line.points, label: line.reward })
}

export function removeFromCart(line) {
  refund(line)
  commit(removeLine(cart, line.id))
}

export function changeQty(line, qty) {
  if (qty <= 0) removeFromCart(line)
  else commit(setLineQty(cart, line.id, qty))
}

export function setCartNote(note) {
  commit({ ...cart, note: String(note).slice(0, 200) })
}

/** Drop the given lines (after ordering them) — or everything, refunding unordered rewards. */
export function emptyCart({ ordered = null } = {}) {
  const keep = ordered ? new Set(ordered.map((l) => l.id)) : new Set()
  cart.lines.filter((l) => !keep.has(l.id)).forEach(refund)
  commit(EMPTY_CART)
}

export function openCart() {
  window.dispatchEvent(new CustomEvent(OPEN_CART_EVENT))
}
