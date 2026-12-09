// Section-local hooks for the game room.

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../../../lib/motion.js'

/** True while the element is on screen. Used to pause timers when the section scrolls away. */
export function useInView(ref, rootMargin = '80px 0px') {
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined')
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, rootMargin])
  return inView
}

/**
 * FLIP re-order animation for list rows. Call with a key that changes when the
 * order changes; spread `ref={register(id)}` on each row. Rows slide from their
 * old slot to the new one (skipped with reduced motion).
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

/** Plays a Web Animations keyframe list on an element (no-op with reduced motion). */
export function play(el, keyframes, options) {
  if (!el || typeof el.animate !== 'function' || prefersReducedMotion()) return null
  return el.animate(keyframes, { easing: 'cubic-bezier(.2,.8,.2,1)', ...options })
}

/** Returns a ref; the element plays `keyframes` once when it mounts (skipped with reduced motion). */
export function useEnter(keyframes, options) {
  const ref = useRef(null)
  const spec = useRef({ keyframes, options })
  useEffect(() => {
    const anim = play(ref.current, spec.current.keyframes, spec.current.options)
    return () => anim?.cancel()
  }, [])
  return ref
}
