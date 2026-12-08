import { Star } from 'lucide-react'
import { TINTS } from '../../../lib/tints.js'
import { useCountUp, usePop } from '../../../lib/motion.js'
import { useDelta } from './playHooks.js'

/** Pulsing green "Live" marker. */
export function LiveDot({ label = 'Live', className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-widest text-basil-700 uppercase ${className}`}>
      <span className="relative flex size-2" aria-hidden="true">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-basil-500 opacity-60 motion-reduce:hidden" />
        <span className="relative inline-flex size-2 rounded-full bg-basil-500" />
      </span>
      {label}
    </span>
  )
}

/** Round avatar with initials in a tint (decorative: the row names the person). */
export function Avatar({ initials, tint = 'ocean' }) {
  return (
    <span className={`grid size-9 shrink-0 place-items-center rounded-full text-xs font-extrabold ${TINTS[tint].solid}`} aria-hidden="true">
      {initials}
    </span>
  )
}

/** "+10" chip that pops in after a score goes up (decorative). */
export function DeltaChip({ delta }) {
  if (!delta) return null
  return (
    <span
      key={delta.key}
      className="mono animate-pop-in rounded-full bg-basil-50 px-1.5 py-0.5 text-[10px] font-bold text-basil-700 ring-1 ring-basil-200"
      aria-hidden="true"
    >
      +{delta.diff}
    </span>
  )
}

/** A score that counts up and pops when it rises. */
export function LiveScore({ value, className = '' }) {
  const delta = useDelta(value)
  const ref = usePop(delta?.key)
  const shown = useCountUp(value)
  return (
    <span className="flex shrink-0 items-center gap-1.5">
      <DeltaChip delta={delta} />
      <span ref={ref} className={`mono inline-block font-bold text-ink-900 ${className}`}>
        {shown}
        <span className="sr-only"> game points</span>
      </span>
    </span>
  )
}

/** This phone's running game score (not loyalty points). */
export function MyScore({ points }) {
  const delta = useDelta(points)
  const ref = usePop(delta?.key)
  const shown = useCountUp(points)
  return (
    <p className="flex shrink-0 items-center gap-2">
      <span className="text-[11px] font-bold text-ink-500">Your game score</span>
      <span ref={ref} className="mono inline-flex items-center gap-1 rounded-full bg-plum-50 px-2.5 py-1 text-xs font-bold text-plum-700 ring-1 ring-plum-200">
        <Star className="size-3 fill-current" aria-hidden="true" />
        {shown}
      </span>
    </p>
  )
}
