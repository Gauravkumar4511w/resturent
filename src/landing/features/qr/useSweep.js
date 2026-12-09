import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../../../lib/motion.js'

/**
 * Sweeps an absolutely positioned line from top to bottom of its parent while
 * `active` (Web Animations API, so no global keyframes are needed). Never runs
 * with reduced motion. Returns a ref for the line element.
 */
export function useSweep(active, duration = 850) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!active || !el || typeof el.animate !== 'function' || prefersReducedMotion()) return
    const anim = el.animate([{ top: '0%' }, { top: 'calc(100% - 3px)' }], {
      duration,
      iterations: Infinity,
      direction: 'alternate',
      easing: 'ease-in-out',
    })
    return () => anim.cancel()
  }, [active, duration])
  return ref
}
