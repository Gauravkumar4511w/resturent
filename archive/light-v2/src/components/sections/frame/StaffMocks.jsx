// Small light mock-ups of the three staff screens in the "For restaurants" section.
// State (sent / acknowledged) lives in ForRestaurants so the three screens stay in sync.

import { useState } from 'react'
import { BellRing, Check, ChefHat, Send } from 'lucide-react'
import { useElapsed } from '../../../lib/hooks.js'
import { prefersReducedMotion, useCountUp } from '../../../lib/motion.js'
import { formatINR } from '../../../data/menu.js'
import { FLOOR, MANAGER, STATIONS, T5_TICKETS, T7_ORDER, T7_TICKETS, TABLE_STATES } from './restaurants.js'

const ACTION_BTN =
  'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-ink-900 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-ink-700 active:scale-[0.97]'
const DONE_BTN =
  'inline-flex shrink-0 cursor-default items-center gap-1.5 rounded-full bg-basil-50 px-3 py-1.5 text-[11px] font-bold text-basil-700 ring-1 ring-basil-200'

/** Floor staff: table map + incoming order and request. */
export function StaffConsoleMock({ sent, acked, onSend, onAck }) {
  const stateOf = (t) => {
    if (t.id === 'T5') return acked ? 'coming' : 'request'
    if (t.id === 'T7') return sent ? 'kitchen' : 'new'
    return t.state
  }
  return (
    <div className="grid gap-3">
      <ul aria-label="Table map" className="grid grid-cols-3 gap-1.5">
        {FLOOR.map((t) => {
          const key = stateOf(t)
          const s = TABLE_STATES[key]
          const alert = key === 'request' || key === 'new'
          return (
            <li key={t.id} className={`relative rounded-xl px-2.5 py-2 ring-1 transition-colors duration-500 ${s.cls}`}>
              <span className="mono block text-xs font-bold text-ink-900">{t.id}</span>
              <span className={`block truncate text-[10px] font-bold ${s.text}`}>{s.label}</span>
              {alert && (
                <span
                  aria-hidden="true"
                  className="absolute top-2 right-2 size-2 animate-pulse-ring rounded-full bg-tomato-500 motion-reduce:animate-none"
                />
              )}
            </li>
          )
        })}
      </ul>

      <ul aria-label="Incoming" className="grid gap-1.5">
        <li className="flex items-center gap-2 rounded-xl bg-white p-2 ring-1 ring-line">
          <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-ocean-100 text-ocean-700">
            <ChefHat className="size-3.5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1 text-[11px] leading-tight">
            <span className="block truncate font-extrabold text-ink-900">T7 · New order</span>
            <span className="block truncate font-semibold text-ink-500">
              {T7_ORDER.count} items · {formatINR(T7_ORDER.total)}
            </span>
          </span>
          <button
            type="button"
            onClick={sent ? undefined : onSend}
            aria-disabled={sent || undefined}
            className={sent ? DONE_BTN : ACTION_BTN}
          >
            {sent ? <Check className="size-3" strokeWidth={3} aria-hidden="true" /> : <Send className="size-3" aria-hidden="true" />}
            {sent ? 'Sent' : 'Send to kitchen'}
          </button>
        </li>
        <li className="flex items-center gap-2 rounded-xl bg-white p-2 ring-1 ring-line">
          <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-tomato-100 text-tomato-700">
            <BellRing className="size-3.5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1 text-[11px] leading-tight">
            <span className="block truncate font-extrabold text-ink-900">T5 · Water ×4</span>
            <span className="block truncate font-semibold text-ink-500">{acked ? 'Guest sees: on the way' : 'Asked 40s ago'}</span>
          </span>
          <button
            type="button"
            onClick={acked ? undefined : onAck}
            aria-disabled={acked || undefined}
            className={acked ? DONE_BTN : ACTION_BTN}
          >
            {acked && <Check className="size-3" strokeWidth={3} aria-hidden="true" />}
            {acked ? 'Done' : 'Acknowledge'}
          </button>
        </li>
      </ul>
    </div>
  )
}

/** One kitchen ticket with a live elapsed timer. */
function Ticket({ ticket, fresh }) {
  const [since] = useState(() => Date.now() - ticket.startedAgo * 1000)
  const [live] = useState(() => !prefersReducedMotion())
  const { seconds, label } = useElapsed(since, live)
  const late = seconds >= 10 * 60
  const shown = ticket.items.slice(0, 2)
  const more = ticket.items.length - shown.length
  return (
    <li className={`rounded-lg bg-white p-1.5 ring-1 ${fresh ? 'animate-pop-in ring-ocean-300' : 'ring-line'}`}>
      <div className="flex items-center justify-between gap-1">
        <span className="mono text-[10px] font-bold text-ink-900">{ticket.table}</span>
        <span className={`mono text-[10px] font-bold ${late ? 'text-tomato-700' : 'text-basil-700'}`}>{label}</span>
      </div>
      <ul className="mt-1 space-y-0.5">
        {shown.map((it) => (
          <li key={it.name} className="truncate text-[10px] leading-tight font-semibold text-ink-700">
            {it.qty > 1 && <span className="mono font-bold text-ink-900">{it.qty}× </span>}
            {it.name}
            {it.note && ` (${it.note})`}
          </li>
        ))}
        {more > 0 && <li className="text-[10px] leading-tight font-semibold text-ink-500">+{more} more</li>}
      </ul>
    </li>
  )
}

/** Kitchen display: tickets split by station, each with a live timer. */
export function KitchenMock({ sent }) {
  const tickets = sent ? [...T5_TICKETS, ...T7_TICKETS] : T5_TICKETS
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {STATIONS.map((st) => {
        const list = tickets.filter((t) => t.station === st)
        return (
          <div key={st} className="min-w-0">
            <p className="mb-1.5 flex items-center justify-between gap-1 px-0.5 text-[10px] font-extrabold tracking-wider text-ink-700 uppercase">
              <span className="truncate">{st}</span>
              <span className="mono text-ink-500">{list.length}</span>
            </p>
            <ul aria-label={`${st} station tickets`} className="grid gap-1.5">
              {list.map((t) => (
                <Ticket key={t.key} ticket={t} fresh={t.table === T7_ORDER.table} />
              ))}
              {!sent && (
                <li className="rounded-lg border border-dashed border-line-strong px-1 py-3 text-center text-[10px] font-semibold text-ink-500">
                  Next ticket
                </li>
              )}
            </ul>
          </div>
        )
      })}
    </div>
  )
}

/** Manager: occupancy, orders and revenue for today. */
export function ManagerMock({ sent }) {
  const orders = useCountUp(MANAGER.orders + (sent ? 1 : 0))
  const revenue = useCountUp(MANAGER.revenue + (sent ? T7_ORDER.total : 0))
  const last = MANAGER.hourly.length - 1
  const hourly = MANAGER.hourly.map((v, i) => (i === last && sent ? v + T7_ORDER.total : v))
  const max = MANAGER.chartMax
  return (
    <div className="grid gap-2">
      <div className="rounded-xl bg-white p-2.5 ring-1 ring-line">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[10px] font-extrabold tracking-wider text-ink-500 uppercase">Tables in use</span>
          <span className="mono text-sm font-bold text-ink-900">
            {MANAGER.occupied}/{MANAGER.tables}
          </span>
        </div>
        <div className="mt-2 grid grid-cols-12 gap-1" aria-hidden="true">
          {Array.from({ length: MANAGER.tables }, (_, i) => (
            <span key={i} className={`h-2.5 rounded-sm ${i < MANAGER.occupied ? 'bg-basil-500' : 'bg-paper-2 ring-1 ring-line'}`} />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-white p-2.5 ring-1 ring-line">
          <p className="text-[10px] font-extrabold tracking-wider text-ink-500 uppercase">Orders</p>
          <p className="mt-1 flex items-center gap-1.5">
            <span className="mono text-base font-bold text-ink-900">{orders}</span>
            {sent && <span className="chip animate-pop-in bg-basil-50 px-1.5 py-0 text-[10px] text-basil-700">+1</span>}
          </p>
        </div>
        <div className="rounded-xl bg-white p-2.5 ring-1 ring-line">
          <p className="text-[10px] font-extrabold tracking-wider text-ink-500 uppercase">Revenue</p>
          <p className="mono mt-1 truncate text-base font-bold text-ink-900">{formatINR(revenue)}</p>
        </div>
      </div>

      <div className="rounded-xl bg-white p-2.5 ring-1 ring-line">
        <p className="text-[10px] font-extrabold tracking-wider text-ink-500 uppercase">Revenue by hour</p>
        <div className="mt-2 flex h-14 items-end gap-1.5" aria-hidden="true">
          {hourly.map((v, i) => (
            <span
              key={MANAGER.hours[i]}
              className={`flex-1 rounded-t-md transition-[height] duration-700 ${i === last ? 'bg-basil-500' : 'bg-basil-200'}`}
              style={{ height: `${Math.min(100, (v / max) * 100)}%` }}
            />
          ))}
        </div>
        <div className="mt-1 flex gap-1.5" aria-hidden="true">
          {MANAGER.hours.map((h) => (
            <span key={h} className="mono flex-1 text-center text-[9px] font-semibold text-ink-500">
              {h}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
