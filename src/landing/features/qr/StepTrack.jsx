import { Check } from 'lucide-react'
// Raised clay discs. Gradients start at the -600 shade so white digits/ticks stay ≥4.5:1 everywhere.
const DISC_DONE =
  'bg-linear-to-b from-basil-600 to-basil-700 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_3px_0_#134a2a,0_10px_18px_-8px_rgb(35_130_74/0.6)]'
const DISC_ACTIVE =
  'bg-linear-to-b from-tomato-600 to-tomato-700 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_3px_0_var(--color-tomato-800),0_10px_18px_-8px_rgb(211_64_26/0.6)]'

/**
 * Numbered progress track synced to a demo (raised clay discs on a rail).
 *   current  – index of the active step (earlier steps show as done)
 *   complete – every step done
 */
export default function StepTrack({ steps, current = 0, complete = false, label, className = '' }) {
  return (
    <ol aria-label={label} className={`grid ${steps.length === 4 ? 'grid-cols-4' : 'grid-cols-3'} ${className}`}>
      {steps.map((step, i) => {
        const done = complete || i < current
        const active = !complete && i === current
        return (
          <li key={step} aria-current={active ? 'step' : undefined} className="relative flex min-w-0 flex-col items-center px-1 text-center">
            {i > 0 && (
              <span
                aria-hidden="true"
                className={`absolute top-[18px] right-1/2 h-1 w-full -translate-y-1/2 rounded-full transition-colors duration-500 ${
                  done || active ? 'bg-basil-500' : 'bg-ink-900/10'
                }`}
              />
            )}
            <span
              aria-hidden="true"
              className={`relative grid size-9 place-items-center rounded-full font-gmono text-sm font-bold transition duration-300 ${
                done ? DISC_DONE : active ? `${DISC_ACTIVE} scale-110` : 'bg-white text-ink-500 shadow-clay ring-1 ring-line-strong'
              }`}
            >
              {done ? <Check className="size-4" strokeWidth={3} /> : i + 1}
            </span>
            <span className={`mt-2.5 text-xs leading-snug font-bold ${active || done ? 'text-ink-900' : 'text-ink-500'}`}>
              <span className="sr-only">{`Step ${i + 1}${done ? ', done' : active ? ', current' : ''}: `}</span>
              {step}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
