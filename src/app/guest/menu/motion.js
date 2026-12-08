import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../../../lib/motion.js'

/**
 * Returns a ref; the element gets a quick "pop" when `value` goes up after the
 * first render (not on mount, so re-mounted rows and tabs stay still).
 */
export function usePopOnIncrease(value) {
  const ref = useRef(null)
  const prev = useRef(value)
  useEffect(() => {
    if (prev.current === value) return
    const grew = value > prev.current
    prev.current = value
    const el = ref.current
    if (!grew || !el || typeof el.animate !== 'function' || prefersReducedMotion()) return
    const anim = el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], {
      duration: 480,
      easing: 'cubic-bezier(.2,.8,.2,1)',
    })
    return () => anim.cancel()
  }, [value])
  return ref
}
