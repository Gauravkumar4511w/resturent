import { Star } from 'lucide-react'
import { fmtTime } from '../store/selectors.js'
import { Card, Empty, Stars, TableChip } from './Bits.jsx'

/** M4 — today's ratings: average, star distribution, and the newest ratings with their tags. */
export default function RatingsCard({ summary, avg }) {
  const { dist, latest, count } = summary
  const most = Math.max(1, ...dist.map((d) => d.count))
  return (
    <Card id="ratings" title="Guest ratings" subtitle="Left after paying, from the guest app" icon={Star} tint="bg-saffron-100 text-saffron-700">
      {count === 0 ? (
        <Empty icon={Star} title="No ratings yet today">
          Ratings show up here as soon as a table rates the meal.
        </Empty>
      ) : (
        <div className="grid gap-5 @xl:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
          <div>
            <p className="flex items-end gap-2">
              <span className="font-mono text-4xl font-semibold text-ink-900">{avg.toFixed(1)}</span>
              <span className="pb-1.5 text-sm text-ink-500">out of 5</span>
            </p>
            <div className="mt-1 flex items-center gap-2">
              <Stars value={avg} className="size-4" />
              <span className="text-xs text-ink-500">
                {count} {count === 1 ? 'rating' : 'ratings'} today
              </span>
            </div>
            <ul className="mt-4 space-y-1.5" aria-label="Ratings by stars">
              {dist.map((d) => (
                <li key={d.stars} className="grid grid-cols-[2.25rem_minmax(0,1fr)_1.75rem] items-center gap-2 text-xs">
                  <span className="font-mono text-ink-700">
                    {d.stars}
                    <span aria-hidden="true">★</span>
                    <span className="sr-only"> stars</span>
                  </span>
                  <span className="h-2 overflow-hidden rounded-full bg-saffron-50 ring-1 ring-saffron-100 ring-inset" aria-hidden="true">
                    <span className="block h-full rounded-full bg-saffron-400 transition-[width] duration-500" style={{ width: `${(d.count / most) * 100}%` }} />
                  </span>
                  <span className="text-right font-mono text-ink-900 tabular-nums">{d.count}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <h3 className="text-sm font-bold text-ink-900">Most recent</h3>
            <ul className="mt-2 divide-y divide-line">
              {latest.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-x-2.5 gap-y-1 py-2">
                  <Stars value={r.stars} className="size-3.5" />
                  <span className="sr-only">{r.stars} out of 5 stars</span>
                  <TableChip id={r.table} />
                  {r.tags?.length > 0 && (
                    <span className="flex min-w-0 flex-wrap gap-1">
                      {r.tags.map(String).map((tag) => (
                        <span key={tag} className="chip chip-neutral !px-2 !py-0.5 text-[11px]">
                          {tag}
                        </span>
                      ))}
                    </span>
                  )}
                  <span className="ml-auto font-mono text-xs text-ink-500">{fmtTime(r.at)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </Card>
  )
}
