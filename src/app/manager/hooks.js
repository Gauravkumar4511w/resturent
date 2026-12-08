import { useEffect, useState } from 'react'
import { useCountUp } from '../../lib/motion.js'

/**
 * Count a number up from zero on first paint, then ease to each new value.
 * (useCountUp starts at its first target, so feed it 0 until the page has painted.)
 * Reduced motion: the number is shown straight away.
 */
export function useCountUpFromZero(target, duration = 900) {
  const [painted, setPainted] = useState(false)
  useEffect(() => {
    const raf = requestAnimationFrame(() => setPainted(true))
    return () => cancelAnimationFrame(raf)
  }, [])
  return useCountUp(painted ? target : 0, duration)
}
