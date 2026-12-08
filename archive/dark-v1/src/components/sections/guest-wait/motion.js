import { useEffect, useRef, useState } from 'react'

export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/** Eases a displayed number toward `target` (jumps straight there with reduced motion). */
export function useCountUp(target, duration = 700) {
  const [value, setValue] = useState(target)
  const current = useRef(target)
  const animate = !prefersReducedMotion() && typeof requestAnimationFrame !== 'undefined'
  useEffect(() => {
    const from = current.current
    if (!animate) {
      current.current = target
      return
    }
    if (from === target) return
    let raf = 0
    const start = performance.now()
    const step = (t) => {
      const p = Math.min(1, (t - start) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      const v = Math.round(from + (target - from) * eased)
      current.current = v
      setValue(v)
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target, duration, animate])
  // With reduced motion the number simply jumps — derived during render, no extra state update.
  return animate ? value : target
}

/** Returns a ref; the element gets a quick "pop" whenever `trigger` changes to a truthy value. */
export function usePop(trigger) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!trigger || !el || typeof el.animate !== 'function' || prefersReducedMotion()) return
    const anim = el.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }],
      { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' },
    )
    return () => anim.cancel()
  }, [trigger])
  return ref
}
