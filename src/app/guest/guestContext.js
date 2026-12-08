import { createContext, useContext } from 'react'

/**
 * Everything a guest screen needs about "this phone at this table".
 *
 *   const g = useGuest()
 *   g.table        'T5'
 *   g.stateKey     changes when the demo is reset — include it in any sessionStorage key
 *   g.sessionId    current table session id (shared by every phone at the table)
 *   g.session      the session object from the store ({ guests, status, openedAt, … })
 *   g.me           { guestId, name }      — this phone's guest
 *   g.setName(n)   rename this guest (updates the table everywhere)
 *   g.cart         [{ lineId, kind: 'dish'|'combo'|'reward', dishId?, comboId?, name, emoji, qty, unit, portion?, spice?, reward? }]
 *   g.addToCart(line)            adds (merges identical dish/portion/spice lines)
 *   g.setQty(lineId, qty)        qty 0 removes
 *   g.removeLine(lineId) · g.clearCart()
 *   g.cartCount · g.cartTotal    (rupees)
 *   g.memberId · g.setMemberId(id)   rewards account linked to this phone (or null)
 *   g.tab · g.setTab('menu'|'order'|'play'|'rewards'|'bill')
 */
export const GuestContext = createContext(null)

export function useGuest() {
  const ctx = useContext(GuestContext)
  if (!ctx) throw new Error('useGuest must be used inside <GuestApp>')
  return ctx
}

export const GUEST_TABS = ['menu', 'order', 'play', 'rewards', 'bill']
