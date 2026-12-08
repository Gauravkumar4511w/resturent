import { ArrowDown, BellRing, Flame, ReceiptText, Sparkles } from 'lucide-react'
import { LiveDot, PhoneFrame } from '../../ui.jsx'
import { DEMO_TABLE } from '../../../lib/liveBus.js'
import { useElapsed } from '../../../lib/hooks.js'
import { RESTAURANT, STATIONS, formatINR } from '../../../data/menu.js'
import { REQUESTS } from './requests.js'
import { STAGE_IDS, shortId } from './demoOrder.js'
import { useCountUp, usePop } from './motion.js'

const STAGES = [
  { id: 'ordered', label: 'Ordered', icon: ReceiptText },
  { id: 'cooking', label: 'Cooking', icon: Flame },
  { id: 'ready', label: 'Ready', icon: BellRing },
]

const mmss = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

function listStations(lines) {
  const used = STATIONS.filter((st) => lines.some((l) => l.station === st))
  if (used.length === 0) return 'the kitchen'
  if (used.length === 1) return `the ${used[0]} station`
  return `the ${used.slice(0, -1).join(', ')} and ${used.at(-1)} stations`
}

function statusText(order, late) {
  if (order.stage === 'ready') return `Ready! Your server is bringing it to Table ${DEMO_TABLE}.`
  if (order.stage === 'cooking') {
    if (late) return 'Plating up — any moment now.'
    const used = STATIONS.filter((st) => order.lines.some((l) => l.station === st)).length
    return `Cooking — ${listStations(order.lines)} ${used > 1 ? 'are' : 'is'} on it.`
  }
  if (late) return 'Taking a moment longer — your server has been nudged.'
  return order.dispatched
    ? 'Confirmed by staff — your ticket is on the kitchen display.'
    : 'Order received — your server is confirming it now.'
}

/** Guest phone: live countdown, Ordered → Cooking → Ready stage bar, quick-request chips. */
export default function WaitPhone({ order, now, balance, bumpKey, requests, onToggleRequest }) {
  const stageIdx = STAGE_IDS.indexOf(order.stage)
  const ready = order.stage === 'ready'
  const remaining = ready ? 0 : Math.max(0, order.readyAt - now)
  const late = !ready && remaining <= 0
  const span = Math.max(1, order.readyAt - order.placedAt)
  const timeProgress = ready ? 1 : Math.min(1, Math.max(0, (now - order.placedAt) / span))
  const shownBalance = useCountUp(balance)
  const pillRef = usePop(bumpKey)
  const visible = order.lines.slice(0, 3)
  const more = order.lines.length - visible.length

  return (
    <PhoneFrame path="/order" label="Guest mobile web app — order tracking screen">
      <div className="flex flex-col gap-3 px-4 pt-3 pb-5">
        <header className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-display text-lg leading-tight font-semibold">{RESTAURANT.name}</p>
            <p className="mt-0.5 text-[11px] text-char-600">
              Table {DEMO_TABLE} · Order <span className="mono">{shortId(order.id)}</span>
            </p>
          </div>
          <span
            ref={pillRef}
            className="chip shrink-0 bg-char-900 text-cream-50"
            aria-label={`Loyalty balance: ${balance.toLocaleString('en-IN')} points`}
          >
            <Sparkles className="size-3 text-ember-400" aria-hidden="true" />
            <span className="mono" aria-hidden="true">
              {shownBalance.toLocaleString('en-IN')}
            </span>
            <span aria-hidden="true">pts</span>
          </span>
        </header>

        {/* Live tracker */}
        <div className="relative overflow-hidden rounded-2xl bg-char-900 p-4 text-cream-50">
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -top-16 -right-10 size-40 rounded-full blur-2xl transition-colors duration-700 ${
              ready ? 'bg-herb-500/25' : 'bg-ember-500/25'
            }`}
          />
          <div className="relative flex items-center justify-between">
            <p className="font-mono text-[10px] font-semibold tracking-widest text-cream-200/60 uppercase">
              {ready ? 'Your food' : late ? 'Running a little late' : 'Est. ready in'}
            </p>
            <LiveDot />
          </div>
          <p
            role="timer"
            aria-label={ready ? 'Order ready' : late ? 'Almost there' : `Estimated time remaining ${mmss(remaining)}`}
            className={`relative mono mt-1 text-5xl font-semibold tracking-tight ${
              ready ? 'text-herb-400' : late ? 'text-saffron-400' : 'text-cream-50'
            }`}
          >
            {ready ? 'Ready' : late ? 'Soon' : mmss(remaining)}
          </p>
          <div className="relative mt-3 h-1 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
            <div
              className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${ready ? 'bg-herb-400' : 'bg-ember-500'}`}
              style={{ width: `${timeProgress * 100}%` }}
            />
          </div>

          {/* Stage bar: Ordered → Cooking → Ready */}
          <ol className="relative mt-4 grid grid-cols-3" aria-label="Order progress">
            <span aria-hidden="true" className="absolute top-4 right-[16.66%] left-[16.66%] h-0.5 rounded bg-white/10" />
            <span
              aria-hidden="true"
              className={`absolute top-4 left-[16.66%] h-0.5 rounded transition-[width] duration-700 ${ready ? 'bg-herb-400' : 'bg-ember-500'}`}
              style={{ width: `${stageIdx * 33.33}%` }}
            />
            {STAGES.map((s, idx) => {
              const Icon = s.icon
              const done = idx < stageIdx || (ready && idx === stageIdx)
              const current = idx === stageIdx && !ready
              return (
                <li
                  key={s.id}
                  className="relative flex flex-col items-center gap-1.5"
                  aria-current={idx === stageIdx ? 'step' : undefined}
                >
                  <span
                    className={`grid size-8 place-items-center rounded-full ring-2 transition-colors duration-500 ${
                      done
                        ? ready
                          ? 'bg-herb-400 text-char-950 ring-herb-400'
                          : 'bg-ember-500 text-char-950 ring-ember-500'
                        : current
                          ? 'bg-char-900 text-ember-400 ring-ember-500'
                          : 'bg-char-800 text-cream-200/40 ring-white/10'
                    }`}
                  >
                    <Icon className={`size-4 ${current ? 'animate-pulse' : ''}`} aria-hidden="true" />
                  </span>
                  <span className={`text-[11px] font-semibold ${idx <= stageIdx ? 'text-cream-50' : 'text-cream-200/45'}`}>
                    {s.label}
                  </span>
                  <span className="sr-only">{idx < stageIdx || done ? '(done)' : current ? '(in progress)' : '(next)'}</span>
                </li>
              )
            })}
          </ol>
          <p aria-live="polite" className="relative mt-3 min-h-8 text-xs leading-snug text-cream-200/75">
            {statusText(order, late)}
          </p>
        </div>

        {/* Order summary */}
        <div className="rounded-2xl bg-white p-3 ring-1 ring-char-900/10">
          <div className="flex items-center justify-between font-mono text-[10px] font-semibold tracking-widest text-char-600 uppercase">
            <span>Your order</span>
            <span className="tabular-nums">{formatINR(order.total)}</span>
          </div>
          <ul className="mt-2 space-y-1 text-[13px]">
            {visible.map((l) => (
              <li key={l.key} className="flex items-baseline justify-between gap-2">
                <span className="truncate">{l.name}</span>
                <span className="mono shrink-0 text-char-600">×{l.qty}</span>
              </li>
            ))}
          </ul>
          {more > 0 && <p className="mt-1 text-[11px] text-char-600">+{more} more</p>}
        </div>

        {/* Quick requests */}
        <div>
          <p className="font-mono text-[10px] font-semibold tracking-widest text-char-600 uppercase">Need something?</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {REQUESTS.map((r) => (
              <RequestChip
                key={r.type}
                type={r.type}
                icon={r.icon}
                pendingAt={requests[r.type]}
                onToggle={() => onToggleRequest(r.type)}
              />
            ))}
          </div>
          <p className="mt-2 text-[11px] leading-snug text-char-600">
            One tap raises an instant HELP alert on your server's live table map. Tap again to cancel.
          </p>
          {requests.Bill != null && (
            <a
              href="#checkout"
              className="mt-2 inline-flex items-center gap-1 text-[12px] font-bold text-ember-700 underline-offset-2 hover:underline"
            >
              Or split &amp; pay from your phone
              <ArrowDown className="size-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </PhoneFrame>
  )
}

function RequestChip({ type, icon: Icon, pendingAt, onToggle }) {
  const pending = pendingAt != null
  const { label } = useElapsed(pendingAt ?? 0, pending)
  return (
    <button
      type="button"
      aria-pressed={pending}
      aria-label={`Request ${type}`}
      onClick={onToggle}
      className={`relative flex cursor-pointer flex-col items-center gap-1 rounded-2xl px-1.5 py-2.5 text-center ring-1 transition active:scale-[0.97] ${
        pending
          ? 'bg-char-900 text-cream-50 ring-char-900'
          : 'bg-white text-char-900 ring-char-900/12 hover:ring-ember-500/60'
      }`}
    >
      {pending && (
        <span className="absolute top-2 right-2 flex size-2" aria-hidden="true">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-chili-400 opacity-70 motion-reduce:hidden" />
          <span className="relative inline-flex size-2 rounded-full bg-chili-400" />
        </span>
      )}
      <Icon className={`size-5 ${pending ? 'text-chili-400' : 'text-ember-600'}`} aria-hidden="true" />
      <span className="text-[13px] font-bold">{type}</span>
      <span className={`text-[10px] leading-tight font-semibold ${pending ? 'text-cream-200/80' : 'text-char-600'}`}>
        {pending ? (
          <>
            Staff notified
            <span className="mono block text-cream-50">{label}</span>
          </>
        ) : (
          'Tap to ask'
        )}
      </span>
    </button>
  )
}
