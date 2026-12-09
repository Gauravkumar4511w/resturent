import { useLayoutEffect, useRef } from 'react'

const STEPS = 12

/**
 * A request "ticket" that flies from the guest phone to the staff tablet along a 3D arc:
 * it rises toward the viewer (translateZ) at the top of the arc, spins once and lands on T5.
 * Coordinates are px relative to the flight layer. Decorative (the queue is the real info).
 */
export default function Flight({ flight, duration, onDone }) {
  const ref = useRef(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || typeof el.animate !== 'function') {
      onDone(flight.id)
      return
    }
    const { from, to } = flight
    const dx = to.x - from.x
    const dy = to.y - from.y
    const lift = Math.min(160, 50 + Math.hypot(dx, dy) * 0.22)
    const frames = []
    for (let i = 0; i <= STEPS; i += 1) {
      const t = i / STEPS
      const arc = Math.sin(Math.PI * t)
      const x = from.x + dx * t
      const y = from.y + dy * t - lift * arc
      frames.push({
        offset: t,
        opacity: t === 0 ? 0 : t >= 0.95 ? 0 : 1,
        transform: `translate3d(${x}px, ${y}px, ${170 * arc}px) translate(-50%, -50%) rotateY(${360 * t}deg) rotateZ(${-14 * arc}deg) scale(${1 - 0.25 * (t > 0.8 ? (t - 0.8) / 0.2 : 0)})`,
      })
    }
    const anim = el.animate(frames, { duration, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'forwards' })
    anim.onfinish = () => onDone(flight.id)
    return () => {
      anim.onfinish = null
      anim.cancel()
    }
  }, [flight, duration, onDone])

  return (
    <span ref={ref} className="absolute top-0 left-0 opacity-0 will-change-transform">
      <span className="glass flex items-center gap-1.5 rounded-2xl py-1.5 pr-3 pl-2 text-ink-900">
        <span className="text-lg leading-none">{flight.emoji}</span>
        <span className="gmono text-[11px] font-bold">T5</span>
      </span>
    </span>
  )
}
