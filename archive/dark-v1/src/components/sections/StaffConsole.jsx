import { useEffect, useRef, useState } from 'react'
import { ArrowDown, BellRing, Check, Clock, ConciergeBell, DoorOpen, Inbox, LayoutGrid, Send } from 'lucide-react'
import { Feature, Reveal, ScreenFrame, SectionHeader, TryHint } from '../ui.jsx'
import { DEMO_TABLE, EVENTS, emit, useLive } from '../../lib/liveBus.js'
import { useElapsed } from '../../lib/hooks.js'
import { formatINR } from '../../data/menu.js'
import {
  FLOOR,
  SEED_HELP,
  SEED_ORDERS,
  fmtOrderId,
  isCombo,
  itemCount,
  itemsTotal,
  mmss,
  stationOf,
} from './ops/orderUtils.js'
import { HELP_ICON, STATUS_ORDER, TABLE_STATUS } from './ops/tableStatus.js'
import { Modifiers } from './ops/OrderBits.jsx'

const MAX_TICKETS = 4
const MAX_ALERTS = 5
const HELP_TYPES = ['Water', 'Napkins', 'Bill']
const STAGE_TO_STATUS = { ordered: 'ordering', cooking: 'kitchen', ready: 'eating' }
const sameId = (a, b) => String(a) === String(b)

const linkClass =
  'font-semibold text-ember-300 underline decoration-ember-500/40 underline-offset-4 transition hover:decoration-ember-300'

export default function StaffConsole() {
  const [tickets, setTickets] = useState(() => [
    { ...SEED_ORDERS.o1042, status: 'new', stage: 'ordered', fresh: false },
    { ...SEED_ORDERS.o1041, status: 'sent', stage: 'cooking', fresh: false },
    { ...SEED_ORDERS.o1040, status: 'sent', stage: 'cooking', fresh: false },
  ])
  const [floor, setFloor] = useState(() =>
    Object.fromEntries(FLOOR.map((t) => [t.id, { status: t.status, note: null }])),
  )
  const [alerts, setAlerts] = useState(() => [SEED_HELP])
  const [announcement, setAnnouncement] = useState('')
  const seenOrders = useRef(new Set(Object.values(SEED_ORDERS).map((o) => String(o.id))))
  const timeouts = useRef(new Set())
  const freeTimers = useRef(new Map()) // table → pending "Paid → Free" timeout
  const billPrev = useRef(new Map()) // table → { status, note } before a Bill request showed it as Paying

  useEffect(() => {
    const pending = timeouts.current
    const free = freeTimers.current
    return () => {
      pending.forEach(clearTimeout)
      pending.clear()
      free.clear()
    }
  }, [])

  const later = (fn, ms) => {
    const id = setTimeout(() => {
      timeouts.current.delete(id)
      fn()
    }, ms)
    timeouts.current.add(id)
    return id
  }

  const cancelFree = (table) => {
    const id = freeTimers.current.get(table)
    if (id == null) return
    clearTimeout(id)
    timeouts.current.delete(id)
    freeTimers.current.delete(table)
  }

  const setTable = (table, status, note = null) =>
    setFloor((prev) => (prev[table] ? { ...prev, [table]: { status, note } } : prev))

  /** Kitchen/order progress: while a Bill request is open the table keeps showing Paying; remember the new status for when it's resolved. */
  const setProgress = (table, status) => {
    if (billPrev.current.has(table)) billPrev.current.set(table, { status, note: null })
    else setTable(table, status)
  }

  // Guest taps "Place order" → ticket slides in at the top.
  useLive(EVENTS.ORDER_PLACED, (o) => {
    if (!o || o.id == null || seenOrders.current.has(String(o.id))) return
    seenOrders.current.add(String(o.id))
    const items = Array.isArray(o.items) ? o.items : []
    const ticket = {
      id: o.id,
      table: o.table ?? DEMO_TABLE,
      items,
      total: Number(o.total) || itemsTotal(items),
      placedAt: o.placedAt ?? Date.now(),
      dispatchedAt: null,
      status: 'new',
      stage: 'ordered',
      fresh: true,
    }
    setTickets((prev) =>
      prev.some((t) => sameId(t.id, ticket.id)) ? prev : [ticket, ...prev].slice(0, MAX_TICKETS),
    )
    cancelFree(ticket.table) // a new order beats the pending "Paid → Free" flip
    setProgress(ticket.table, 'ordering')
    setAnnouncement(
      `New order ${fmtOrderId(ticket.id)} from table ${ticket.table}: ${itemCount(items)} items, ${formatINR(ticket.total)}.`,
    )
  })

  useLive(EVENTS.ORDER_DISPATCHED, (o) => {
    if (!o || o.id == null) return
    const dispatchedAt = o.dispatchedAt ?? Date.now()
    setTickets((prev) =>
      prev.map((t) =>
        sameId(t.id, o.id) && t.status !== 'sent' ? { ...t, status: 'sent', fresh: false, dispatchedAt } : t,
      ),
    )
    if (o.table) setProgress(o.table, 'kitchen')
  })

  useLive(EVENTS.ORDER_STAGE, (o) => {
    if (!o || o.id == null) return
    setTickets((prev) => prev.map((t) => (sameId(t.id, o.id) ? { ...t, stage: o.stage } : t)))
    if (o.table && STAGE_TO_STATUS[o.stage]) setProgress(o.table, STAGE_TO_STATUS[o.stage])
  })

  // Guest quick-request chips (Water / Napkins / Bill) → table pulses red.
  useLive(EVENTS.HELP_REQUEST, (h) => {
    if (!h?.table || !h?.type) return
    const key = `${h.table}:${h.type}`
    if (alerts.some((a) => a.key === key)) return
    const alert = { key, table: h.table, type: h.type, at: h.at ?? Date.now(), fresh: true }
    setAlerts((prev) => (prev.some((a) => a.key === key) ? prev : [alert, ...prev].slice(0, MAX_ALERTS)))
    if (h.type === 'Bill' && floor[h.table] && !billPrev.current.has(h.table)) {
      billPrev.current.set(h.table, floor[h.table])
      setTable(h.table, 'paying')
    }
    setAnnouncement(`HELP request from table ${h.table}: ${h.type}.`)
  })

  useLive(EVENTS.HELP_RESOLVED, (h) => {
    if (!h?.table) return
    setAlerts((prev) => prev.filter((a) => !(a.table === h.table && (!h.type || a.type === h.type))))
    // Bill resolved without a payment in between → back to whatever the table was doing.
    if ((!h.type || h.type === 'Bill') && billPrev.current.has(h.table)) {
      const prev = billPrev.current.get(h.table)
      billPrev.current.delete(h.table)
      setTable(h.table, prev.status, prev.note)
    }
  })

  useLive(EVENTS.PAYMENT_DONE, (p) => {
    if (!p?.table) return
    const remaining = Number(p.remaining) || 0
    billPrev.current.delete(p.table) // a payment happened: never restore the pre-bill status
    cancelFree(p.table)
    if (remaining > 0) {
      // One guest's split share — the table is still settling up.
      setTable(p.table, 'paying', `${formatINR(remaining)} due`)
      return
    }
    setTable(p.table, 'paying', `Paid ${formatINR(Number(p.amount) || 0)}`)
    if (alerts.some((a) => a.key === `${p.table}:Bill`)) emit(EVENTS.HELP_RESOLVED, { table: p.table, type: 'Bill' })
    const table = p.table
    freeTimers.current.set(
      table,
      later(() => {
        freeTimers.current.delete(table)
        setTable(table, 'free')
      }, 6000),
    )
  })

  const dispatch = (t) =>
    emit(EVENTS.ORDER_DISPATCHED, { id: t.id, table: t.table, items: t.items, dispatchedAt: Date.now() })
  const resolve = (a) => emit(EVENTS.HELP_RESOLVED, { table: a.table, type: a.type })
  const simulate = (type) => emit(EVENTS.HELP_REQUEST, { table: DEMO_TABLE, type, at: Date.now() })

  const helpByTable = {}
  for (const a of alerts) (helpByTable[a.table] ??= []).push(a.type)
  const occupied = FLOOR.filter((t) => floor[t.id]?.status !== 'free').length
  const toDispatch = tickets.filter((t) => t.status === 'new').length

  return (
    <section id="staff" className="section overflow-hidden bg-char-950">
      <div aria-hidden="true" className="ember-glow pointer-events-none absolute inset-x-0 top-0 h-[560px] opacity-70" />
      <div className="container-x relative">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <SectionHeader
            className="lg:col-span-7"
            eyebrow="Staff floor & order console"
            icon={ConciergeBell}
            title="Tickets land live. One tap sends them to the kitchen."
            lead="The moment a guest taps Place order, the ticket appears on the floor console with table, items, spice and portion notes. Staff check it, hit Dispatch, and the kitchen has it before they've left the pass."
          />
          <Reveal as="ul" delay={120} className="space-y-6 lg:col-span-5">
            <Feature icon={Inbox} title="Every order, the instant it's placed">
              Tickets slide in with the table number, spice and portion notes, and a received timer that keeps
              counting until someone acts.
            </Feature>
            <Feature icon={Send} title="Dispatch to KDS in one tap">
              The ticket splits across Tandoor, Curry and Drinks automatically —{' '}
              <a href="#kitchen" className={linkClass}>
                watch it land on the KDS below
              </a>
              .
            </Feature>
            <Feature icon={BellRing} title="HELP alerts on a live table map">
              Water, Napkins and Bill taps from the guest's{' '}
              <a href="#waiting" className={linkClass}>
                quick-request chips
              </a>{' '}
              turn the table red until someone resolves them.
            </Feature>
          </Reveal>
        </div>

        <Reveal className="mt-14 md:mt-16">
          <ScreenFrame title="Staff Floor & Order Console" bodyClassName="grid lg:grid-cols-12">
            {/* Incoming tickets */}
            <div className="min-w-0 border-b border-white/[0.06] p-4 sm:p-5 lg:col-span-5 lg:border-r lg:border-b-0">
              <PaneHeader
                icon={Inbox}
                title="Incoming tickets"
                aside={
                  <span className="chip chip-ember mono">
                    {toDispatch} to dispatch
                  </span>
                }
              />
              <ul className="mt-4 space-y-3">
                {tickets.map((t) => (
                  <TicketCard key={t.id} ticket={t} onDispatch={() => dispatch(t)} />
                ))}
              </ul>
            </div>

            {/* Live table map */}
            <div className="min-w-0 p-4 sm:p-5 lg:col-span-7">
              <PaneHeader
                icon={LayoutGrid}
                title="Live table map"
                aside={
                  <span className="mono text-xs text-cream-200/70">
                    <span className="font-bold text-cream-50">{occupied}</span>/{FLOOR.length} occupied
                  </span>
                }
              />
              <div className="grid-lines mt-4 rounded-xl bg-char-950/70 p-3 ring-1 ring-white/[0.05] sm:p-4">
                <p
                  aria-hidden="true"
                  className="mb-5 flex items-center gap-3 font-mono text-[10px] tracking-[0.25em] text-cream-200/35 uppercase"
                >
                  <span className="h-px flex-1 bg-cream-50/10" />
                  Kitchen pass
                  <span className="h-px flex-1 bg-cream-50/10" />
                </p>
                <ul aria-label="Floor plan, tables T1 to T12" className="grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-4 sm:gap-x-3">
                  {FLOOR.map((t) => (
                    <TableTile
                      key={t.id}
                      id={t.id}
                      seats={t.seats}
                      status={floor[t.id]?.status ?? 'free'}
                      note={floor[t.id]?.note}
                      help={helpByTable[t.id] ?? []}
                      demo={t.id === DEMO_TABLE}
                    />
                  ))}
                </ul>
                <p
                  aria-hidden="true"
                  className="mt-4 flex items-center justify-end gap-1.5 font-mono text-[10px] tracking-[0.25em] text-cream-200/35 uppercase"
                >
                  <DoorOpen className="size-3.5" />
                  Entrance
                </p>
              </div>

              <ul aria-label="Table status legend" className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-cream-200/70">
                {STATUS_ORDER.map((k) => (
                  <li key={k} className="flex items-center gap-1.5">
                    <span aria-hidden="true" className={`size-2.5 rounded-[3px] ${TABLE_STATUS[k].swatch}`} />
                    {TABLE_STATUS[k].label}
                  </li>
                ))}
                <li className="flex items-center gap-1.5 font-semibold text-chili-400">
                  <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-chili-500" />
                  HELP
                </li>
              </ul>

              {/* HELP alerts */}
              <div className="mt-4 rounded-xl bg-char-850 p-3 ring-1 ring-white/[0.06] sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-xs font-bold tracking-wider text-chili-400 uppercase">
                    <BellRing className="size-4" aria-hidden="true" />
                    HELP alerts
                    <span className="mono rounded-full bg-chili-500/15 px-2 py-0.5 text-[10px] text-chili-400">
                      {alerts.length} open
                    </span>
                  </h3>
                  <p className="text-[11px] text-cream-200/55">
                    From the guest's{' '}
                    <a href="#waiting" className="font-semibold text-cream-100 underline decoration-white/25 underline-offset-2 hover:decoration-white/60">
                      quick-request chips
                    </a>
                  </p>
                </div>
                <ul className="mt-3 space-y-2">
                  {alerts.length === 0 ? (
                    <li className="rounded-lg border border-dashed border-white/10 px-3 py-3 text-center text-xs text-cream-200/50">
                      All quiet on the floor.
                    </li>
                  ) : (
                    alerts.map((a) => <AlertRow key={a.key} alert={a} onResolve={() => resolve(a)} />)
                  )}
                </ul>
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-3">
                  <span className="mr-1 text-[11px] font-semibold text-cream-200/60">Simulate request from {DEMO_TABLE}:</span>
                  {HELP_TYPES.map((type) => {
                    const Icon = HELP_ICON[type]
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => simulate(type)}
                        aria-label={`${type} — simulate a request from table ${DEMO_TABLE}`}
                        className="chip cursor-pointer bg-white/[0.06] text-cream-100 ring-1 ring-white/10 transition hover:bg-chili-500/20 hover:ring-chili-500/40"
                      >
                        <Icon className="size-3.5" aria-hidden="true" />
                        {type}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </ScreenFrame>
        </Reveal>

        <TryHint className="mt-5">Dispatch T3's ticket · resolve T9's water · or simulate a request from T5</TryHint>
        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>
      </div>
    </section>
  )
}

function PaneHeader({ icon: Icon, title, aside }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="flex items-center gap-2 text-sm font-bold text-cream-50">
        <Icon className="size-4 text-ember-400" aria-hidden="true" />
        {title}
      </h3>
      {aside}
    </div>
  )
}

function TicketCard({ ticket, onDispatch }) {
  const isNew = ticket.status === 'new'
  // Counts while the ticket waits; freezes the moment staff dispatch it.
  const { label } = useElapsed(ticket.placedAt, isNew)
  const waited = ticket.dispatchedAt ? mmss((ticket.dispatchedAt - ticket.placedAt) / 1000) : label
  const count = itemCount(ticket.items)
  return (
    <li
      className={`rounded-2xl bg-cream-100 p-4 text-char-900 shadow-[0_20px_40px_-24px_rgb(0_0_0/0.8)] transition ${
        ticket.fresh ? 'animate-slide-in ring-2 ring-ember-500' : 'ring-1 ring-black/5'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="flex size-12 shrink-0 flex-col items-center justify-center rounded-xl bg-char-900 text-cream-50">
          <span className="text-[8px] font-bold tracking-[0.18em] text-cream-200/60 uppercase">Table</span>
          <span className="mono text-base leading-tight font-bold">{ticket.table}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mono text-sm font-bold">Order {fmtOrderId(ticket.id)}</span>
            {ticket.fresh && (
              <span className="mono rounded-full bg-ember-500 px-2 py-0.5 text-[10px] font-bold tracking-wider text-char-950">
                NEW
              </span>
            )}
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-1 text-xs text-char-600">
            <Clock className="size-3.5" aria-hidden="true" />
            {isNew ? (
              <>
                Received <span className="mono font-semibold text-char-900">{label}</span> ago
              </>
            ) : (
              <>
                Dispatched after <span className="mono font-semibold text-char-900">{waited}</span>
              </>
            )}
          </p>
        </div>
        <p className="mono shrink-0 text-base font-bold">{formatINR(ticket.total)}</p>
      </div>

      <ul className="mt-3 divide-y divide-char-900/[0.07] border-y border-char-900/[0.07]">
        {ticket.items.map((it, i) => (
          <li key={`${i}-${it.id ?? it.name}`} className="flex items-start gap-2 py-2 text-sm">
            <span className="mono w-7 shrink-0 font-bold text-ember-700">{it.qty ?? 1}×</span>
            <span className="min-w-0 flex-1">
              <span className="font-semibold">{it.name}</span>
              <Modifiers item={it} className="mt-1" />
            </span>
            <span className="mono shrink-0 pt-0.5 text-[10px] tracking-wider text-char-500 uppercase">
              {isCombo(it) ? 'Combo' : stationOf(it)}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        {isNew ? (
          <>
            <span className="text-xs text-char-600">
              {count} {count === 1 ? 'item' : 'items'} · awaiting dispatch
            </span>
            <button
              type="button"
              onClick={onDispatch}
              aria-label={`Dispatch to KDS: order ${fmtOrderId(ticket.id)}, table ${ticket.table}`}
              className="btn-primary px-4 py-2 text-xs"
            >
              <Send className="size-3.5" aria-hidden="true" />
              Dispatch to KDS
            </button>
          </>
        ) : (
          <>
            <span className="inline-flex flex-wrap items-center gap-1.5 text-xs font-bold text-char-900">
              <span className="grid size-5 place-items-center rounded-full bg-herb-500 text-cream-50">
                <Check className="size-3" aria-hidden="true" />
              </span>
              Sent to kitchen
              {ticket.stage === 'cooking' && (
                <span className="inline-flex items-center gap-1 font-semibold text-char-600">
                  · <span aria-hidden="true" className="size-1.5 rounded-full bg-saffron-400" /> Cooking
                </span>
              )}
              {ticket.stage === 'ready' && (
                <span className="inline-flex items-center gap-1 font-semibold text-char-600">
                  · <span aria-hidden="true" className="size-1.5 rounded-full bg-herb-500" /> Ready to serve
                </span>
              )}
            </span>
            <a
              href="#kitchen"
              className="inline-flex items-center gap-1 text-xs font-semibold text-ember-700 underline-offset-4 hover:underline"
            >
              Watch it on the KDS
              <ArrowDown className="size-3.5" aria-hidden="true" />
            </a>
          </>
        )}
      </div>
    </li>
  )
}

function TableTile({ id, seats, status, note, help, demo }) {
  const s = TABLE_STATUS[status] ?? TABLE_STATUS.free
  const Icon = s.icon
  const hasHelp = help.length > 0
  const tone = hasHelp ? 'text-cream-100' : s.text
  return (
    <li
      className={`relative flex min-h-[104px] min-w-0 flex-col rounded-xl border p-2 transition-colors duration-500 sm:p-2.5 ${
        hasHelp ? 'animate-pulse-ring border-chili-500 bg-chili-500/15' : s.tile
      }`}
    >
      {hasHelp && (
        <span className="mono absolute -top-2.5 right-1.5 z-10 rounded-full bg-chili-500 px-1.5 py-0.5 text-[8px] font-bold whitespace-nowrap sm:text-[9px] text-cream-50 shadow-lg shadow-chili-500/30">
          HELP · {help[0]}
          {help.length > 1 ? ` +${help.length - 1}` : ''}
          <span className="sr-only"> requested{help.length > 1 ? `: ${help.join(', ')}` : ''},</span>
        </span>
      )}
      <div className="flex items-center justify-between gap-1">
        <span className={`mono text-sm font-bold ${hasHelp ? 'text-cream-50' : s.id}`}>{id}</span>
        {demo ? (
          <span className="mono rounded bg-ember-500 px-1 py-px text-[8px] font-bold tracking-wider text-char-950">
            DEMO
          </span>
        ) : (
          Icon && <Icon className={`size-3.5 ${tone}`} aria-hidden="true" />
        )}
      </div>
      <SeatPlan seats={seats} seatClass={hasHelp ? 'bg-chili-400' : s.seat} topClass={hasHelp ? 'bg-chili-400/40' : s.top} />
      <span className="sr-only">{seats} seats, </span>
      <span className={`mt-auto text-[9px] leading-tight font-bold tracking-wide uppercase sm:text-[10px] sm:tracking-wider ${tone}`}>
        {note ?? s.label}
      </span>
    </li>
  )
}

function SeatPlan({ seats, seatClass, topClass }) {
  const top = Math.ceil(seats / 2)
  const row = (n) => (
    <span className="flex justify-center gap-1">
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className={`size-1.5 rounded-full ${seatClass}`} />
      ))}
    </span>
  )
  return (
    <span aria-hidden="true" className="my-2 flex flex-col items-center gap-1">
      {row(top)}
      <span className={`h-3 rounded-[4px] ${topClass}`} style={{ width: `${top * 10 + 6}px` }} />
      {row(seats - top)}
    </span>
  )
}

function AlertRow({ alert, onResolve }) {
  const { label } = useElapsed(alert.at)
  const Icon = HELP_ICON[alert.type] ?? BellRing
  return (
    <li
      className={`flex items-center gap-3 rounded-lg bg-chili-500/10 px-3 py-2 ring-1 ring-chili-500/30 ${
        alert.fresh ? 'animate-slide-in' : ''
      }`}
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-chili-500 text-cream-50">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-cream-50">
          <span className="mono">{alert.table}</span> · {alert.type}
        </p>
        <p className="text-[11px] text-cream-200/60">
          Waiting <span className="mono text-cream-100">{label}</span>
        </p>
      </div>
      <button
        type="button"
        onClick={onResolve}
        aria-label={`Resolve ${alert.type} request at table ${alert.table}`}
        className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-cream-100 px-3 py-1.5 text-xs font-bold text-char-900 transition hover:bg-cream-50"
      >
        <Check className="size-3.5" aria-hidden="true" />
        Resolve
      </button>
    </li>
  )
}
