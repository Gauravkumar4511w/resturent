// Building blocks of a live order card: countdown panel, stage bar, item rows,
// timestamps. All read live data passed in from OrderCard.

import { Bell, Check, ChefHat, ClipboardCheck, CookingPot, CupSoda, Flame, UtensilsCrossed } from 'lucide-react'
import { fmtTime, mmss, orderRemainingMs, orderStage } from '../../store/selectors.js'
import StatusPill from '../../ui/StatusPill.jsx'
import { ITEM_STATUS, ORDER_STAGE } from '../../ui/status.js'
import { useNow } from '../../ui/hooks.js'
import { STAGES, STAGE_INDEX, STAGE_THEME, estimatedReadyAt, guestName, itemTotal, lineMeta, orderTimes, quotedMs, readyQty, stepTime } from './orderModel.js'

const STAGE_ICON = { ordered: ClipboardCheck, cooking: Flame, ready: Bell, served: UtensilsCrossed }
const STATION_ICON = { Tandoor: Flame, Curry: CookingPot, Drinks: CupSoda }

const R = 46
const CIRC = 2 * Math.PI * R

/** Ring + clock. Ticks every second on its own so the rest of the card doesn't. */
export function CountdownPanel({ order, settings }) {
  const now = useNow(1000)
  const stage = orderStage(order)
  const theme = STAGE_THEME[stage]
  const done = stage === 'ready' || stage === 'served'
  const remaining = orderRemainingMs(order, settings, now)
  const progress = done ? 1 : Math.min(1, Math.max(0.03, 1 - remaining / quotedMs(order)))
  const late = !done && remaining <= 0
  const times = orderTimes(order)
  const readyCount = readyQty(order)
  const totalCount = itemTotal(order.items)
  const speed = settings?.speed || 1

  // Until staff send it, the countdown holds at the full quote (see orderEtaAt), so show a duration, not a clock.
  const sent = Boolean(order.dispatchedAt)
  let clockLabel = 'Estimated ready'
  let clock = estimatedReadyAt(order, settings, now)
  if (!done && !sent) clockLabel = 'Ready in about'
  if (stage === 'ready') {
    clockLabel = 'Ready at'
    clock = times.ready ?? now
  } else if (stage === 'served') {
    clockLabel = 'Served at'
    clock = times.served
  }

  return (
    <div className={`flex items-center gap-4 rounded-3xl p-3 pr-4 ring-1 transition-colors duration-500 ${theme.panel}`}>
      <div className="relative grid size-[104px] shrink-0 place-items-center">
        <svg viewBox="0 0 104 104" className="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle cx="52" cy="52" r={R} fill="none" strokeWidth="8" className={theme.track} />
          <circle
            cx="52"
            cy="52"
            r={R}
            fill="none"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={CIRC}
            strokeDashoffset={CIRC * (1 - progress)}
            className={`transition-[stroke-dashoffset] duration-1000 ease-linear ${theme.arc}`}
          />
        </svg>
        {done ? (
          <span key={stage} className="relative flex animate-pop-in flex-col items-center">
            <span className={`grid size-10 place-items-center rounded-full ${theme.solid}`}>
              {stage === 'served' ? (
                <UtensilsCrossed className="size-5" aria-hidden="true" />
              ) : (
                <Check className="size-5" strokeWidth={3} aria-hidden="true" />
              )}
            </span>
            <span className={`mt-1 text-xs font-extrabold ${theme.label}`}>{stage === 'served' ? 'Served' : 'Ready'}</span>
          </span>
        ) : late ? (
          <span className="relative flex flex-col items-center text-center">
            <ChefHat className={`size-6 ${theme.label}`} aria-hidden="true" />
            <span className="mt-1 text-[11px] leading-tight font-extrabold text-ink-900">
              Any minute
              <br />
              now
            </span>
          </span>
        ) : (
          <span className="relative flex flex-col items-center">
            <span className="sr-only">Time left: </span>
            <span className="mono text-[22px] leading-none font-bold tracking-tight text-ink-900">{mmss(remaining)}</span>
            <span className="mt-1 text-[10px] font-bold tracking-wider text-ink-500 uppercase">left</span>
          </span>
        )}
      </div>
      <div className="min-w-0">
        <p className={`text-[10px] font-bold tracking-wider uppercase ${theme.label}`}>{clockLabel}</p>
        <p className="mono mt-0.5 text-xl font-bold text-ink-900">{!done && !sent ? `${order.etaMin} min` : fmtTime(clock)}</p>
        <p className="mt-1 text-xs leading-snug font-semibold text-ink-700">
          <span className="mono">{readyCount}</span> of <span className="mono">{totalCount}</span> items ready
        </p>
        {!done && sent && (
          <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-bold text-ink-700">
            <span className="relative flex size-2" aria-hidden="true">
              <span className={`absolute inset-0 animate-ping rounded-full opacity-60 motion-reduce:hidden ${theme.fill}`} />
              <span className={`relative size-2 rounded-full ${theme.fill}`} />
            </span>
            Live from the kitchen
          </p>
        )}
        {!done && !sent && (
          <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-bold text-ink-700">
            <span className={`size-2 shrink-0 rounded-full ${theme.fill}`} aria-hidden="true" />
            Timer starts when staff send it to the kitchen
          </p>
        )}
        {!done && speed > 1 && <p className="mt-1 text-[10px] font-semibold text-ink-500">Demo speed ×{speed}: the countdown is in kitchen minutes.</p>}
      </div>
    </div>
  )
}

/** Ordered → Cooking → Ready → Served, with the time each step happened. */
export function StageStepper({ order, settings }) {
  const stage = orderStage(order)
  const idx = STAGE_INDEX[stage]
  const theme = STAGE_THEME[stage]
  const times = orderTimes(order)
  const allDone = stage === 'served'
  return (
    <div className="relative">
      <span aria-hidden="true" className="absolute top-[17px] right-[12.5%] left-[12.5%] h-1 rounded-full bg-paper-2" />
      <span
        aria-hidden="true"
        className={`absolute top-[17px] left-[12.5%] h-1 rounded-full transition-[width] duration-700 ${theme.fill}`}
        style={{ width: `${(idx / 3) * 75}%` }}
      />
      <ol className="relative grid grid-cols-4" aria-label="Order progress">
        {STAGES.map((s, i) => {
          const Icon = STAGE_ICON[s.id]
          const reached = i <= idx
          const current = i === idx && !allDone
          const t = stepTime(times, s.id)
          const circle = reached
            ? current
              ? `bg-white ${theme.label} ring-2 ${theme.ring}`
              : theme.solid
            : 'bg-white text-ink-500 ring-1 ring-line-strong'
          let timeText = 'Next'
          let estimated = false
          if (reached && t) timeText = fmtTime(t)
          else if (reached) timeText = 'Now'
          else if (s.id === 'ready') {
            // Before dispatch the ready clock would slide with the time, so give the quoted duration instead.
            timeText = order.dispatchedAt ? `~${fmtTime(estimatedReadyAt(order, settings))}` : `~${order.etaMin} min`
            estimated = true
          }
          return (
            <li key={s.id} className="relative flex flex-col items-center text-center" aria-current={i === idx ? 'step' : undefined}>
              <span key={reached ? 'on' : 'off'} className={`relative grid size-9 place-items-center rounded-full transition-colors duration-500 ${circle} ${reached ? 'animate-pop-in' : ''}`}>
                {current && <span className={`absolute inset-0 animate-ping rounded-full opacity-40 motion-reduce:hidden ${theme.ping}`} aria-hidden="true" />}
                {reached && !current ? <Check className="relative size-4" strokeWidth={3} aria-hidden="true" /> : <Icon className="relative size-4" aria-hidden="true" />}
              </span>
              <span className={`mt-1.5 text-xs font-bold ${reached ? 'text-ink-900' : 'text-ink-500'}`}>{s.label}</span>
              <span className="mono text-[10px] font-semibold whitespace-nowrap text-ink-500">
                {estimated && <span className="sr-only">estimated </span>}
                {timeText}
              </span>
              <span className="sr-only">{i < idx || allDone ? ', done' : current ? ', current step' : ', not yet'}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** One row per order line: dish, options, station, who ordered it, live status. */
export function ItemList({ order, session, meId }) {
  const served = !!order.servedAt
  return (
    <ul className="divide-y divide-line">
      {order.items.map((item) => {
        const who = guestName(session, item.guestId, meId)
        const meta = lineMeta(item)
        const StationIcon = STATION_ICON[item.station] ?? ChefHat
        const pill = served ? ORDER_STAGE.served : ITEM_STATUS[item.status] ?? ITEM_STATUS.queued
        const isReady = item.status === 'ready'
        return (
          <li key={item.lineId} className="flex items-center gap-3 py-2.5">
            <span
              className={`grid size-10 shrink-0 place-items-center rounded-xl text-lg transition-colors duration-500 ${isReady ? 'bg-basil-50' : 'bg-paper-2'}`}
              aria-hidden="true"
            >
              {item.emoji}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-bold text-ink-900">
                {item.name} <span className="mono font-semibold text-ink-500">×{item.qty}</span>
              </span>
              {(meta || item.reward) && (
                <span className="block truncate text-[11px] font-semibold text-ink-500">
                  {item.reward ? <span className="text-basil-700">Free · {item.reward}</span> : null}
                  {item.reward && meta ? ' · ' : ''}
                  {meta}
                </span>
              )}
              <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold text-ink-500">
                <span className="inline-flex items-center gap-1">
                  <StationIcon className="size-3" aria-hidden="true" />
                  {item.station}
                </span>
                <span aria-hidden="true">·</span>
                <span className={who === 'You' ? 'font-bold text-tomato-700' : ''}>{who ?? 'For the table'}</span>
              </span>
            </span>
            <span key={served ? 'served' : item.status} className="shrink-0 animate-pop-in">
              <StatusPill meta={pill} />
            </span>
          </li>
        )
      })}
    </ul>
  )
}

/** Placed / sent to kitchen / ready / served, with times. */
export function Timeline({ order }) {
  const t = orderTimes(order)
  const rows = [
    { label: 'Placed', at: t.placed },
    { label: 'Sent to kitchen', at: t.sent },
    { label: 'Ready', at: t.ready },
    { label: 'Served', at: t.served },
  ]
  return (
    <dl className="grid grid-cols-2 gap-2">
      {rows.map((r) => (
        <div key={r.label} className={`rounded-2xl px-3 py-2 ring-1 ${r.at ? 'bg-white ring-line' : 'bg-paper-2/60 ring-line'}`}>
          <dt className="text-[10px] font-bold tracking-wider text-ink-500 uppercase">{r.label}</dt>
          <dd className={`mono text-[13px] font-bold ${r.at ? 'text-ink-900' : 'text-ink-500'}`}>{r.at ? fmtTime(r.at) : 'Not yet'}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Small countdown used in a collapsed card header. */
export function MiniCountdown({ order, settings }) {
  const now = useNow(1000)
  const stage = orderStage(order)
  if (stage === 'ready') return <span className="text-[11px] font-bold text-basil-700">Ready now</span>
  if (stage === 'served') return <span className="mono text-[11px] font-semibold text-ink-500">{fmtTime(order.servedAt)}</span>
  const remaining = orderRemainingMs(order, settings, now)
  return (
    <span className="mono text-[11px] font-bold text-ink-700">
      <span className="sr-only">Time left: </span>
      {remaining > 0 ? mmss(remaining) : 'Any minute'}
    </span>
  )
}
