import { useEffect, useRef } from 'react'
import { BURST } from './loyalty.js'

/**
 * One-shot confetti burst from the centre of its positioned parent.
 * Re-mount (change `key`) to play it again. Callers skip it with reduced motion.
 * fill: 'backwards' — once done, pieces drop back to their resting opacity-0,
 * untransformed state, so nothing lingers off-screen to widen the page.
 */
export default function Burst({ className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const anims = Array.from(el.children).map((piece, i) => {
      const p = BURST[i]
      if (!p || typeof piece.animate !== 'function') return null
      return piece.animate(
        [
          { transform: 'translate(0, 0) scale(0.3)', opacity: 1 },
          { transform: `translate(${p.dx}px, ${p.dy}px) rotate(${p.rot}deg) scale(1)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${Math.round(p.dx * 1.2)}px, ${Math.round(p.dy * 1.2) + 30}px) rotate(${p.rot * 1.6}deg) scale(0.8)`, opacity: 0 },
        ],
        { duration: 950, delay: p.delay, easing: 'cubic-bezier(.15,.75,.3,1)', fill: 'backwards' },
      )
    })
    return () => anims.forEach((a) => a?.cancel())
  }, [])
  return (
    <span ref={ref} aria-hidden="true" className={`pointer-events-none absolute top-1/2 left-1/2 ${className}`}>
      {BURST.map((p, i) => (
        <span key={i} className={`absolute -top-1 -left-1 opacity-0 ${p.cls}`} />
      ))}
    </span>
  )
}
