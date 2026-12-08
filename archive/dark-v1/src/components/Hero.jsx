import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Check,
  ChefHat,
  Droplets,
  Flame,
  MonitorSmartphone,
  Pause,
  Play,
  QrCode,
  Radio,
  Smartphone,
  Wallet,
  Zap,
} from 'lucide-react'
import { PhoneFrame, ScreenFrame, LiveDot } from './ui.jsx'

/*
 * Hero: a self-playing loop of one order moving across the three
 * synchronized screens. It runs on local state only (it never emits
 * on the live bus) so it can't create tickets in the demos below.
 */

const STEPS = [
  { key: 'browse', event: 'guest browsing · table T5', ms: 2400 },
  { key: 'placed', event: 'order:placed → staff console', ms: 2400 },
  { key: 'dispatched', event: 'order:dispatched → kitchen', ms: 2400 },
  { key: 'cooking', event: 'order:stage → cooking', ms: 2600 },
  { key: 'help', event: 'help:request → table map', ms: 2600 },
  { key: 'ready', event: 'order:stage → ready', ms: 3200 },
]

const ORDER = [
  { name: 'Butter Chicken', qty: 1, price: 420, station: 'Curry', mod: 'Medium' },
  { name: 'Garlic Naan', qty: 2, price: 180, station: 'Tandoor', mod: '' },
  { name: 'Mango Lassi', qty: 1, price: 150, station: 'Drinks', mod: '' },
]

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!mq) return
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

export default function Hero() {
  const reduced = usePrefersReducedMotion()
  const [paused, setPaused] = useState(false)
  const playing = !paused && !reduced
  const [step, setStep] = useState(0)
  // Reduced motion: hold a single, information-rich frame instead of looping.
  const shownStep = reduced ? 4 : step

  useEffect(() => {
    if (!playing) return
    const t = setTimeout(() => setStep((s) => (s + 1) % STEPS.length), STEPS[step].ms)
    return () => clearTimeout(t)
  }, [step, playing])

  const at = (k) => shownStep >= STEPS.findIndex((s) => s.key === k)

  return (
    <section id="top" className="relative overflow-hidden pt-28 pb-20 md:pt-36 md:pb-28">
      <div className="ember-glow pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="grid-lines pointer-events-none absolute inset-0 [mask-image:radial-gradient(70%_60%_at_60%_20%,black,transparent)]" aria-hidden="true" />

      <div className="container-x relative grid items-center gap-14 lg:grid-cols-[1.02fr_1fr] lg:gap-10">
        {/* Copy */}
        <div>
          <p className="chip chip-ember">
            <Radio className="size-3.5" aria-hidden="true" />
            Real-time dine-in restaurant platform
          </p>
          <h1 className="mt-6 font-display text-[2.6rem] leading-[1.02] font-semibold tracking-tight text-balance text-cream-50 sm:text-6xl xl:text-[4.25rem]">
            From table scan to final bill,{' '}
            <span className="relative whitespace-nowrap text-ember-400">
              every screen
              <svg viewBox="0 0 300 14" className="absolute -bottom-2 left-0 w-full text-ember-500/70" aria-hidden="true">
                <path d="M2 10 C 80 2, 200 2, 298 8" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </span>{' '}
            in sync.
          </h1>
          <p className="lead mt-7">
            Guests scan the QR on their table and order straight from the browser — no app download. Staff, kitchen and
            managers see every order, request and payment the moment it happens, across three live-synced screens.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a href="#demo" className="btn-primary !px-7 !py-3.5 text-base">
              Book a live demo <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <a href="#guest" className="btn-ghost !px-7 !py-3.5 text-base">
              <QrCode className="size-4" aria-hidden="true" /> Try table T5 yourself
            </a>
          </div>

          <ul className="mt-10 grid max-w-xl grid-cols-1 gap-3 text-sm text-cream-200/80 sm:grid-cols-3">
            {[
              [Smartphone, 'Guest Mobile Web App'],
              [MonitorSmartphone, 'Staff Floor & Order Console'],
              [ChefHat, 'Kitchen Display System'],
            ].map(([Icon, label]) => (
              <li key={label} className="flex items-center gap-2.5 rounded-2xl bg-white/[0.03] px-3 py-2.5 ring-1 ring-white/[0.06]">
                <Icon className="size-4 shrink-0 text-ember-400" aria-hidden="true" />
                <span className="leading-tight font-semibold">{label}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Live triptych */}
        <div className="relative">
          <div className="mb-4 flex items-center justify-between gap-3">
            <p
              className="flex min-w-0 items-center gap-2 rounded-full bg-char-850 px-3 py-1.5 font-mono text-[11px] text-cream-200/80 ring-1 ring-white/[0.06]"
            >
              <Zap className="size-3.5 shrink-0 text-ember-400" aria-hidden="true" />
              <span className="truncate">socket · {STEPS[shownStep].event}</span>
            </p>
            {!reduced && (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="grid size-8 shrink-0 place-items-center rounded-full text-cream-200 ring-1 ring-white/15 hover:bg-white/5"
                aria-label={paused ? 'Play the sync animation' : 'Pause the sync animation'}
              >
                {paused ? <Play className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
              </button>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-[minmax(0,250px)_1fr] sm:items-center lg:grid-cols-1 xl:grid-cols-[minmax(0,240px)_1fr]">
            {/* Guest phone */}
            <div className="mx-auto w-full max-w-[250px]">
              <PhoneFrame table="T5" path="/menu">
                <HeroGuest step={shownStep} at={at} />
              </PhoneFrame>
            </div>

            <div className="grid min-w-0 gap-4">
              <ScreenFrame title="Staff Floor & Order Console" bodyClassName="p-3">
                <HeroStaff at={at} />
              </ScreenFrame>
              <ScreenFrame title="Kitchen Display System" bodyClassName="p-3">
                <HeroKitchen at={at} step={shownStep} />
              </ScreenFrame>
            </div>
          </div>
        </div>
      </div>

      {/* Fact strip */}
      <div className="container-x relative mt-20">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-white/[0.06] ring-1 ring-white/[0.06] md:grid-cols-4">
          {[
            ['0', 'app downloads — the table QR opens a web menu'],
            ['3', 'role-based screens kept in lockstep over WebSockets'],
            ['5', 'ways to pay: Cash, Card, Bank, Apple Pay, GPay/UPI'],
            ['1 tap', 'to call for water, napkins or the bill'],
          ].map(([n, l]) => (
            <div key={l} className="flex flex-col bg-char-950 p-6">
              <dt className="order-2 mt-2 text-sm leading-snug text-cream-200/60">{l}</dt>
              <dd className="order-1 font-display text-4xl font-semibold text-cream-50">{n}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

const STAGES = ['Ordered', 'Cooking', 'Ready']

function HeroGuest({ step, at }) {
  const stageIdx = at('ready') ? 2 : at('cooking') ? 1 : at('placed') ? 0 : -1
  const total = ORDER.reduce((s, i) => s + i.price, 0)
  return (
    <div className="flex h-[400px] flex-col px-3.5 pt-3 pb-3.5 text-[12px]">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-display text-[15px] leading-tight font-semibold">Spice Route Kitchen</p>
          <p className="text-[10px] font-semibold text-ember-600">Table T5 · no app needed</p>
        </div>
        <span className="grid size-7 place-items-center rounded-full bg-ember-500 text-char-950">
          <Flame className="size-3.5" aria-hidden="true" />
        </span>
      </div>

      <ul className="mt-3 space-y-1.5">
        {ORDER.map((i) => (
          <li key={i.name} className="flex items-center justify-between rounded-xl bg-cream-200/70 px-2.5 py-1.5">
            <span className="min-w-0 truncate font-semibold">
              {i.qty}× {i.name}
              {i.mod && <span className="ml-1 text-[9px] font-bold text-ember-600 uppercase">{i.mod}</span>}
            </span>
            <span className="mono text-char-600">₹{i.price}</span>
          </li>
        ))}
      </ul>

      {stageIdx < 0 ? (
        <div className="mt-auto">
          <div className="mb-2 flex justify-between font-semibold">
            <span>Total</span>
            <span className="mono">₹{total}</span>
          </div>
          <div className="relative rounded-full bg-ember-500 py-2.5 text-center font-bold text-char-950">
            Place order
            <span className="absolute inset-0 animate-ping rounded-full ring-2 ring-ember-500/60 motion-reduce:hidden" aria-hidden="true" />
          </div>
        </div>
      ) : (
        <div className="mt-3 flex flex-1 flex-col">
          <div className="rounded-2xl bg-char-900 p-3 text-cream-50">
            <div className="flex items-baseline justify-between">
              <span className="text-[10px] tracking-wider text-cream-300/70 uppercase">Ready in</span>
              <span className="mono text-lg font-semibold text-ember-300">
                {stageIdx === 2 ? '00:00' : stageIdx === 1 ? '11:42' : '14:00'}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1">
              {STAGES.map((s, i) => (
                <div key={s}>
                  <div
                    className={`h-1.5 rounded-full transition-colors duration-500 ${
                      i <= stageIdx ? (stageIdx === 2 ? 'bg-herb-400' : 'bg-ember-500') : 'bg-white/10'
                    }`}
                  />
                  <p className={`mt-1 text-[9px] font-semibold ${i <= stageIdx ? 'text-cream-50' : 'text-cream-300/40'}`}>{s}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {['Water', 'Napkins', 'Bill'].map((c) => {
              const on = c === 'Water' && at('help') && step < 5
              return (
                <span
                  key={c}
                  className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 transition ${
                    on ? 'bg-chili-500 text-white ring-chili-500' : 'bg-white text-char-700 ring-char-900/10'
                  }`}
                >
                  {c === 'Water' && <Droplets className="size-3" aria-hidden="true" />}
                  {on ? 'Staff notified' : c}
                </span>
              )
            })}
          </div>
          <div className="mt-auto flex items-center justify-between rounded-xl bg-ember-500/10 px-2.5 py-2 text-[10px] font-semibold text-ember-700">
            <span className="flex items-center gap-1">
              <Wallet className="size-3" aria-hidden="true" /> +75 loyalty pts
            </span>
            {stageIdx === 2 ? (
              <span className="flex items-center gap-1 text-herb-500">
                <Check className="size-3" aria-hidden="true" /> On its way
              </span>
            ) : (
              <span>Spice trivia →</span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function HeroStaff({ at }) {
  const tables = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8']
  const help = at('help') && !at('ready')
  return (
    <div className="grid gap-3 text-[11px]">
      <div className="space-y-1.5">
        {at('placed') && (
          <div
            className={`animate-slide-in rounded-xl p-2 ring-1 transition-colors ${
              at('dispatched') ? 'bg-char-800 ring-white/[0.06]' : 'bg-ember-500/15 ring-ember-500/40'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-cream-50">
                T5 <span className="mono font-normal text-cream-300/60">#1043</span>
              </span>
              {at('dispatched') ? (
                <span className="text-[9px] font-bold text-herb-400 uppercase">Sent to KDS</span>
              ) : (
                <span className="rounded bg-ember-500 px-1.5 py-0.5 text-[9px] font-bold text-char-950">NEW · Dispatch</span>
              )}
            </div>
            <p className="mt-0.5 truncate text-cream-300/70">Butter Chicken, 2× Garlic Naan, Mango Lassi</p>
          </div>
        )}
        <div className="rounded-xl bg-char-800 p-2 ring-1 ring-white/[0.06]">
          <div className="flex items-center justify-between">
            <span className="font-bold text-cream-50">
              T2 <span className="mono font-normal text-cream-300/60">#1038</span>
            </span>
            <span className="text-[9px] font-bold text-herb-400 uppercase">Sent to KDS</span>
          </div>
          <p className="mt-0.5 truncate text-cream-300/70">Paneer Tikka, Dal Makhani</p>
        </div>
      </div>
      <div>
        <p className="mb-1.5 text-[9px] font-bold tracking-wider text-cream-300/50 uppercase">Live table map</p>
        <div className="grid grid-cols-8 gap-1">
          {tables.map((t) => {
            const isT5 = t === 'T5'
            const busy = ['T2', 'T3', 'T7'].includes(t) || (isT5 && at('placed'))
            return (
              <div
                key={t}
                className={`relative grid h-8 place-items-center rounded-lg text-[10px] font-bold transition-colors ${
                  isT5 && help
                    ? 'animate-pulse-ring bg-chili-500 text-white'
                    : busy
                      ? 'bg-ember-500/25 text-ember-200'
                      : 'bg-white/[0.05] text-cream-300/50'
                }`}
              >
                {isT5 && help ? 'HELP' : t}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function HeroKitchen({ at, step }) {
  const cols = ['Tandoor', 'Curry', 'Drinks']
  const ready = at('ready')
  return (
    <div className="grid grid-cols-3 gap-2 text-[11px]">
      {cols.map((c) => {
        const item = ORDER.find((o) => o.station === c)
        return (
          <div key={c} className="min-w-0 rounded-xl bg-char-850 p-2 ring-1 ring-white/[0.05]">
            <p className="mb-1.5 truncate text-[9px] font-bold tracking-wider text-ember-300 uppercase">{c}</p>
            {at('dispatched') ? (
              <div
                className={`animate-slide-in rounded-lg p-1.5 transition-colors ${
                  ready ? 'bg-herb-500/20 ring-1 ring-herb-400/40' : 'bg-cream-100 text-char-900'
                }`}
              >
                <div className="flex min-w-0 items-center justify-between gap-1">
                  <span className={`font-bold ${ready ? 'text-herb-400' : ''}`}>T5</span>
                  <span className={`mono truncate text-[10px] ${ready ? 'text-herb-400' : 'text-ember-600'}`}>
                    {ready ? 'DONE' : step >= 4 ? '04:12' : step >= 3 ? '02:05' : '00:03'}
                  </span>
                </div>
                <p className={`truncate ${ready ? 'text-cream-200/70' : 'text-char-700'}`}>
                  {item.qty}× {item.name}
                </p>
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-white/10 p-1.5 text-center text-[10px] text-cream-300/30">
                waiting…
              </div>
            )}
          </div>
        )
      })}
      <div className="col-span-3 flex items-center justify-between pt-0.5">
        <span className="text-[10px] text-cream-300/50">Split by station · live elapsed timers</span>
        <LiveDot />
      </div>
    </div>
  )
}
