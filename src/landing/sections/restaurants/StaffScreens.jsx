// The three staff screens of the "For restaurants" section, recomposed for v3:
// floor staff console, kitchen display (KDS) and manager view. State (sent /
// acknowledged) lives in ForRestaurants so all three, and the 3D floor, stay in sync.

import { useEffect, useRef, useState } from 'react'
import { BellRing, Check, ChefHat, Send } from 'lucide-react'
import { formatINR } from '../../../data/menu.js'
import { useElapsed } from '../../../lib/hooks.js'
import { prefersReducedMotion, useCountUp } from '../../../lib/motion.js'
import { MANAGER, STATIONS, T5_TICKETS, T7_ORDER, T7_TICKETS } from './data.js'
import { FLOOR_MAP, TABLE_STATES } from './floor.js'

const ACTION_BTN = 'btn-clay-ink shrink-0 gap-1.5 px-3 py-1.5 text-xs'
const DONE_BTN =
  'inline-flex shrink-0 cursor-default items-center gap-1.5 rounded-full bg-basil-50 px-3 py-1.5 text-xs font-bold text-basil-700 ring-1 ring-basil-200'
const LABEL = 'text-[10px] font-extrabold tracking-wider text-ink-500 uppercase'

/** 3D flip (Web Animations) whenever `value` changes after the first render. */
function useFlipOnChange(value, { from = 'rotateX(88deg)', delay = 0 } = {}) {
  const ref = useRef(null)
  const prev = useRef(value)
  useEffect(() => {
    if (prev.current === value) return
    prev.current = value
    const el = ref.current
    if (!el || typeof el.animate !== 'function' || prefersReducedMotion()) return
    const anim = el.animate(
      [
        { transform: `perspective(520px) ${from}`, opacity: 0.35 },
        { transform: 'perspective(520px) rotateX(0deg) rotateY(0deg)', opacity: 1 },
      ],
      { duration: 620, delay, easing: 'cubic-bezier(.2,.9,.3,1.15)', fill: 'backwards' },
    )
    return () => anim.cancel()
  }, [value, from, delay])
  return ref
}

/** 3D drop-in (hinged at the top) when the element first mounts, if `active`. */
function useDropIn(active, delay = 0) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!active || !el || typeof el.animate !== 'function' || prefersReducedMotion()) return
    const anim = el.animate(
      [
        { transform: 'perspective(520px) rotateX(-100deg) translateY(-6px)', opacity: 0 },
        { transform: 'perspective(520px) rotateX(0deg) translateY(0)', opacity: 1 },
      ],
      { duration: 700, delay, easing: 'cubic-bezier(.2,.9,.3,1.2)', fill: 'backwards' },
    )
    return () => anim.cancel()
  }, [active, delay])
  return ref
}

/** True while the element is on (or near) the screen, so live timers don't tick off screen. */
function useInView(ref) {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: '150px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return inView
}

/* ------------------------------------------------------------------ staff console */

function MapTile({ id, state }) {
  const s = TABLE_STATES[state]
  const ref = useFlipOnChange(state)
  return (
    <li ref={ref} className={`relative origin-bottom rounded-xl px-2.5 py-2 ring-1 transition-colors duration-500 ${s.cls}`}>
      <span className="flex items-center gap-1.5">
        <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${s.dot}`} />
        <span className="gmono text-xs font-bold text-ink-900">{id}</span>
      </span>
      <span className={`mt-0.5 block truncate text-[10px] font-bold ${s.text}`}>{s.label}</span>
      {s.alert && (
        <span
          aria-hidden="true"
          className="absolute top-2 right-2 size-2 animate-pulse-ring rounded-full bg-tomato-500 motion-reduce:animate-none"
        />
      )}
    </li>
  )
}

function IncomingRow({ icon: Icon, iconCls, title, sub, done, doneLabel, actionLabel, actionIcon: ActionIcon, onAction }) {
  return (
    <li className="flex flex-wrap items-center gap-2 rounded-xl bg-white p-2 ring-1 ring-line">
      <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${iconCls}`}>
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <span className="min-w-[7rem] flex-1 text-[11px] leading-tight">
        <span className="block truncate font-extrabold text-ink-900">{title}</span>
        <span className="block truncate font-semibold text-ink-500">{sub}</span>
      </span>
      <button
        type="button"
        onClick={done ? undefined : onAction}
        aria-disabled={done || undefined}
        className={`ml-auto ${done ? DONE_BTN : ACTION_BTN}`}
      >
        {done ? <Check className="size-3" strokeWidth={3} aria-hidden="true" /> : ActionIcon && <ActionIcon className="size-3" aria-hidden="true" />}
        {done ? doneLabel : actionLabel}
      </button>
    </li>
  )
}

/** Floor staff: live table map + incoming order and request, each one tap. */
export function StaffConsole({ states, sent, acked, onSend, onAck }) {
  return (
    <div className="grid gap-3">
      <div>
        <p className={`mb-1.5 flex justify-between px-0.5 ${LABEL}`}>
          <span>Table map</span>
          <span className="gmono normal-case">6 of 12</span>
        </p>
        <ul aria-label="Table map" className="grid grid-cols-3 gap-1.5">
          {FLOOR_MAP.map((t) => (
            <MapTile key={t.id} id={t.id} state={states[t.id] ?? t.state} />
          ))}
        </ul>
      </div>
      <div>
        <p className={`mb-1.5 px-0.5 ${LABEL}`}>Incoming</p>
        <ul aria-label="Incoming" className="grid gap-1.5 pb-1">
          <IncomingRow
            icon={ChefHat}
            iconCls="bg-ocean-100 text-ocean-700"
            title="T7 · New order"
            sub={`${T7_ORDER.count} items · ${formatINR(T7_ORDER.total)}`}
            done={sent}
            doneLabel="Sent"
            actionLabel="Send to kitchen"
            actionIcon={Send}
            onAction={onSend}
          />
          <IncomingRow
            icon={BellRing}
            iconCls="bg-tomato-100 text-tomato-700"
            title="T5 · Water ×4"
            sub={acked ? 'Guest sees: on the way' : 'Asked 40s ago'}
            done={acked}
            doneLabel="Done"
            actionLabel="Acknowledge"
            onAction={onAck}
          />
        </ul>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ kitchen display */

function Ticket({ ticket, fresh, delay, running }) {
  const [since] = useState(() => Date.now() - ticket.startedAgo * 1000)
  const [live] = useState(() => !prefersReducedMotion())
  const { seconds, label } = useElapsed(since, live && running)
  const ref = useDropIn(fresh, delay)
  const late = seconds >= 10 * 60
  const shown = ticket.items.slice(0, 2)
  const more = ticket.items.length - shown.length
  return (
    <li
      ref={ref}
      className={`origin-top overflow-hidden rounded-lg bg-white shadow-[0_2px_0_var(--color-line-strong)] ring-1 ${
        fresh ? 'ring-ocean-300' : 'ring-line'
      }`}
    >
      <div className={`flex items-center justify-between gap-1 px-1.5 py-1 ${fresh ? 'bg-ocean-50' : 'bg-canvas'}`}>
        <span className="gmono text-[10px] font-bold text-ink-900">{ticket.table}</span>
        <span className={`gmono text-[10px] font-bold ${late ? 'text-tomato-700' : 'text-basil-700'}`}>
          <span className="sr-only">waiting </span>
          {label}
        </span>
      </div>
      <ul className="space-y-0.5 px-1.5 pt-1 pb-1.5">
        {shown.map((it) => (
          <li key={it.name} className="truncate text-[10px] leading-tight font-semibold text-ink-700">
            {it.qty > 1 && <span className="gmono font-bold text-ink-900">{it.qty}× </span>}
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
export function KitchenDisplay({ sent }) {
  const ref = useRef(null)
  const inView = useInView(ref)
  const tickets = sent ? [...T5_TICKETS, ...T7_TICKETS] : T5_TICKETS
  return (
    <div ref={ref} className="grid grid-cols-3 gap-1.5 sm:gap-2">
      {STATIONS.map((st, si) => {
        const list = tickets.filter((t) => t.station === st)
        return (
          <div key={st} className="min-w-0 rounded-xl bg-canvas-2 p-1.5 ring-1 ring-line">
            <p className="mb-1.5 flex items-center justify-between gap-1 px-0.5 text-[10px] font-extrabold tracking-wider text-ink-700 uppercase">
              <span className="truncate">{st}</span>
              <span className="gmono rounded-full bg-white px-1.5 text-ink-700 ring-1 ring-line">{list.length}</span>
            </p>
            <ul aria-label={`${st} station tickets`} className="grid gap-1.5">
              {list.map((t) => (
                <Ticket key={t.key} ticket={t} fresh={t.table === T7_ORDER.table} delay={si * 140} running={inView} />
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

/* ------------------------------------------------------------------ manager */

/** Manager: occupancy, orders and revenue for today. */
export function ManagerView({ sent }) {
  const orders = useCountUp(MANAGER.orders + (sent ? 1 : 0))
  const revenue = useCountUp(MANAGER.revenue + (sent ? T7_ORDER.total : 0))
  const last = MANAGER.hourly.length - 1
  const hourly = MANAGER.hourly.map((v, i) => (i === last && sent ? v + T7_ORDER.total : v))
  return (
    <div className="grid gap-2">
      <div className="rounded-xl bg-white p-2.5 ring-1 ring-line">
        <div className="flex items-baseline justify-between gap-2">
          <span className={LABEL}>Tables in use</span>
          <span className="gmono text-sm font-bold text-ink-900">
            {MANAGER.occupied}/{MANAGER.tables}
          </span>
        </div>
        <div className="mt-2 grid grid-cols-12 gap-1" aria-hidden="true">
          {Array.from({ length: MANAGER.tables }, (_, i) => (
            <span
              key={i}
              className={`h-2.5 rounded-sm ${i < MANAGER.occupied ? 'bg-basil-500 shadow-[0_2px_0_var(--color-basil-700)]' : 'bg-canvas-2 ring-1 ring-line'}`}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-white p-2.5 ring-1 ring-line">
          <p className={LABEL}>Orders today</p>
          <p className="mt-1 flex items-center gap-1.5">
            <span className="gmono text-base font-bold text-ink-900">{orders}</span>
            {sent && <span className="pill animate-pop-in bg-basil-50 px-1.5 py-0 text-[10px] text-basil-700 ring-1 ring-basil-200">+1</span>}
          </p>
        </div>
        <div className="rounded-xl bg-white p-2.5 ring-1 ring-line">
          <p className={LABEL}>Revenue</p>
          <p className="gmono mt-1 truncate text-base font-bold text-ink-900">{formatINR(revenue)}</p>
        </div>
      </div>

      <div className="rounded-xl bg-white p-2.5 ring-1 ring-line">
        <p className={LABEL}>Revenue by hour</p>
        <div className="mt-2 flex h-16 items-end gap-1.5" aria-hidden="true">
          {hourly.map((v, i) => (
            <span
              key={MANAGER.hours[i]}
              className={`flex-1 rounded-t-md transition-[height] duration-700 ${
                i === last
                  ? 'bg-linear-to-b from-basil-500 to-basil-600 shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_0_0_1px_var(--color-basil-600)]'
                  : 'bg-linear-to-b from-basil-200 to-basil-300 shadow-[inset_0_1px_0_rgb(255_255_255/0.6)]'
              }`}
              style={{ height: `${Math.min(100, (v / MANAGER.chartMax) * 100)}%` }}
            />
          ))}
        </div>
        <div className="mt-1 flex gap-1.5" aria-hidden="true">
          {MANAGER.hours.map((h) => (
            <span key={h} className="gmono flex-1 text-center text-[9px] font-semibold text-ink-500">
              {h}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
