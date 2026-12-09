import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../../../lib/motion.js'

/**
 * When `key` changes, the [data-flip] children of the returned ref's element flip
 * down into place in 3D (staggered), like cards dealt onto the screen.
 * Skipped on first render and with reduced motion.
 */
export function useFlipIn(key) {
  const ref = useRef(null)
  const prev = useRef(key)
  useEffect(() => {
    if (prev.current === key) return
    prev.current = key
    const root = ref.current
    if (!root || typeof root.animate !== 'function' || prefersReducedMotion()) return
    const items = [...root.querySelectorAll('[data-flip]')].slice(0, 7)
    const anims = items.map((el, i) =>
      el.animate(
        [
          { opacity: 0, transform: 'perspective(700px) rotateX(-70deg) translateY(-8px)' },
          { opacity: 1, transform: 'perspective(700px) rotateX(0deg) translateY(0)' },
        ],
        { duration: 560, delay: i * 50, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' },
      ),
    )
    return () => anims.forEach((a) => a.cancel())
  }, [key])
  return ref
}
