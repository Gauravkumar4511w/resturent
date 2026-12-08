import { useState } from 'react'
import { Activity } from 'lucide-react'
import { fmtTime } from '../store/selectors.js'
import { TableChip } from './Bits.jsx'
import { eventMeta, feedCounts, FEED_FILTERS } from './feed.js'
import { relTime } from './metrics.js'

const PAGE = 40
const FRESH_MS = 4000

/**
 * M4 — live activity feed: every action on every screen, newest first, with a
 * type icon, table chip and relative time. Filter chips narrow it to one area.
 * Not an aria-live region on purpose (it changes every few seconds).
 */
export default function ActivityFeed({ feed, now, className = '' }) {
  const [filter, setFilter] = useState('all')
  const [limit, setLimit] = useState(PAGE)
  const counts = feedCounts(feed)
  const list = filter === 'all' ? feed : feed.filter((e) => e.group === filter)
  const shown = list.slice(0, limit)
  const active = FEED_FILTERS.find((f) => f.id === filter)

  return (
    <aside aria-labelledby="feed-h" className={`card flex min-h-0 min-w-0 flex-col overflow-hidden ${className}`}>
      <div className="border-b border-line px-4 pt-4 pb-3 sm:px-5">
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-plum-100 text-plum-700">
            <Activity className="size-[18px]" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="feed-h" className="font-display text-base leading-tight font-bold tracking-tight text-ink-900 sm:text-lg">
              Live activity
            </h2>
            <p className="mt-0.5 text-xs text-ink-500">Guests, staff, kitchen and till, newest first</p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-basil-700">
            <span className="size-2 rounded-full bg-basil-500 motion-safe:animate-pulse" aria-hidden="true" />
            Live
          </span>
        </div>
        <div role="group" aria-label="Filter activity" className="mt-3 flex flex-wrap gap-1.5">
          {FEED_FILTERS.map((f) => {
            const on = filter === f.id
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setFilter(f.id)
                  setLimit(PAGE)
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 transition ${
                  on ? 'bg-ink-900 text-white ring-ink-900' : 'bg-white text-ink-700 ring-line-strong hover:bg-paper-2'
                }`}
              >
                {f.label}
                <span className={`font-mono text-[10px] ${on ? 'text-white/80' : 'text-ink-500'}`}>{counts[f.id]}</span>
              </button>
            )
          })}
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-ink-500">Nothing in {active.label.toLowerCase()} yet. New activity appears here as it happens.</p>
      ) : (
        <ol className="scroll-thin min-h-0 flex-1 divide-y divide-line overflow-y-auto px-4 sm:px-5" aria-label={`${active.label} activity, newest first`}>
          {shown.map((e) => {
            const { Icon, tint } = eventMeta(e)
            const fresh = now - e.at < FRESH_MS
            return (
              <li key={e.id} className={`flex gap-3 py-2.5 ${fresh ? 'motion-safe:animate-pop-in' : ''}`}>
                <span className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl ${tint}`}>
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-snug break-words text-ink-900">{e.text}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-ink-500">
                    <TableChip id={e.table} />
                    <time dateTime={new Date(e.at).toISOString()} className={fresh ? 'font-bold text-basil-700' : ''}>
                      {relTime(e.at, now, fmtTime)}
                    </time>
                    {e.auto && <span className="rounded-full bg-paper-2 px-1.5 py-px font-bold text-ink-700 ring-1 ring-line">Autopilot</span>}
                  </p>
                </div>
              </li>
            )
          })}
          {list.length > shown.length && (
            <li className="py-3 text-center">
              <button type="button" onClick={() => setLimit((l) => l + PAGE)} className="btn-secondary !px-4 !py-1.5 text-xs">
                Show older ({list.length - shown.length} more)
              </button>
            </li>
          )}
        </ol>
      )}
    </aside>
  )
}
