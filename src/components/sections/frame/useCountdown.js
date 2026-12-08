import { useEffect, useState } from 'react'
import { prefersReducedMotion } from '../../../lib/motion.js'

/**
 * Seconds left of a countdown that starts at `startSeconds` when the component mounts.
 * Ticks once a second and stops at 0. With reduced motion it stays still at the start value.
 */
export function useCountdown(startSeconds) {
  const [live] = useState(() => !prefersReducedMotion())
  const [end] = useState(() => Date.now() + startSeconds * 1000)
  const [now, setNow] = useState(() => Date.now())
  const left = live ? Math.max(0, Math.ceil((end - now) / 1000)) : startSeconds
  const done = left === 0

  useEffect(() => {
    if (!live || done) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [live, done])

  return left
}

/** 372 → "06:12" */
export const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
