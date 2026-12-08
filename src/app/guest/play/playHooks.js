// Hooks and DOM helpers for the guest "Play while you wait" screen.

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../../../lib/motion.js'
import { useStore } from '../../store/store.js'
import { toast } from '../../ui/toast.js'
import { CHALLENGE_BONUS, gameLabel, tableLabel } from './playData.js'

/**
 * FLIP re-order animation for list rows. Pass a key that changes when the order
 * changes; spread `ref={register(id)}` on each row (the list needs `relative`).
 * Rows slide from their old slot to the new one; skipped with reduced motion.
 */
export function useFlip(orderKey) {
  const nodes = useRef(new Map())
  const tops = useRef(new Map())
  useLayoutEffect(() => {
    const reduce = prefersReducedMotion()
    nodes.current.forEach((el, key) => {
      const top = el.offsetTop
      const prev = tops.current.get(key)
      tops.current.set(key, top)
      if (reduce || prev == null || prev === top || typeof el.animate !== 'function') return
      el.animate([{ transform: `translateY(${prev - top}px)` }, { transform: 'translateY(0)' }], {
        duration: 520,
        easing: 'cubic-bezier(.2,.8,.2,1)',
      })
    })
  }, [orderKey])
  return (key) => (el) => {
    if (el) nodes.current.set(key, el)
    else nodes.current.delete(key)
  }
}

/**
 * Briefly remembers how much a number just went up: { diff, key } for ~2.5 s
 * after each increase, else null. Drives "+10" chips and score pops.
 */
export function useDelta(value, ms = 2600) {
  const [delta, setDelta] = useState(null)
  const prev = useRef(value)
  useEffect(() => {
    const diff = value - prev.current
    prev.current = value
    if (diff <= 0) {
      if (diff < 0) setDelta(null)
      return
    }
    setDelta({ diff, key: Date.now() })
    const t = setTimeout(() => setDelta(null), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return delta
}

/* -------------------------------------------------------- challenge alerts */

// Shared by every caller in this tab, so a challenge is only announced once
// even if the hook is mounted in more than one place.
const lastStatus = new Map() // challenge id → status this tab last saw
const playedHere = new Set() // challenges this phone accepted

/** Note that this phone took the challenge (its result shows in the game, not as a toast). */
export const markPlayedHere = (id) => playedHere.add(id)

/**
 * Toasts when another table challenges this table ("Table 7 challenged you to
 * Spice Trivia"), and when another phone at this table wins or loses one.
 * Safe to mount from the guest shell as well as the Play screen.
 */
export function useChallengeAlerts(table) {
  const challenges = useStore((s) => s.games.challenges)
  useEffect(() => {
    const now = Date.now()
    for (const c of challenges) {
      if (c.to !== table) continue
      const prev = lastStatus.get(c.id)
      lastStatus.set(c.id, c.status)
      if (prev === c.status) continue
      const game = c.gameLabel ?? gameLabel(c.game)
      if (prev === undefined) {
        if (c.status === 'open' && now - c.at < 20_000) toast(`${tableLabel(c.from)} challenged you to ${game}`, { ms: 4500 })
      } else if (prev === 'accepted' && !playedHere.has(c.id)) {
        if (c.status === 'won') toast(`Your table beat ${tableLabel(c.from)} at ${game}: +${CHALLENGE_BONUS}`, { tone: 'success', ms: 4000 })
        if (c.status === 'lost') toast(`${tableLabel(c.from)} won their ${game} challenge`, { ms: 4000 })
      }
    }
  }, [challenges, table])
}

/* ------------------------------------------------------------ DOM helpers */

/**
 * Focus an element without letting it hide under the sticky header or the tab
 * bar: scrolls it to the middle only when it isn't comfortably in view.
 */
export function focusInView(el) {
  if (!el) return
  el.focus({ preventScroll: true })
  const r = el.getBoundingClientRect()
  if (r.top < 190 || r.bottom > window.innerHeight - 150) {
    el.scrollIntoView({ block: 'center', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }
}

/** Copy text to the clipboard (falls back to execCommand on plain-http LAN demos). */
export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* fall through to the fallback */
  }
  const active = document.activeElement
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.top = '0'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  } catch {
    return false
  } finally {
    if (active && typeof active.focus === 'function') active.focus({ preventScroll: true })
  }
}
