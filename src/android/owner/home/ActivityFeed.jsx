// Live activity: the newest restaurant events (orders, requests, payments, menu changes…).
import { Card, Tile } from '../../ui/kit.jsx'
import { ago } from '../../store/selectors.js'
import { feedMeta, recentEvents } from '../lib/owner.js'

export default function ActivityFeed({ s, now, limit = 15 }) {
  const events = recentEvents(s, limit)
  if (!events.length) return <p className="px-1 text-[14px] text-ink-500">Nothing yet tonight.</p>
  return (
    <Card className="px-4 py-2">
      <ol aria-label="Live activity, newest first" className="relative">
        {events.map((e, i) => {
          const m = feedMeta(e.type)
          return (
            <li key={e.id} className="relative flex gap-3 py-2">
              {i < events.length - 1 && <span className="absolute top-11 bottom-0 left-[17px] w-px bg-line" aria-hidden="true" />}
              <Tile tint={m.tint} emoji={m.emoji} size="sm" className="text-base" />
              <div className="min-w-0 flex-1 pt-0.5">
                <p className="text-[14px] leading-snug text-ink-800">{e.text}</p>
                <p className="mt-0.5 text-[12px] text-ink-500">
                  <time dateTime={new Date(e.at).toISOString()}>{ago(e.at, now)}</time>
                </p>
              </div>
            </li>
          )
        })}
      </ol>
    </Card>
  )
}
