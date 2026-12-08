import { Check } from 'lucide-react'

/**
 * Numbered progress strip synced to a demo.
 * current  – index of the active step (steps before it show as done)
 * complete – every step done (e.g. the menu has opened)
 */
export default function Steps({ steps, current = 0, complete = false, label, className = '' }) {
  return (
    <ol aria-label={label} className={`flex items-start ${className}`}>
      {steps.map((step, i) => {
        const done = complete || i < current
        const active = !complete && i === current
        const lineIn = i === 0 ? 'invisible' : done || active ? 'bg-basil-500' : 'bg-line-strong'
        const lineOut = i === steps.length - 1 ? 'invisible' : done ? 'bg-basil-500' : 'bg-line-strong'
        return (
          <li key={step} aria-current={active ? 'step' : undefined} className="flex min-w-0 flex-1 flex-col items-center text-center">
            <span className="flex w-full items-center" aria-hidden="true">
              <span className={`h-0.5 flex-1 rounded-full transition-colors duration-500 ${lineIn}`} />
              <span
                className={`mono mx-1.5 grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold transition duration-300 ${
                  done
                    ? 'bg-basil-600 text-white'
                    : active
                      ? 'bg-tomato-600 text-white ring-4 ring-tomato-100'
                      : 'bg-white text-ink-500 ring-1 ring-line-strong'
                }`}
              >
                {done ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
              </span>
              <span className={`h-0.5 flex-1 rounded-full transition-colors duration-500 ${lineOut}`} />
            </span>
            <span className={`mt-2 px-1 text-xs leading-snug font-bold ${active || done ? 'text-ink-900' : 'text-ink-500'}`}>
              <span className="sr-only">{`Step ${i + 1}${done ? ', done' : ''}: `}</span>
              {step}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
