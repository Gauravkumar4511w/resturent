// Small accessible charts built from divs: a vertical bar chart (one series) and horizontal bars.
// Each bar is focusable and shows its value on hover / focus; a screen-reader list carries the data.
import { useState } from 'react'
import { cx } from '../../ui/tints.js'

/** Vertical bars. data: [{ key, short, label, value }], fmt(value) → string. */
export function BarChart({ data, fmt, label, highlight }) {
  const [active, setActive] = useState(null)
  const max = Math.max(1, ...data.map((d) => d.value))
  const shown = active ?? highlight
  const cur = data.find((d) => d.key === shown)
  return (
    <figure>
      <div className="flex h-5 items-baseline justify-between text-[12.5px]" aria-hidden="true">
        <span className="font-semibold text-ink-500">{cur ? cur.label : ''}</span>
        <span className="font-gmono font-bold text-ink-900">{cur ? fmt(cur.value) : ''}</span>
      </div>
      <div className="relative mt-2 h-36" onMouseLeave={() => setActive(null)}>
        <div className="absolute inset-x-0 top-0 border-t border-dashed border-line" aria-hidden="true" />
        <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-line" aria-hidden="true" />
        <ul className="absolute inset-0 flex items-end gap-0.5 border-b border-line-strong" aria-label={label}>
          {data.map((d) => {
            const h = Math.max(d.value ? 3 : 0, Math.round((d.value / max) * 100))
            const on = shown === d.key
            return (
              <li key={d.key} className="flex h-full min-w-0 flex-1 items-end">
                <button
                  type="button"
                  onMouseEnter={() => setActive(d.key)}
                  onFocus={() => setActive(d.key)}
                  onBlur={() => setActive(null)}
                  onClick={() => setActive(d.key)}
                  className="group flex h-full w-full cursor-pointer items-end justify-center rounded-t-md focus-visible:outline-offset-1"
                  aria-label={`${d.label}: ${fmt(d.value)}`}
                >
                  <span className={cx('block w-full max-w-7 rounded-t-[4px] transition-colors', on ? 'bg-tomato-600' : 'bg-tomato-300 group-hover:bg-tomato-400')} style={{ height: `${h}%` }} />
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      <div className="mt-1.5 flex gap-0.5" aria-hidden="true">
        {data.map((d, i) => (
          <span key={d.key} className="min-w-0 flex-1 text-center font-gmono text-[10.5px] text-ink-500">
            {data.length <= 8 || i % 2 === 0 ? d.short : ''}
          </span>
        ))}
      </div>
    </figure>
  )
}

/** Horizontal bars with the value in text. rows: [{ key, label, value, note? }] */
export function HBars({ rows, fmt, label, bar = 'bg-ocean-500' }) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <ul className="space-y-2.5" aria-label={label}>
      {rows.map((r) => (
        <li key={r.key}>
          <div className="flex items-center justify-between gap-2 text-[13.5px]">
            <span className="min-w-0 truncate font-semibold text-ink-800">{r.label}</span>
            <span className="shrink-0 font-gmono font-bold text-ink-900">
              {fmt(r.value)}
              {r.note && <span className="font-semibold text-ink-500"> · {r.note}</span>}
            </span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-canvas-2" aria-hidden="true">
            <div className={cx('h-full rounded-full', bar)} style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}
