import { BellRing, Clock, LayoutGrid, Users } from 'lucide-react'
import { formatINR } from '../../data/menu.js'
import { mmss, REQUEST_TYPES } from '../store/selectors.js'
import { TABLE_STATUS } from '../ui/status.js'
import StatusPill from '../ui/StatusPill.jsx'
import { Card, Meter } from './Bits.jsx'
import { fmtSeated, pct, statusCounts } from './metrics.js'

const STATUS_ORDER = Object.keys(TABLE_STATUS)

/** M1 — live occupancy: occupancy meters, status summary and the floor map of every table. */
export default function FloorCard({ tables, k, now, onOpen }) {
  const counts = statusCounts(tables, STATUS_ORDER)
  const helpCount = tables.filter((t) => t.help.length).length
  return (
    <Card
      id="floor"
      title="Live occupancy"
      subtitle={`${tables.length} tables · select one for its orders, bill and requests`}
      icon={LayoutGrid}
      tint="bg-ocean-100 text-ocean-700"
      action={
        helpCount > 0 ? (
          <span className="chip bg-tomato-600 text-white">
            <BellRing className="size-3.5" aria-hidden="true" />
            {helpCount} {helpCount === 1 ? 'table needs' : 'tables need'} help
          </span>
        ) : (
          <span className="chip bg-basil-50 text-basil-700 ring-1 ring-basil-200">No help calls</span>
        )
      }
    >
      <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        <OccupancyMeter label="Tables occupied" value={k.occupied} max={k.tableCount} />
        <OccupancyMeter label="Seats in use" value={k.seatsUsed} max={k.seats} />
      </div>

      <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Tables by status">
        {counts.map(({ status, count }) => {
          const meta = TABLE_STATUS[status]
          return (
            <li key={status}>
              <StatusPill meta={meta}>
                <span className={`size-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
                {meta.label}
                <span className="font-mono">{count}</span>
              </StatusPill>
            </li>
          )
        })}
      </ul>

      <ul className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4" aria-label="Floor map">
        {tables.map((t) => (
          <TableTile key={t.id} t={t} now={now} onOpen={onOpen} />
        ))}
      </ul>
    </Card>
  )
}

function OccupancyMeter({ label, value, max }) {
  return (
    <div>
      <p className="flex items-baseline justify-between gap-2 text-xs">
        <span className="font-bold text-ink-900">{label}</span>
        <span className="font-mono text-ink-700">
          {value}/{max} · {pct(value, max)}%
        </span>
      </p>
      <Meter value={value} max={max} className="mt-1.5 h-2" />
    </div>
  )
}

function TableTile({ t, now, onOpen }) {
  const meta = TABLE_STATUS[t.status]
  const guests = t.session?.guests.length ?? 0
  const help = t.help
  const unseen = help.some((q) => q.status === 'open')
  const first = help[0]
  const seated = t.session ? fmtSeated(now - t.session.openedAt) : null
  const helpText = first ? `Help: ${REQUEST_TYPES[first.type]?.label ?? first.type}${help.length > 1 ? ` and ${help.length - 1} more` : ''}, waiting ${mmss(now - first.at)}.` : ''
  const label = `${t.id}, ${meta.label}. ${t.session ? `${guests} guests at ${t.seats} seats, seated ${seated}.` : `${t.seats} seats.`} ${t.bill?.total ? `Bill ${formatINR(t.bill.total)}.` : ''} ${helpText} Show details`.replace(/\s+/g, ' ')
  const frame = !t.session
    ? 'border border-dashed border-line-strong bg-paper-2/40'
    : help.length
      ? 'bg-white ring-2 ring-tomato-500'
      : 'bg-white ring-1 ring-line'
  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(t.id)}
        aria-label={label}
        className={`flex h-full w-full flex-col rounded-2xl p-3 text-left transition hover:-translate-y-0.5 hover:shadow-soft motion-reduce:hover:translate-y-0 ${frame}`}
      >
        <span className="flex items-start justify-between gap-1.5">
          <span className="font-display text-lg leading-none font-bold text-ink-900">{t.id}</span>
          <StatusPill meta={meta} className="!px-2">
            <span className={`size-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
            {meta.label}
          </StatusPill>
        </span>

        <span className="mt-3 flex flex-wrap gap-1" aria-hidden="true">
          {Array.from({ length: t.seats }, (_, i) => (
            <span key={i} className={`size-2.5 rounded-full ${i < guests ? 'bg-ink-700' : 'bg-white ring-1 ring-ink-300 ring-inset'}`} />
          ))}
        </span>

        <span className="mt-2 flex items-center justify-between gap-2 text-xs text-ink-500">
          <span className="inline-flex items-center gap-1">
            <Users className="size-3.5" aria-hidden="true" />
            <span className="font-mono text-ink-900">
              {guests}/{t.seats}
            </span>
          </span>
          {seated ? (
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5" aria-hidden="true" />
              <span className="font-mono text-ink-700">{seated}</span>
            </span>
          ) : (
            <span>Ready to seat</span>
          )}
        </span>

        {t.bill?.total > 0 && (
          <span className="mt-1 flex items-center justify-between gap-2 text-xs text-ink-500">
            <span>{t.bill.paid >= t.bill.total ? 'Paid in full' : t.bill.pending > 0 ? 'Bill · confirming' : 'Bill'}</span>
            <span className="font-mono text-ink-900">{formatINR(t.bill.total)}</span>
          </span>
        )}

        {first && (
          <span className={`mt-2 flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-bold ${unseen ? 'bg-tomato-600 text-white' : 'bg-saffron-100 text-saffron-700'}`}>
            <BellRing className="size-3.5 shrink-0 motion-safe:animate-wiggle" aria-hidden="true" />
            <span className="min-w-0 truncate">
              {unseen ? 'HELP' : 'On the way'} · {REQUEST_TYPES[first.type]?.label ?? first.type}
              {help.length > 1 ? ` +${help.length - 1}` : ''}
            </span>
            <span className="ml-auto font-mono">{mmss(now - first.at)}</span>
          </span>
        )}
      </button>
    </li>
  )
}
