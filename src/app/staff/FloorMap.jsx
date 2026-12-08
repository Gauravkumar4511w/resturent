import { BellRing, Footprints, Users } from 'lucide-react'
import StatusPill from '../ui/StatusPill.jsx'
import { TABLE_STATUS } from '../ui/status.js'
import { useStaff } from './staffContext.js'
import { AGE_LIMITS, AGE_TEXT, ageOf, fmtWait, realMs, requestType, TABLE_TOP, tableClock, tileLabel } from './staffData.js'

/** S3: live table map — every table with status, guests, a live clock and HELP alerts. */
export default function FloorMap({ tables }) {
  const seated = tables.filter((t) => t.status !== 'free').length
  const guests = tables.reduce((n, t) => n + (t.session ? t.session.guests.length : 0), 0)
  const helpTables = tables.filter((t) => t.help.some((q) => q.status === 'open')).length
  const used = Object.keys(TABLE_STATUS).filter((k) => tables.some((t) => t.status === k))

  return (
    <section aria-labelledby="floor-h" className="card p-4 sm:p-5 scroll-thin lg:sticky lg:top-32 lg:max-h-[calc(100dvh-9rem)] lg:self-start lg:overflow-y-auto xl:top-24 xl:max-h-[calc(100dvh-7rem)]">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h2 id="floor-h" tabIndex={-1} className="h-card">
            Floor
          </h2>
          <p className="text-sm text-ink-500">
            {seated} of {tables.length} tables seated · {guests} guests · select a table for orders and bill
          </p>
        </div>
        {helpTables > 0 && (
          <p className="inline-flex items-center gap-1.5 rounded-full bg-tomato-600 px-3 py-1 text-xs font-bold text-white">
            <BellRing className="size-3.5" aria-hidden="true" />
            {helpTables} {helpTables === 1 ? 'table needs' : 'tables need'} help
          </p>
        )}
      </div>

      <ul aria-label="Table status key" className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
        {used.map((k) => (
          <li key={k} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-ink-500">
            <span aria-hidden="true" className={`size-2 rounded-full ${TABLE_STATUS[k].dot}`} />
            {TABLE_STATUS[k].label} <span className="mono text-ink-700">{tables.filter((t) => t.status === k).length}</span>
          </li>
        ))}
      </ul>

      <ul aria-label="Tables" className="dot-grid mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-paper p-3 ring-1 ring-line sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4">
        {tables.map((t) => (
          <TableTile key={t.id} t={t} />
        ))}
      </ul>
    </section>
  )
}

function TableTile({ t }) {
  const { openTable, now, settings } = useStaff()
  const meta = TABLE_STATUS[t.status]
  const open = t.help.filter((q) => q.status === 'open')
  const acked = t.help.filter((q) => q.status === 'ack')
  const alert = open.length > 0
  const clock = tableClock(t, settings, now)
  const guests = t.session?.guests.length ?? 0
  const free = t.status === 'free'

  let band = null
  if (alert) {
    const first = open[0]
    const waitMs = realMs(first.at, now)
    const type = requestType(first.type)
    band = (
      <span className="flex items-center gap-1.5 bg-tomato-600 px-2.5 py-1.5 text-[11px] font-bold text-white">
        <BellRing className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">
          HELP · <span aria-hidden="true">{type.emoji} </span>
          {type.label}
          {open.length > 1 && ` +${open.length - 1}`}
        </span>
        <span className={`mono shrink-0 ${ageOf(waitMs, ...AGE_LIMITS.request) === 'late' ? 'underline decoration-2 underline-offset-2' : ''}`}>{fmtWait(waitMs)}</span>
      </span>
    )
  } else if (acked.length) {
    const first = acked[0]
    band = (
      <span className="flex items-center gap-1.5 bg-saffron-100 px-2.5 py-1.5 text-[11px] font-bold text-saffron-700">
        <Footprints className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">
          {first.ackBy ?? 'Staff'} on the way · {requestType(first.type).label}
        </span>
      </span>
    )
  }

  return (
    <li className="relative">
      {alert && <span aria-hidden="true" className="pointer-events-none absolute inset-0 animate-pulse-ring rounded-2xl motion-reduce:hidden" />}
      <button
        type="button"
        onClick={() => openTable(t.id)}
        aria-haspopup="dialog"
        aria-label={tileLabel(t)}
        className={`relative flex h-full w-full flex-col overflow-hidden rounded-2xl text-left transition hover:-translate-y-0.5 hover:shadow-lift active:scale-[0.99] ${
          alert ? 'bg-white shadow-soft ring-2 ring-tomato-500' : free ? 'bg-white/70 ring-1 ring-line' : 'bg-white shadow-soft ring-1 ring-line'
        }`}
      >
        {band}
        <span className="flex flex-1 flex-col gap-2 p-3">
          <span className="flex items-start justify-between gap-2">
            <span className={`font-display text-2xl leading-none font-bold tracking-tight ${free ? 'text-ink-500' : 'text-ink-900'}`}>{t.id}</span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-ink-500">
              <Users className="size-3.5" aria-hidden="true" />
              <span className="mono">{t.session ? `${guests}/${t.seats}` : t.seats}</span>
            </span>
          </span>

          <TableShape seats={t.seats} guests={guests} meta={meta} />

          <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
            <StatusPill meta={meta} />
            {clock && <span className={`mono text-[11px] font-bold whitespace-nowrap ${AGE_TEXT[clock.tone]}`}>{clock.text}</span>}
          </span>
        </span>
      </button>
    </li>
  )
}

/** Tiny top-down drawing of the table: seats around it, filled for each guest. */
function TableShape({ seats, guests, meta }) {
  const top = Math.ceil(seats / 2)
  const bottom = Math.floor(seats / 2)
  const filled = Math.min(guests, seats)
  const seat = (i) => <span key={i} className={`size-2.5 rounded-full ${i < filled ? meta.dot : 'bg-white ring-1 ring-line-strong'}`} />
  return (
    <span aria-hidden="true" className="flex flex-col items-center gap-1 py-0.5">
      <span className="flex gap-1.5">{Array.from({ length: top }, (_, i) => seat(i))}</span>
      <span className={`h-6 rounded-lg ring-1 ${TABLE_TOP[seats] ?? 'w-14'} ${meta.cls}`} />
      <span className="flex gap-1.5">{Array.from({ length: bottom }, (_, i) => seat(top + i))}</span>
    </span>
  )
}
