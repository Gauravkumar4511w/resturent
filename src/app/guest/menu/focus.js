// Focus helpers for when the element a keyboard user was on disappears
// (welcome gate closes, the cart empties, an order is placed).

import { useEffect, useState } from 'react'

/** Move focus to the current guest screen's <h1> (rendered by GuestHeader). */
export function focusMainHeading() {
  const h = document.querySelector('#guest-main h1')
  if (!h) return
  if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1')
  h.focus({ preventScroll: true })
}

/** Run after React has committed the current event's updates. */
export const afterRender = (fn) => setTimeout(fn, 0)

/** `value`, but only after it has stopped changing for `ms` (for polite announcements). */
export function useDebounced(value, ms = 450) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return v
}
