import { useEffect, useRef, useState } from 'react'
import { ChefHat, CircleCheck, Send, Split, Timer } from 'lucide-react'
import { LiveDot, Reveal, ScreenFrame, SectionHeader, TryHint } from '../ui.jsx'
import { EVENTS, emit, useLive } from '../../lib/liveBus.js'
import { useElapsed } from '../../lib/hooks.js'
import { STATIONS } from '../../data/menu.js'
import { SEED_KITCHEN, fmtOrderId, itemCount, normalizeItems, splitByStation } from './ops/orderUtils.js'
import { STATION_ICON } from './ops/tableStatus.js'
import { Modifiers } from './ops/OrderBits.jsx'

const CLEAR_AFTER = 5000 // bumped tickets fade off the screen after this
const FRESH_FOR = 8000 // highlight on newly dispatched tickets
const MAX_ORDERS = 8
const sameId = (a, b) => String(a) === String(b)

/** Split a dispatched order into per-station parts. */
function toKdsOrder(o, fresh) {
  const parts = {}
  for (const [station, items] of Object.entries(splitByStation(normalizeItems(o.items)))) {
    parts[station] = { items, bumpedAt: null }
  }
  return { id: o.id, table: o.table, dispatchedAt: o.dispatchedAt ?? Date.now(), fresh, parts }
}

/** Mark every station part of an order as bumped (kept parts keep their original bump time). */
function bumpAll(order, at) {
  const parts = Object.fromEntries(
    Object.entries(order.parts).map(([s, p]) => [s, p.bumpedAt ? p : { ...p, bumpedAt: at }]),
  )
  return { ...order, fresh: false, parts }
}

/** Remove station parts that were bumped long enough ago; drop orders with nothing left. */
function prune(prev) {
  const cutoff = Date.now() - CLEAR_AFTER + 250
  return prev.flatMap((o) => {
    const entries = Object.entries(o.parts).filter(([, p]) => !(p.bumpedAt && p.bumpedAt <= cutoff))
    if (!entries.length) return []
    if (entries.length === Object.keys(o.parts).length) return [o]
    return [{ ...o, parts: Object.fromEntries(entries) }]
  })
}

const TONES = {
  ok: { bar: 'bg-herb-400 text-char-950', fill: 'bg-herb-400', label: 'on time' },
  warn: { bar: 'bg-saffron-400 text-char-950', fill: 'bg-saffron-400', label: 'running long' },
  late: { bar: 'bg-chili-400 text-char-950', fill: 'bg-chili-400', label: 'late' },
  done: { bar: 'bg-herb-400 text-char-950', fill: 'bg-herb-400', label: 'ready' },
}
const toneFor = (sec) => (sec >= 600 ? TONES.late : sec >= 300 ? TONES.warn : TONES.ok)

const FLOW = [
  { icon: Send, title: 'Staff dispatch', sub: 'One tap on the floor console', href: '#staff' },
  { icon: Split, title: 'Split by station', sub: 'Tandoor · Curry · Drinks' },
  { icon: Timer, title: 'Live timers', sub: 'Green → amber → red' },
  { icon: CircleCheck, title: 'Bump → Ready', sub: "Guest's stage bar flips", href: '#waiting' },
]

export default function KitchenDisplay() {
  const [orders, setOrders] = useState(() => SEED_KITCHEN.map((o) => toKdsOrder(o, false)))
  const [active, setActive] = useState(STATIONS[0])
  const [announcement, setAnnouncement] = useState('')
  const seen = useRef(new Set(SEED_KITCHEN.map((o) => String(o.id))))
  const readyIds = useRef(new Set()) // orders already declared ready (by us or by another screen)
  const timeouts = useRef(new Set())

  useEffect(() => {
    const pending = timeouts.current
    return () => {
      pending.forEach(clearTimeout)
      pending.clear()
    }
  }, [])

  const later = (fn, ms) => {
    const id = setTimeout(() => {
      timeouts.current.delete(id)
      fn()
    }, ms)
    timeouts.current.add(id)
  }

  // Staff hit "Dispatch to KDS" → split the ticket across stations.
  useLive(EVENTS.ORDER_DISPATCHED, (o) => {
    if (!o || o.id == null || seen.current.has(String(o.id))) return
    const alreadyReady = readyIds.current.has(String(o.id))
    const split = toKdsOrder(o, !alreadyReady)
    const order = alreadyReady ? bumpAll(split, Date.now()) : split
    const stations = Object.keys(order.parts)
    if (!stations.length) return
    seen.current.add(String(o.id))
    setOrders((prev) => (prev.some((x) => sameId(x.id, order.id)) ? prev : [...prev, order].slice(-MAX_ORDERS)))
    if (alreadyReady) {
      later(() => setOrders(prune), CLEAR_AFTER)
      return
    }
    later(() => setOrders((prev) => prev.map((x) => (sameId(x.id, order.id) ? { ...x, fresh: false } : x))), FRESH_FOR)
    // Defer so 'cooking' goes out after every ORDER_DISPATCHED listener has run (keeps the event log in order).
    queueMicrotask(() => emit(EVENTS.ORDER_STAGE, { id: o.id, table: o.table, stage: 'cooking' }))
    setAnnouncement(
      `Order ${fmtOrderId(o.id)} for table ${o.table} is on the kitchen screens: ${stations.join(', ')}.`,
    )
  })

  const bump = (id, station) => {
    const order = orders.find((o) => sameId(o.id, id))
    const part = order?.parts[station]
    if (!part || part.bumpedAt) return
    const now = Date.now()
    const allDone = Object.entries(order.parts).every(([s, p]) => s === station || p.bumpedAt)
    setOrders((prev) =>
      prev.map((o) =>
        sameId(o.id, id)
          ? { ...o, fresh: false, parts: { ...o.parts, [station]: { ...o.parts[station], bumpedAt: now } } }
          : o,
      ),
    )
    later(() => setOrders(prune), CLEAR_AFTER)
    if (allDone && !readyIds.current.has(String(id))) {
      readyIds.current.add(String(id))
      emit(EVENTS.ORDER_STAGE, { id, table: order.table, stage: 'ready' })
      setAnnouncement(`Order ${fmtOrderId(id)} for table ${order.table} is ready.`)
    }
  }

  // 'ready' from another screen (e.g. the guest demo's kitchen button) clears every station's ticket.
  // Our own 'ready' emit lands here too and is ignored because the id is already in readyIds.
  useLive(EVENTS.ORDER_STAGE, (o) => {
    if (o?.stage !== 'ready' || o.id == null || readyIds.current.has(String(o.id))) return
    readyIds.current.add(String(o.id))
    const order = orders.find((x) => sameId(x.id, o.id))
    if (!order) return
    const now = Date.now()
    setOrders((prev) => prev.map((x) => (sameId(x.id, o.id) ? bumpAll(x, now) : x)))
    later(() => setOrders(prune), CLEAR_AFTER)
    setAnnouncement(`Order ${fmtOrderId(o.id)} for table ${order.table} is ready.`)
  })

  const columns = STATIONS.map((station) => {
    const tickets = orders.filter((o) => o.parts[station])
    const open = tickets.filter((o) => !o.parts[station].bumpedAt)
    return {
      station,
      tickets,
      open: open.length,
      items: open.reduce((n, o) => n + itemCount(o.parts[station].items), 0),
      hasFresh: tickets.some((o) => o.fresh),
    }
  })
  const onLine = orders.filter((o) => Object.values(o.parts).some((p) => !p.bumpedAt))
  const oldest = onLine.length ? Math.min(...onLine.map((o) => o.dispatchedAt)) : null

  return (
    <section id="kitchen" className="section overflow-hidden bg-char-900">
      <div
        aria-hidden="true"
        className="grid-lines pointer-events-none absolute inset-0 [mask-image:radial-gradient(70%_55%_at_50%_35%,black,transparent)]"
      />
      <div className="container-x relative">
        <SectionHeader
          align="center"
          eyebrow="Kitchen display system"
          icon={ChefHat}
          title="Every station sees only its own fire."
          lead="Staff dispatch → kitchen sees only its station. Tikka goes to Tandoor, makhani to Curry, lassi to Drinks — no paper tickets, no shouting across the pass, and a live timer on every card that keeps pace with the rush."
        />

        <Reveal as="ol" delay={100} className="mx-auto mt-10 grid max-w-4xl grid-cols-2 gap-3 md:grid-cols-4">
          {FLOW.map((s, i) => {
            const Icon = s.icon
            const body = (
              <>
                <span className="mono text-[10px] font-bold text-ember-400">0{i + 1}</span>
                <Icon className="size-4 shrink-0 text-ember-300" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-cream-50">{s.title}</span>
                  <span className="block text-[11px] leading-snug text-cream-200/55">{s.sub}</span>
                </span>
              </>
            )
            const cls =
              'flex h-full items-center gap-2.5 rounded-2xl bg-char-850 px-3.5 py-3 ring-1 ring-white/[0.06] sm:gap-3 sm:px-4'
            return (
              <li key={s.title}>
                {s.href ? (
                  <a href={s.href} className={`${cls} transition hover:ring-ember-500/40`}>
                    {body}
                  </a>
                ) : (
                  <div className={cls}>{body}</div>
                )}
              </li>
            )
          })}
        </Reveal>

        <Reveal className="mt-10">
          <ScreenFrame title="Kitchen Display System" badge={<LiveDot label="Live · 3 stations" />}>
            {/* summary strip */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-white/[0.06] px-4 py-3 text-xs text-cream-200/70 sm:px-5">
              <span>
                <span className="mono font-bold text-cream-50">{onLine.length}</span> orders on the line
              </span>
              <OldestTicket since={oldest} />
              <ul aria-label="Timer colours" className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:ml-auto">
                <TimerKey swatch="bg-herb-400" label="< 5 min" />
                <TimerKey swatch="bg-saffron-400" label="5–10 min" />
                <TimerKey swatch="bg-chili-400" label="10 min +" />
              </ul>
            </div>

            <div className="p-3 sm:p-4">
              {/* small screens: one station at a time */}
              <div
                role="group"
                aria-label="Choose a kitchen station"
                className="flex gap-1 rounded-xl bg-char-850 p-1 ring-1 ring-white/[0.06] md:hidden"
              >
                {columns.map((c) => {
                  const Icon = STATION_ICON[c.station]
                  const on = c.station === active
                  return (
                    <button
                      key={c.station}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setActive(c.station)}
                      className={`relative flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-1.5 py-2 text-xs font-bold transition ${
                        on ? 'bg-ember-500 text-char-950' : 'text-cream-200/75 hover:bg-white/5'
                      }`}
                    >
                      <Icon className="hidden size-3.5 shrink-0 min-[400px]:block" aria-hidden="true" />
                      <span className="truncate">{c.station}</span>
                      <span className={`mono rounded-full px-1.5 text-[10px] ${on ? 'bg-char-950/15' : 'bg-white/10'}`}>
                        {c.items}
                        <span className="sr-only"> items</span>
                      </span>
                      {c.hasFresh && !on && (
                        <span className="absolute top-1 right-1 size-2 rounded-full bg-ember-400">
                          <span className="sr-only">, new ticket</span>
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>

              <div className="mt-3 grid gap-3 md:mt-0 md:grid-cols-3">
                {columns.map((c) => (
                  <StationColumn
                    key={c.station}
                    column={c}
                    hidden={c.station !== active}
                    onBump={(id) => bump(id, c.station)}
                  />
                ))}
              </div>
            </div>
          </ScreenFrame>
        </Reveal>

        <TryHint className="mt-5 justify-center text-center">
          Bump every station of an order — the guest's stage bar flips to Ready
        </TryHint>
        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>

        <dl className="mt-16 grid gap-px overflow-hidden rounded-3xl bg-white/[0.06] ring-1 ring-white/[0.06] sm:grid-cols-3">
          <Stat value="0" label="paper tickets">
            Orders reach the line the instant staff dispatch — nothing to print, lose or misread.
          </Stat>
          <Stat value="3" label="stations, split automatically">
            Each cook sees only their own items, with spice level and portion on every line.
          </Stat>
          <Stat value="1s" label="timer refresh">
            Every card counts up live: green under 5 minutes, amber under 10, red after that.
          </Stat>
        </dl>
      </div>
    </section>
  )
}

function OldestTicket({ since }) {
  const { label } = useElapsed(since ?? 0, since != null)
  return (
    <span>
      Oldest ticket <span className="mono font-bold text-cream-50">{since == null ? '—' : label}</span>
    </span>
  )
}

function TimerKey({ swatch, label }) {
  return (
    <li className="flex items-center gap-1.5">
      <span aria-hidden="true" className={`h-2 w-4 rounded-sm ${swatch}`} />
      <span className="mono text-[11px]">{label}</span>
    </li>
  )
}

function Stat({ value, label, children }) {
  return (
    <div className="bg-char-900 p-6 sm:p-7">
      <dt>
        <span className="font-display text-5xl font-semibold text-ember-400">{value}</span>
        <span className="mt-2 block text-sm font-semibold text-cream-50">{label}</span>
      </dt>
      <dd className="mt-2 text-sm leading-relaxed text-cream-200/60">{children}</dd>
    </div>
  )
}

function StationColumn({ column, hidden, onBump }) {
  const { station, tickets, items, open } = column
  const Icon = STATION_ICON[station]
  return (
    <div
      role="group"
      aria-label={`${station} station`}
      className={`${hidden ? 'hidden' : 'flex'} min-w-0 flex-col rounded-xl bg-char-850/70 ring-1 ring-white/[0.05] md:flex`}
    >
      <div className="flex items-center gap-2.5 border-b border-white/[0.06] px-3.5 py-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-ember-500/15 text-ember-400 ring-1 ring-ember-500/25">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <h3 className="font-display text-lg font-semibold text-cream-50">{station}</h3>
        <span className="ml-auto text-right leading-tight">
          <span className="mono block text-sm font-bold text-cream-50">
            {items} <span className="text-[10px] font-semibold tracking-wider text-cream-200/50 uppercase">items</span>
          </span>
          <span className="mono block text-[10px] tracking-wider text-cream-200/50 uppercase">
            {open} {open === 1 ? 'ticket' : 'tickets'}
          </span>
        </span>
      </div>
      <ol className="flex min-h-[280px] flex-col gap-3 p-3">
        {tickets.length === 0 ? (
          <li className="m-auto max-w-[14rem] py-10 text-center text-xs text-cream-200/45">
            <ChefHat className="mx-auto mb-2 size-6 text-cream-200/25" aria-hidden="true" />
            Station clear — waiting for the next dispatch.
          </li>
        ) : (
          tickets.map((o) => <KdsTicket key={o.id} order={o} station={station} onBump={() => onBump(o.id)} />)
        )}
      </ol>
    </div>
  )
}

function KdsTicket({ order, station, onBump }) {
  const part = order.parts[station]
  const bumped = Boolean(part.bumpedAt)
  const { seconds, label } = useElapsed(order.dispatchedAt, !bumped)
  const tone = bumped ? TONES.done : toneFor(seconds)
  const pct = Math.min(100, (seconds / 600) * 100)
  return (
    <li
      className={`overflow-hidden rounded-xl bg-char-800 transition duration-500 ${
        order.fresh
          ? 'animate-slide-in shadow-[0_0_0_6px_rgb(226_105_30/0.14)] ring-2 ring-ember-500'
          : 'ring-1 ring-white/[0.07]'
      } ${bumped ? 'opacity-50' : ''}`}
    >
      <div className={`flex items-center justify-between gap-2 px-3 py-2 ${tone.bar}`}>
        <span className="mono flex min-w-0 items-center gap-1.5 text-sm font-bold">
          {order.table}
          <span className="opacity-50">·</span>
          <span className="truncate">{fmtOrderId(order.id)}</span>
          {order.fresh && (
            <span className="rounded-full bg-char-950 px-1.5 py-px text-[9px] tracking-wider text-ember-300">NEW</span>
          )}
        </span>
        <span className="mono flex shrink-0 items-center gap-1 text-sm font-bold">
          {bumped ? (
            <CircleCheck className="size-4" aria-hidden="true" />
          ) : (
            <Timer className="size-4" aria-hidden="true" />
          )}
          {bumped ? 'Ready' : label}
          {!bumped && <span className="sr-only"> elapsed, {tone.label}</span>}
        </span>
      </div>
      {!bumped && (
        <div aria-hidden="true" className="h-1 bg-char-950/70">
          <div className={`h-full ${tone.fill} transition-[width] duration-1000 ease-linear`} style={{ width: `${pct}%` }} />
        </div>
      )}
      <ul className="space-y-2 px-3 py-3">
        {part.items.map((it) => (
          <li key={it.key} className="flex gap-2 text-sm">
            <span className="mono w-6 shrink-0 font-bold text-ember-300">{it.qty}×</span>
            <span className="min-w-0">
              <span className={`font-semibold text-cream-50 ${bumped ? 'line-through decoration-cream-50/40' : ''}`}>
                {it.name}
              </span>
              <Modifiers item={it} tone="dark" className="mt-1" />
            </span>
          </li>
        ))}
      </ul>
      <div className="px-3 pb-3">
        {bumped ? (
          <p className="rounded-lg bg-herb-400/10 py-2 text-center text-xs font-bold text-herb-400">Bumped · clearing</p>
        ) : (
          <button
            type="button"
            onClick={onBump}
            aria-label={`Bump ready — ${station}, table ${order.table}, order ${fmtOrderId(order.id)}`}
            className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-cream-100 py-2 text-xs font-bold text-char-900 transition hover:bg-cream-50 active:scale-[0.98]"
          >
            <CircleCheck className="size-4" aria-hidden="true" />
            Bump · Ready
          </button>
        )}
      </div>
    </li>
  )
}
