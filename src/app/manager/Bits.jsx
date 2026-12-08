import { Star } from 'lucide-react'

/** Dashboard card: heading row (icon, title, subtitle, optional action) + body. */
export function Card({ id, title, subtitle, icon: Icon, tint = 'bg-paper-2 text-ink-700', action, className = '', bodyClassName = '', children }) {
  const hid = `${id}-h`
  return (
    <section aria-labelledby={hid} className={`card flex min-w-0 flex-col p-4 sm:p-5 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <div className="flex min-w-0 items-center gap-3">
          {Icon && (
            <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${tint}`}>
              <Icon className="size-[18px]" aria-hidden="true" />
            </span>
          )}
          <div className="min-w-0">
            <h2 id={hid} className="font-display text-base leading-tight font-bold tracking-tight text-ink-900 sm:text-lg">
              {title}
            </h2>
            {subtitle && <p className="mt-0.5 text-xs text-ink-500">{subtitle}</p>}
          </div>
        </div>
        {action}
      </div>
      <div className={`@container mt-4 min-h-0 flex-1 ${bodyClassName}`}>{children}</div>
    </section>
  )
}

/** Small dark table tag, e.g. T5. */
export function TableChip({ id, className = '' }) {
  if (!id) return null
  return <span className={`inline-flex shrink-0 items-center rounded-md bg-ink-900 px-1.5 py-0.5 font-mono text-[11px] leading-none font-bold text-white ${className}`}>{id}</span>
}

/** Thin meter: a fill on a lighter track of the same hue. Decorative — always pair with the number in text. */
export function Meter({ value, max, fill = 'bg-ocean-500', track = 'bg-ocean-100', className = 'h-2' }) {
  const w = max > 0 ? Math.min(100, (value / max) * 100) : 0
  return (
    <div className={`overflow-hidden rounded-full ${track} ${className}`} aria-hidden="true">
      <div className={`h-full rounded-full ${fill} transition-[width] duration-500`} style={{ width: `${w}%` }} />
    </div>
  )
}

/** Five stars filled to `value` (0–5). Decorative — give the number in text alongside. */
export function Stars({ value, className = 'size-4' }) {
  const w = Math.max(0, Math.min(100, (value / 5) * 100))
  return (
    <span className="relative inline-flex shrink-0" aria-hidden="true">
      <span className="flex text-ink-300">
        {[0, 1, 2, 3, 4].map((i) => (
          <Star key={i} className={className} strokeWidth={1.8} />
        ))}
      </span>
      <span className="absolute inset-y-0 left-0 flex overflow-hidden text-saffron-500" style={{ width: `${w}%` }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <Star key={i} className={`${className} shrink-0`} fill="currentColor" strokeWidth={1.8} />
        ))}
      </span>
    </span>
  )
}

/** Friendly empty state inside a card. */
export function Empty({ icon: Icon, title, children }) {
  return (
    <div className="grid place-items-center rounded-2xl bg-paper-2/60 px-4 py-7 text-center ring-1 ring-line">
      {Icon && <Icon className="size-5 text-ink-500" aria-hidden="true" />}
      <p className="mt-2 text-sm font-bold text-ink-900">{title}</p>
      {children && <p className="mt-1 max-w-xs text-xs text-ink-500">{children}</p>}
    </div>
  )
}
