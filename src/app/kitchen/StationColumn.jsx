import { useRef } from 'react'
import { CircleCheck } from 'lucide-react'
import BumpedRail from './BumpedRail.jsx'
import Ticket from './Ticket.jsx'
import { RAIL_MAX, STATION_META, bumpedAt, stationSummary } from './kitchen.js'
import { useFocusRescue } from './useFocusRescue.js'

/**
 * One kitchen station: heading with live counts, open tickets (oldest first)
 * and the Bumped rail. `wide` = this station has the whole screen.
 */
export default function StationColumn({ station, tickets, settings, now, wide }) {
  const meta = STATION_META[station]
  const active = tickets.filter((t) => !t.done)
  const bumped = tickets.filter((t) => t.done).sort((a, b) => bumpedAt(b.items) - bumpedAt(a.items))
  const sum = stationSummary(tickets, settings, now)
  const headingRef = useRef(null)
  const { register, onFocus, onBlur, move } = useFocusRescue(
    active.map((t) => t.order.id),
    bumped.slice(0, RAIL_MAX).map((t) => t.order.id),
    headingRef,
  )
  const hid = `station-${station}`

  return (
    <section aria-labelledby={hid} onFocus={onFocus} onBlur={onBlur} className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-3xl bg-paper-2/70 ring-1 ring-line">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line bg-white px-4 py-3">
        <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${meta.tile}`}>
          <meta.Icon className="size-6" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id={hid} ref={headingRef} tabIndex={-1} className="font-display text-2xl leading-tight font-bold tracking-tight text-ink-900">
            {station}
          </h2>
          <p className="truncate text-xs font-semibold text-ink-500">{meta.hint}</p>
        </div>
        <dl className="flex gap-1.5">
          <Stat label={sum.tickets === 1 ? 'ticket' : 'tickets'} value={sum.tickets} />
          <Stat label="cooking" value={sum.cooking} />
          <Stat label="late" value={sum.late} alert={sum.late > 0} />
        </dl>
      </div>

      <div className="scroll-thin min-h-0 flex-1 p-3 lg:overflow-y-auto">
        {active.length === 0 ? (
          <div className="grid h-full min-h-44 place-items-center rounded-2xl border-2 border-dashed border-line-strong bg-white/70 p-6 text-center">
            <div>
              <CircleCheck className="mx-auto size-10 text-basil-600" aria-hidden="true" />
              <p className="mt-3 font-display text-xl font-bold text-ink-900">No tickets — all caught up</p>
              <p className="mt-1 text-sm text-ink-500">New {station} tickets appear here the moment staff send an order.</p>
            </div>
          </div>
        ) : (
          <ul
            aria-label={`Open ${station} tickets, oldest first`}
            className={`grid gap-3 ${wide ? 'sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4' : 'md:grid-cols-2 lg:grid-cols-1'}`}
          >
            {active.map((t) => (
              <li key={t.order.id} className="min-w-0">
                <Ticket ticket={t} station={station} settings={settings} now={now} nodeRef={register('active', t.order.id)} onArrow={move} />
              </li>
            ))}
          </ul>
        )}
      </div>

      <BumpedRail station={station} tickets={bumped} settings={settings} now={now} register={register} />
    </section>
  )
}

function Stat({ label, value, alert = false }) {
  return (
    <div className={`flex min-w-14 flex-col-reverse items-center rounded-xl px-2 py-1 ring-1 ${alert ? 'bg-tomato-600 ring-tomato-600' : 'bg-paper-2 ring-line'}`}>
      <dt className={`text-[10px] font-extrabold tracking-wider uppercase ${alert ? 'text-white' : 'text-ink-500'}`}>{label}</dt>
      <dd className={`mono text-xl leading-tight font-bold ${alert ? 'text-white' : 'text-ink-900'}`}>{value}</dd>
    </div>
  )
}
