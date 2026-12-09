// Guest web app screen for order #1040: countdown ring, Ordered → Cooking →
// Ready stepper and the per-dish list. Pure view — the timeline position
// (`elapsed`, seconds since the order was placed) comes from OrderTracking.

import { Check, Clock, Flame } from 'lucide-react'
import { ORDER_ID, TABLE } from '../../../data/table.js'
import { GuestAppBar, LiveDot } from '../../ui/primitives.jsx'
import { READY_AT, STAGES, STAGE_MESSAGES, TRACKED_ITEMS, clockAt, itemStatusAt, mmss, stageIndexAt } from './tracking.js'

const R = 36
const CIRC = 2 * Math.PI * R

function ProgressRing({ elapsed }) {
  const ready = elapsed >= READY_AT
  const progress = Math.min(1, elapsed / READY_AT)
  return (
    <div className="relative grid size-[84px] shrink-0 place-items-center">
      <svg viewBox="0 0 84 84" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="42" cy="42" r={R} fill="none" strokeWidth="7" className={ready ? 'stroke-basil-100' : 'stroke-white'} />
        <circle
          cx="42"
          cy="42"
          r={R}
          fill="none"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={CIRC * (1 - progress)}
          className={`transition-[stroke-dashoffset,stroke] duration-300 ease-linear ${ready ? 'stroke-basil-500' : 'stroke-ocean-500'}`}
        />
      </svg>
      {ready ? (
        <span key="ready" className="relative grid size-10 animate-pop-in place-items-center rounded-full bg-basil-600 text-white">
          <Check className="size-5" strokeWidth={3} aria-hidden="true" />
          <span className="sr-only">Ready</span>
        </span>
      ) : (
        <span className="relative flex flex-col items-center">
          <span className="sr-only">Time left: </span>
          <span className="gmono text-[19px] leading-none font-bold tracking-tight text-ink-900">{mmss(READY_AT - elapsed)}</span>
          <span className="mt-1 text-[9px] font-bold tracking-wider text-ink-500 uppercase">left</span>
        </span>
      )}
    </div>
  )
}

function StageStepper({ stageIdx }) {
  const allDone = stageIdx === STAGES.length - 1
  return (
    <div className="relative">
      <span aria-hidden="true" className="absolute top-[15px] right-[16.66%] left-[16.66%] h-1 rounded-full bg-canvas-2" />
      <span
        aria-hidden="true"
        className={`absolute top-[15px] left-[16.66%] h-1 rounded-full transition-[width,background-color] duration-500 ${allDone ? 'bg-basil-500' : 'bg-ocean-500'}`}
        style={{ width: `${stageIdx * 33.33}%` }}
      />
      <ol className="relative grid grid-cols-3" aria-label="Order progress">
        {STAGES.map((s, i) => {
          const Icon = s.icon
          const reached = i <= stageIdx
          const current = i === stageIdx && !allDone
          const circle = allDone
            ? 'bg-basil-600 text-white'
            : i < stageIdx
              ? 'bg-ocean-600 text-white'
              : current
                ? 'bg-white text-ocean-700 ring-2 ring-ocean-500'
                : 'bg-white text-ink-500 ring-1 ring-line-strong'
          const time = reached ? clockAt(s.at) : i === STAGES.length - 1 ? `est. ${clockAt(s.at)}` : 'Next'
          return (
            <li key={s.id} className="relative flex flex-col items-center text-center" aria-current={i === stageIdx ? 'step' : undefined}>
              <span className={`relative grid size-8 place-items-center rounded-full transition-colors duration-500 ${circle}`}>
                {current && <span className="absolute inset-0 animate-ping rounded-full bg-ocean-300 opacity-50 motion-reduce:hidden" aria-hidden="true" />}
                <Icon className="relative size-4" aria-hidden="true" />
              </span>
              <span className={`mt-1 text-[12px] leading-tight font-bold ${reached ? 'text-ink-900' : 'text-ink-500'}`}>{s.label}</span>
              <span className="gmono text-[10px] font-semibold text-ink-500">{time}</span>
              <span className="sr-only">{i < stageIdx || allDone ? ', done' : current ? ', in progress' : ', not started'}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

const ITEM_CHIP = {
  waiting: { label: 'Waiting', icon: Clock, cls: 'bg-canvas-2 text-ink-700 ring-line' },
  cooking: { label: 'Cooking', icon: Flame, cls: 'bg-saffron-50 text-saffron-700 ring-saffron-200' },
  ready: { label: 'Ready', icon: Check, cls: 'bg-basil-50 text-basil-700 ring-basil-200' },
}

function ItemRow({ item, status }) {
  const chip = ITEM_CHIP[status]
  const Icon = chip.icon
  return (
    <li className="flex items-center gap-2.5 py-[3px]">
      <span
        className={`grid size-7 shrink-0 place-items-center rounded-lg text-[15px] transition-colors duration-500 ${status === 'ready' ? 'bg-basil-50' : 'bg-canvas-2'}`}
        aria-hidden="true"
      >
        {item.emoji}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[12px] leading-tight font-bold text-ink-900">{item.name}</span>
        <span className="block truncate text-[10px] leading-tight font-semibold text-ink-500">
          <span className="gmono">×{item.qty}</span>
          {item.portion === 'Half' ? ' · Half' : ''} · {item.station}
        </span>
      </span>
      <span key={status} className={`pill shrink-0 animate-pop-in gap-1 px-2 py-0.5 text-[10px] font-bold ring-1 ${chip.cls}`}>
        <Icon className="size-3" aria-hidden="true" />
        {chip.label}
      </span>
    </li>
  )
}

export default function TrackingScreen({ elapsed }) {
  const stageIdx = stageIndexAt(elapsed)
  const ready = stageIdx === 2
  const msg = STAGE_MESSAGES[stageIdx]
  const readyCount = TRACKED_ITEMS.filter((it) => itemStatusAt(it, elapsed) === 'ready').length

  return (
    <div className="flex h-full flex-col">
      <GuestAppBar subtitle={`${TABLE.label} · Order ${ORDER_ID}`} />
      <div className="no-scrollbar min-h-0 flex-1 space-y-3.5 overflow-y-auto px-4 pt-3.5 pb-4">
        {/* Countdown + what is happening now */}
        <div
          className={`flex items-center gap-3 rounded-3xl p-2.5 pr-3.5 ring-1 transition-colors duration-500 ${
            ready ? 'bg-basil-50 ring-basil-100' : 'bg-ocean-50 ring-ocean-100'
          }`}
        >
          <ProgressRing elapsed={elapsed} />
          <div className="min-w-0">
            <p className={`text-[10px] font-bold tracking-wider uppercase ${ready ? 'text-basil-700' : 'text-ocean-700'}`}>
              {ready ? 'Ready at' : 'Estimated ready'} <span className="gmono">{clockAt(READY_AT)}</span>
            </p>
            <p key={stageIdx} className="mt-1 animate-pop-in text-[13px] leading-snug font-extrabold text-ink-900">
              {msg.title}
            </p>
            {!ready && <LiveDot className="mt-1.5" />}
          </div>
        </div>

        <StageStepper stageIdx={stageIdx} />

        {/* Every dish on its own */}
        <div>
          <div className="flex items-baseline justify-between">
            <h3 className="text-[11px] font-extrabold tracking-wider text-ink-900 uppercase">Your dishes</h3>
            <p className="gmono text-[11px] font-semibold text-ink-500">
              {readyCount}/{TRACKED_ITEMS.length} ready
            </p>
          </div>
          <ul className="mt-1 divide-y divide-line">
            {TRACKED_ITEMS.map((item) => (
              <ItemRow key={item.id} item={item} status={itemStatusAt(item, elapsed)} />
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
