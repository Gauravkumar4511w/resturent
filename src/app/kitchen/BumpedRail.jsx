import { CircleCheck, Hourglass, RotateCcw } from 'lucide-react'
import { elapsedMs, itemCount, mmss } from '../store/selectors.js'
import { toast } from '../ui/toast.js'
import { RAIL_MAX, bumpedAt, plural, tableLabel, ticketAge, waitingOn } from './kitchen.js'
import { recallTicket } from './kitchenActions.js'

/**
 * Tickets this station has bumped, newest first. They stay until staff serve
 * the order, so a cook can recall one that went out by mistake.
 */
export default function BumpedRail({ station, tickets, settings, now, register }) {
  const shown = tickets.slice(0, RAIL_MAX)
  const more = tickets.length - shown.length
  const hid = `bumped-${station}`
  return (
    <section aria-labelledby={hid} className="shrink-0 border-t border-line bg-white/70 px-3 pt-2.5 pb-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 px-1">
        <h3 id={hid} className="text-xs font-extrabold tracking-wider text-ink-700 uppercase">
          Bumped <span className="mono">· {tickets.length}</span>
        </h3>
        <p className="text-[11px] font-semibold text-ink-500">{tickets.length ? 'Recall a ticket to reopen it · clears when served' : 'Bumped tickets wait here until served'}</p>
      </div>
      {shown.length > 0 && (
        <ul aria-label={`Bumped ${station} tickets, newest first. Scrolls sideways.`} className="scroll-thin -mx-1 mt-2 flex gap-2 overflow-x-auto p-1">
          {shown.map((t) => (
            <RailCard key={t.order.id} ticket={t} station={station} settings={settings} now={now} nodeRef={register('bumped', t.order.id)} />
          ))}
          {more > 0 && (
            <li className="grid w-28 shrink-0 place-items-center rounded-xl border border-dashed border-line-strong px-2 text-center text-xs font-bold text-ink-500">
              +{more} more waiting to be served
            </li>
          )}
        </ul>
      )}
    </section>
  )
}

function RailCard({ ticket, station, settings, now, nodeRef }) {
  const { order, items } = ticket
  const table = tableLabel(order.table)
  const took = ticketAge(ticket, settings, now).elapsed
  const since = elapsedMs(bumpedAt(items), settings, now)
  const waiting = waitingOn(order)

  const onRecall = () => {
    if (recallTicket(order.id, station) === false) {
      toast(`${order.id} was already served — nothing to recall.`, { tone: 'warning' })
      return
    }
    toast(`${station} recalled for ${order.id} · ${table}`)
  }

  return (
    <li data-zone="bumped" data-order={order.id} className="flex w-52 shrink-0 animate-pop-in flex-col rounded-xl bg-white p-2.5 shadow-soft ring-1 ring-line motion-reduce:animate-none">
      <p className="flex items-baseline justify-between gap-2">
        <span className="font-display text-lg leading-tight font-bold text-ink-900">{table}</span>
        <span className="mono text-xs font-bold text-ink-500">{order.id}</span>
      </p>
      <p className="mt-0.5 text-xs font-semibold text-ink-500">
        {plural(itemCount(items), 'dish', 'dishes')} · took <span className="mono">{mmss(took)}</span>
      </p>
      {waiting.length ? (
        <p className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-saffron-700">
          <Hourglass className="size-3.5 shrink-0" aria-hidden="true" />
          Waiting on {waiting.join(', ')}
        </p>
      ) : (
        <p className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-basil-700">
          <CircleCheck className="size-3.5 shrink-0" aria-hidden="true" />
          Ready for pickup · <span className="mono">{mmss(since)}</span>
        </p>
      )}
      <button
        ref={nodeRef}
        type="button"
        onClick={onRecall}
        aria-label={`Recall ${station} for ${order.id}, ${table}`}
        className="mt-2 inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-white text-sm font-bold text-ink-900 ring-1 ring-line-strong transition hover:bg-paper-2 active:scale-[0.98]"
      >
        <RotateCcw className="size-4" aria-hidden="true" />
        Recall
      </button>
    </li>
  )
}
