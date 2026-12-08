import { ClipboardList } from 'lucide-react'
import { elapsedMs, itemCount, mmss } from '../store/selectors.js'
import StatusPill from '../ui/StatusPill.jsx'
import { Card, TableChip } from './Bits.jsx'
import { fmtMinutes, pipelineStage } from './metrics.js'
import { LOAD_PARTS, PIPELINE_META, STATION_ICON } from './ui.js'

const MAX_ROWS = 6

/** M2 — orders by stage right now, kitchen load per station, and the open orders themselves. */
export default function OrdersCard({ pipeline, stations, prep, settings, now }) {
  const scale = Math.max(8, ...stations.map((st) => st.total))
  const open = pipeline.open
  return (
    <Card
      id="orders"
      title="Orders right now"
      subtitle={`${pipeline.todayCount} today · average prep ${fmtMinutes(prep.avgMs)}`}
      icon={ClipboardList}
      tint="bg-saffron-100 text-saffron-700"
    >
      <ul className="grid grid-cols-2 gap-2.5 @lg:grid-cols-4" aria-label="Orders by stage">
        {pipeline.stages.map((st) => {
          const m = PIPELINE_META[st.id]
          return (
            <li key={st.id} className={`rounded-2xl p-3 ring-1 ${m.tile}`} title={st.hint}>
              <p className={`text-[11px] leading-tight font-bold ${m.text}`}>{m.label}</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-ink-900">{st.count}</p>
              <p className="text-[11px] text-ink-700">{st.id === 'served' ? 'so far today' : st.count ? `oldest ${mmss(st.oldestMs)}` : 'none waiting'}</p>
            </li>
          )
        })}
      </ul>

      <div className="mt-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-bold text-ink-900">Kitchen load by station</h3>
          <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-ink-700" aria-label="Legend">
            {LOAD_PARTS.map((p) => (
              <li key={p.key} className="inline-flex items-center gap-1.5">
                <span className={`size-2.5 rounded-full ${p.fill}`} aria-hidden="true" />
                {p.label}
              </li>
            ))}
          </ul>
        </div>
        <ul className="mt-3 space-y-3.5">
          {stations.map((st) => {
            const Icon = STATION_ICON[st.station]
            const parts = LOAD_PARTS.filter((p) => st[p.key] > 0)
            return (
              <li key={st.station}>
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-ink-900">
                    <Icon className="size-4 text-ink-500" aria-hidden="true" />
                    {st.station}
                  </span>
                  <span className="text-xs text-ink-500">
                    {st.tickets ? (
                      <>
                        {st.tickets} {st.tickets === 1 ? 'ticket' : 'tickets'} · oldest <span className="font-mono text-ink-900">{mmss(st.oldestMs)}</span>
                      </>
                    ) : (
                      'No tickets'
                    )}
                  </span>
                </div>
                <div className="mt-1.5 flex h-2.5 gap-0.5 rounded-full bg-paper-2" aria-hidden="true">
                  {parts.map((p) => (
                    <span key={p.key} className={`h-full rounded-full ${p.fill} transition-[width] duration-500`} style={{ width: `${(st[p.key] / scale) * 100}%` }} />
                  ))}
                </div>
                <p className="mt-1 text-xs text-ink-700">
                  {st.total ? parts.map((p) => `${st[p.key]} ${p.label.toLowerCase()}`).join(' · ') : 'Idle'}
                </p>
              </li>
            )
          })}
        </ul>
        {settings.speed > 1 && <p className="mt-2 text-[11px] text-ink-500">Kitchen times are in restaurant minutes (demo speed ×{settings.speed}).</p>}
      </div>

      <div className="mt-5">
        <h3 className="text-sm font-bold text-ink-900">Open orders ({open.length})</h3>
        {open.length === 0 ? (
          <p className="mt-1 text-sm text-ink-500">Every order has been served.</p>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {open.slice(0, MAX_ROWS).map((o) => {
              const stage = pipelineStage(o)
              const m = PIPELINE_META[stage]
              const since = stage === 'kitchen' ? elapsedMs(o.dispatchedAt, settings, now) : now - (stage === 'ready' ? Math.max(...o.items.map((i) => i.readyAt || 0)) : o.placedAt)
              const done = o.items.filter((i) => i.status === 'ready').length
              return (
                <li key={o.id} className="flex flex-wrap items-center gap-x-2.5 gap-y-1 py-2">
                  <TableChip id={o.table} />
                  <span className="font-mono text-sm font-bold text-ink-900">{o.id}</span>
                  <span className="text-xs text-ink-500">
                    {itemCount(o.items)} items · {done}/{o.items.length} dishes ready
                  </span>
                  <span className="ml-auto inline-flex items-center gap-2">
                    <StatusPill meta={m}>{m.short}</StatusPill>
                    <span className="w-11 text-right font-mono text-xs text-ink-900">{mmss(since)}</span>
                  </span>
                </li>
              )
            })}
          </ul>
        )}
        {open.length > MAX_ROWS && <p className="mt-1 text-xs text-ink-500">+{open.length - MAX_ROWS} more open orders</p>}
      </div>
    </Card>
  )
}
