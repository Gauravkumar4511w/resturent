import { Flame } from 'lucide-react'
import { modifiersOf } from './orderUtils.js'

const TONES = {
  cream: {
    spice: 'bg-ember-500/12 text-ember-700 ring-1 ring-ember-500/25',
    portion: 'bg-char-900/[0.06] text-char-700 ring-1 ring-char-900/10',
    note: 'text-char-500 italic',
  },
  dark: {
    spice: 'bg-ember-500/15 text-ember-300 ring-1 ring-ember-500/30',
    portion: 'bg-white/[0.06] text-cream-200/85 ring-1 ring-white/10',
    note: 'text-cream-200/55 italic',
  },
}

/** Spice / portion / combo modifiers for an order line, as small inline tags. */
export function Modifiers({ item, tone = 'cream', className = '' }) {
  const mods = modifiersOf(item)
  if (!mods.length) return null
  const t = TONES[tone] ?? TONES.cream
  return (
    <span className={`flex flex-wrap gap-1 ${className}`}>
      {mods.map((m) => (
        <span
          key={m.kind}
          className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-px text-[10px] leading-4 font-semibold ${t[m.kind]}`}
        >
          {m.kind === 'spice' && <Flame className="size-2.5" aria-hidden="true" />}
          {m.kind === 'spice' && <span className="sr-only">Spice: </span>}
          {m.label}
        </span>
      ))}
    </span>
  )
}
