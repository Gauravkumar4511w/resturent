// One order with live tracking: stage bar (Ordered → Cooking → Ready → Served), countdown and
// per-item status. Re-renders every second for the countdown.
import { BellRing, Check, ClipboardCheck, Flame, UtensilsCrossed } from 'lucide-react'
import { fmtTime, formatINR, mmss, orderRemainingMs, orderStage } from '../../store/selectors.js'
import { useNow } from '../../ui/hooks.js'
import { Pill } from '../../ui/kit.jsx'
import { cx } from '../../ui/tints.js'
import { billLineMeta } from '../bill/split.js'

const STAGES = [
  { id: 'ordered', label: 'Ordered', icon: ClipboardCheck },
  { id: 'cooking', label: 'Cooking', icon: Flame },
  { id: 'ready', label: 'Ready', icon: BellRing },
  { id: 'served', label: 'Served', icon: UtensilsCrossed },
]
const ITEM = {
  queued: { label: 'In queue', tint: 'neutral' },
  cooking: { label: 'Cooking', tint: 'saffron' },
  ready: { label: 'Ready', tint: 'basil' },
}

function StageBar({ stage }) {
  const at = STAGES.findIndex((x) => x.id === stage)
  return (
    <ol className="relative mt-4 grid grid-cols-4" aria-label="Order progress">
      <span className="absolute top-5 right-[12.5%] left-[12.5%] h-1 rounded-full bg-canvas-3" aria-hidden="true" />
      <span className="absolute top-5 left-[12.5%] h-1 rounded-full bg-tomato-500 transition-all duration-700" style={{ width: `${(at / 3) * 75}%` }} aria-hidden="true" />
      {STAGES.map((st, i) => {
        const done = i < at || stage === 'served'
        const current = i === at && stage !== 'served'
        const Icon = done ? Check : st.icon
        return (
          <li key={st.id} className="relative flex flex-col items-center gap-1.5" aria-current={current ? 'step' : undefined}>
            <span
              className={cx(
                'grid size-11 place-items-center rounded-full transition-all duration-500',
                done && 'bg-tomato-600 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_3px_0_var(--color-tomato-800)]',
                current && 'bg-white text-tomato-700 ring-[3px] ring-tomato-500 animate-pulse-ring',
                !done && !current && 'bg-white text-ink-400 ring-1 ring-line-strong',
              )}
            >
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span className={cx('text-[12px] font-bold', done || current ? 'text-ink-900' : 'text-ink-500')}>
              {st.label}
              <span className="sr-only">{done ? ' — done' : current ? ' — now' : ''}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}

function Countdown({ order, stage, settings }) {
  const now = useNow(1000)
  if (stage === 'served') return <p className="text-[14px] font-semibold text-basil-700">Served at {fmtTime(order.servedAt)} · Enjoy your meal!</p>
  if (stage === 'ready') return <p className="text-[14px] font-semibold text-basil-700">Ready! A waiter is bringing it to your table.</p>
  const left = orderRemainingMs(order, settings, now)
  return (
    <div className="flex items-end justify-between gap-3">
      <div>
        <p className="text-[12px] font-bold tracking-[0.06em] text-ink-500 uppercase">{stage === 'ordered' && !order.dispatchedAt ? 'Estimated wait' : 'Ready in about'}</p>
        <p className="font-gmono text-[34px] leading-none font-bold tracking-tight text-ink-900" role="timer" aria-label={`About ${Math.ceil(left / 60000)} minutes left`}>
          {mmss(left)}
        </p>
      </div>
      <p className="max-w-[55%] text-right text-[12.5px] leading-snug text-ink-500">{!order.dispatchedAt ? 'Waiting for the staff to send it to the kitchen.' : left <= 0 ? 'Any moment now…' : 'The kitchen is on it.'}</p>
    </div>
  )
}

export default function OrderCard({ order, mine, guestName, settings }) {
  const stage = orderStage(order)
  const label = STAGES.find((x) => x.id === stage)?.label
  return (
    <article className={cx('rounded-3xl bg-white p-4 shadow-clay ring-1', stage === 'served' ? 'ring-line/70' : 'ring-tomato-200')} aria-label={`Order ${order.id}`}>
      <header className="flex items-center gap-2">
        <h3 className="font-gmono text-[16px] font-bold text-ink-900">{order.id}</h3>
        {mine ? <Pill tint="tomato">You</Pill> : <Pill tint="ocean">{guestName}</Pill>}
        <span className="flex-1" />
        <span className="text-[12.5px] text-ink-500">{fmtTime(order.placedAt)}</span>
      </header>
      <p className="sr-only" aria-live="polite">
        Order {order.id}: {label}
      </p>
      <StageBar stage={stage} />
      <div className="mt-4 rounded-2xl bg-canvas-2/70 p-3.5 ring-1 ring-line">
        <Countdown order={order} stage={stage} settings={settings} />
      </div>
      <ul className="mt-3 divide-y divide-line/70" aria-label="Items">
        {order.items.map((it) => {
          const st = ITEM[it.status] ?? ITEM.queued
          const meta = billLineMeta(it)
          return (
            <li key={it.lineId} className="flex items-center gap-3 py-2.5">
              <span className="text-[22px]" aria-hidden="true">
                {it.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14.5px] font-semibold text-ink-900">
                  {it.qty > 1 && <span className="font-gmono">{it.qty}× </span>}
                  {it.name}
                </p>
                {meta && <p className="truncate text-[12px] text-ink-500">{meta}</p>}
              </div>
              {stage === 'served' ? <span className="font-gmono text-[13px] text-ink-500">{it.unit ? formatINR(it.unit * it.qty) : 'Free'}</span> : <Pill tint={st.tint} dot>{st.label}</Pill>}
            </li>
          )
        })}
      </ul>
      {order.note && <p className="mt-2 rounded-xl bg-saffron-50 px-3 py-2 text-[12.5px] text-ink-700 ring-1 ring-saffron-200">Note: {order.note}</p>}
    </article>
  )
}
