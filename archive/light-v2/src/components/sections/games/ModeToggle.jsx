import { useRef } from 'react'

/**
 * Two-way segmented control (radiogroup). Arrow keys move the choice, like
 * native radio buttons; only the checked option is in the tab order.
 * An option may carry `badge: { count, label }`, e.g. an open challenge.
 */
export default function ModeToggle({ ref, value, onChange, options, labelledBy, className = '' }) {
  const refs = useRef({})

  function onKeyDown(e) {
    const i = options.findIndex((o) => o.id === value)
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const next = options[(i + step + options.length) % options.length]
    onChange(next.id)
    refs.current[next.id]?.focus()
  }

  return (
    <div
      ref={ref}
      role="radiogroup"
      aria-labelledby={labelledBy}
      onKeyDown={onKeyDown}
      className={`grid grid-cols-2 gap-1 rounded-full bg-paper-2 p-1 ring-1 ring-line ${className}`}
    >
      {options.map((o) => {
        const on = o.id === value
        const Icon = o.icon
        return (
          <button
            key={o.id}
            ref={(el) => {
              refs.current[o.id] = el
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.id)}
            className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-2 py-2.5 text-[13px] font-bold whitespace-nowrap transition sm:px-4 sm:text-sm ${
              on ? 'bg-ink-900 text-white shadow-soft' : 'text-ink-700 hover:bg-white hover:text-ink-900'
            }`}
          >
            {Icon && <Icon className="hidden size-4 sm:block" aria-hidden="true" />}
            {o.label}
            {o.badge && (
              <span className="mono grid size-4 shrink-0 place-items-center rounded-full bg-plum-600 text-[9px] font-bold text-white sm:size-5 sm:text-[10px]">
                <span aria-hidden="true">{o.badge.count}</span>
                <span className="sr-only">, {o.badge.label}</span>
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
