// Phone screen for order #1040: countdown ring, Ordered → Cooking → Ready
// stepper, a status banner and the per-item list. Pure view: the timeline
// position (`elapsed`) comes from OrderTracking.

import { Check, Clock, Flame } from 'lucide-react'
import { GuestAppBar, LiveDot, PhoneFrame } from '../../ui.jsx'
import { ORDER_ID, TABLE } from '../../../data/table.js'
import { READY_AT, STAGES, STAGE_MESSAGES, TRACKED_ITEMS, clockAt, itemStatusAt, mmss, stageIndexAt } from './tracking.js'

const R = 46
const CIRC = 2 * Math.PI * R

function ProgressRing({ elapsed }) {
  const ready = elapsed >= READY_AT
  const progress = Math.min(1, elapsed / READY_AT)
  return (
    <div className="relative grid size-[104px] shrink-0 place-items-center">
      <svg viewBox="0 0 104 104" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="52" cy="52" r={R} fill="none" strokeWidth="8" className={ready ? 'stroke-basil-100' : 'stroke-ocean-100'} />
        <circle
          cx="52"
          cy="52"
          r={R}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={CIRC * (1 - progress)}
          className={`transition-[stroke-dashoffset,stroke] duration-300 ease-linear ${ready ? 'stroke-basil-500' : 'stroke-ocean-500'}`}
        />
      </svg>
      {ready ? (
        <span className="relative flex flex-col items-center animate-pop-in">
          <span className="grid size-9 place-items-center rounded-full bg-basil-600 text-white">
            <Check className="size-5" strokeWidth={3} aria-hidden="true" />
          </span>
          <span className="mt-1 text-xs font-extrabold text-basil-700">Ready</span>
        </span>
      ) : (
        <span className="relative flex flex-col items-center">
          <span className="sr-only">Time left: </span>
          <span className="mono text-[22px] leading-none font-bold tracking-tight text-ink-900">{mmss(READY_AT - elapsed)}</span>
          <span className="mt-1 text-[10px] font-bold tracking-wider text-ink-500 uppercase">left</span>
        </span>
      )}
    </div>
  )
}

function StageStepper({ stageIdx }) {
  const allDone = stageIdx === STAGES.length - 1
  return (
    <div className="relative">
      <span aria-hidden="true" className="absolute top-[17px] right-[16.66%] left-[16.66%] h-1 rounded-full bg-paper-2" />
      <span
        aria-hidden="true"
        className={`absolute top-[17px] left-[16.66%] h-1 rounded-full transition-[width,background-color] duration-500 ${allDone ? 'bg-basil-500' : 'bg-ocean-500'}`}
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
              <span className={`relative grid size-9 place-items-center rounded-full transition-colors duration-500 ${circle}`}>
                {current && (
                  <span className="absolute inset-0 animate-ping rounded-full bg-ocean-300 opacity-50 motion-reduce:hidden" aria-hidden="true" />
                )}
                <Icon className="relative size-4" aria-hidden="true" />
              </span>
              <span className={`mt-1.5 text-xs font-bold ${reached ? 'text-ink-900' : 'text-ink-500'}`}>{s.label}</span>
              <span className="mono text-[10px] font-semibold text-ink-500">{time}</span>
              <span className="sr-only">{i < stageIdx || allDone ? ', done' : current ? ', in progress' : ', not started'}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

const ITEM_CHIP = {
  waiting: { label: 'Waiting', icon: Clock, cls: 'bg-paper-2 text-ink-700 ring-line' },
  cooking: { label: 'Cooking', icon: Flame, cls: 'bg-saffron-50 text-saffron-700 ring-saffron-200' },
  ready: { label: 'Ready', icon: Check, cls: 'bg-basil-50 text-basil-700 ring-basil-200' },
}

function ItemRow({ item, status }) {
  const chip = ITEM_CHIP[status]
  const Icon = chip.icon
  return (
    <li className="flex items-center gap-3 py-2.5">
      <span
        className={`grid size-9 shrink-0 place-items-center rounded-xl text-lg transition-colors duration-500 ${
          status === 'ready' ? 'bg-basil-50' : 'bg-paper-2'
        }`}
        aria-hidden="true"
      >
        {item.emoji}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-bold text-ink-900">{item.name}</span>
        <span className="block truncate text-[11px] font-semibold text-ink-500">
          <span className="mono">×{item.qty}</span>
          {item.portion === 'Half' ? ' · Half' : ''} · {item.station}
        </span>
      </span>
      <span key={status} className={`chip shrink-0 animate-pop-in px-2 py-0.5 text-[11px] font-bold ring-1 ${chip.cls}`}>
        <Icon className="size-3" aria-hidden="true" />
        {chip.label}
      </span>
    </li>
  )
}

export default function TrackingPhone({ elapsed }) {
  const stageIdx = stageIndexAt(elapsed)
  const ready = stageIdx === 2
  const msg = STAGE_MESSAGES[stageIdx]
  const readyCount = TRACKED_ITEMS.filter((it) => itemStatusAt(it, elapsed) === 'ready').length

  return (
    <PhoneFrame path="/order" label={`Order tracking screen for order ${ORDER_ID}, ${TABLE.label}`}>
      <div className="scroll-thin h-full overflow-y-auto">
        <GuestAppBar subtitle={`${TABLE.label} · Order ${ORDER_ID}`} />

        <div className="space-y-4 px-4 pt-4 pb-6">
          {/* Countdown */}
          <div className={`flex items-center gap-4 rounded-3xl p-3 pr-4 ring-1 transition-colors duration-500 ${ready ? 'bg-basil-50 ring-basil-100' : 'bg-ocean-50 ring-ocean-100'}`}>
            <ProgressRing elapsed={elapsed} />
            <div className="min-w-0">
              <p className={`text-[10px] font-bold tracking-wider uppercase ${ready ? 'text-basil-700' : 'text-ocean-700'}`}>
                {ready ? 'Ready at' : 'Estimated ready'}
              </p>
              <p className="mono mt-0.5 text-xl font-bold text-ink-900">{clockAt(READY_AT)}</p>
              <p className="mt-1 text-[11px] leading-snug font-semibold text-ink-700">
                <span className="mono">{readyCount}</span> of <span className="mono">{TRACKED_ITEMS.length}</span> items ready
              </p>
              {!ready && <LiveDot className="mt-2" />}
            </div>
          </div>

          <StageStepper stageIdx={stageIdx} />

          {/* Stage message */}
          {ready ? (
            <div key="ready" className="flex animate-pop-in items-start gap-3 rounded-2xl bg-basil-600 p-3.5 text-white shadow-soft">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/15 text-lg" aria-hidden="true">
                🛎️
              </span>
              <span>
                <span className="block text-sm font-extrabold">{msg.title}</span>
                <span className="mt-0.5 block text-xs leading-snug">{msg.text}</span>
              </span>
            </div>
          ) : (
            <div key={stageIdx} className="animate-pop-in rounded-2xl bg-white p-3.5 ring-1 ring-line">
              <p className="text-sm font-extrabold text-ink-900">{msg.title}</p>
              <p className="mt-0.5 text-xs leading-snug text-ink-500">{msg.text}</p>
            </div>
          )}

          {/* Items */}
          <div>
            <div className="flex items-baseline justify-between">
              <h3 className="text-xs font-extrabold tracking-wider text-ink-900 uppercase">Your items</h3>
              <p className="mono text-[11px] font-semibold text-ink-500">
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
    </PhoneFrame>
  )
}
