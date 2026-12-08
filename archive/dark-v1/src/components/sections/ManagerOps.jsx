import { useEffect, useReducer, useRef, useState } from 'react'
import {
  Activity,
  ArrowUpRight,
  Armchair,
  BellRing,
  ChefHat,
  CircleCheck,
  IndianRupee,
  LayoutDashboard,
  Receipt,
  Star,
  Timer,
  Users,
} from 'lucide-react'
import { Feature, Reveal, ScreenFrame, SectionHeader, TryHint } from '../ui.jsx'
import { DEMO_TABLE, EVENTS, useLive } from '../../lib/liveBus.js'
import { STATIONS, formatINR } from '../../data/menu.js'
import {
  FLOOR,
  SEED_HELP,
  SEED_KITCHEN,
  SEED_ORDERS,
  T0,
  fmtOrderId,
  mmss,
  normalizeItems,
  splitByStation,
} from './ops/orderUtils.js'
import { HELP_ICON, STATION_ICON } from './ops/tableStatus.js'
import { FloorHeatmap, RevenueByHour } from './ops/OpsCharts.jsx'

// ------------------------------------------------------------------
// Demo model. Story time is a dinner service with "now" in the 8 PM hour.
// ------------------------------------------------------------------
const HOURS = [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]
const NOW_HOUR = 20
const SEED_HOURLY = { 12: 3200, 13: 5400, 14: 4100, 15: 1800, 16: 1500, 17: 2600, 18: 5200, 19: 9300, 20: 6420 }
const FORECAST = { 21: 10200, 22: 7800, 23: 3600 }
const TARGET_SEC = 15 * 60
const METHODS = ['UPI', 'Card', 'Cash', 'Apple Pay', 'Transfer']
const METHOD_STYLE = {
  UPI: 'bg-ember-500',
  Card: 'bg-ember-300',
  Cash: 'bg-cream-200',
  'Apple Pay': 'bg-cream-400',
  Transfer: 'bg-char-500',
}

// Gentle background activity so the view feels live without any interaction. It only moves
// numbers no other screen shows (order count, revenue, the activity feed). Table statuses,
// occupancy, kitchen load and HELP alerts change only with FLOOR + real bus events, so they
// always agree with the staff table map and the KDS.
const SIM_SCRIPT = ['order', 'pay', 'order', 'pay', 'pay']
const SIM_ADDONS = [
  { table: 'T6', item: 'Masala Chai ×2', total: 180 },
  { table: 'T1', item: 'Garlic Naan ×2', total: 180 },
  { table: 'T9', item: 'Mango Lassi ×1', total: 150 },
  { table: 'T6', item: 'Nimbu Soda ×3', total: 330 },
  { table: 'T1', item: 'Gobi 65 ×1', total: 220 },
]
const SIM_BAR_TABS = [420, 260, 640, 380, 520, 300]
const SIM_METHODS = ['UPI', 'Card', 'UPI', 'Apple Pay', 'Cash', 'Transfer', 'UPI', 'Card']
const SIM_EVERY_MS = 8000
const SIM_FLASH = { order: ['orders'], pay: ['revenue', 'chart'] }

/** Normalise whatever the checkout calls the method into one of METHODS. */
function methodKey(m) {
  const s = String(m ?? '').toLowerCase()
  if (s.includes('apple')) return 'Apple Pay'
  if (s.includes('upi') || s.includes('google') || s.includes('gpay')) return 'UPI'
  if (s.includes('bank') || s.includes('transfer') || s.includes('neft') || s.includes('imps')) return 'Transfer'
  if (s.includes('cash')) return 'Cash'
  return 'Card'
}

function seedFeed(o, kind) {
  return kind === 'order'
    ? { id: `seed-${o.id}`, at: o.placedAt, kind, text: `${o.table} placed order ${fmtOrderId(o.id)} · ${formatINR(o.total)}` }
    : { id: `seed-${o.id}`, at: o.dispatchedAt, kind, text: `${o.table} order ${fmtOrderId(o.id)} sent to the kitchen` }
}

function initModel() {
  const meta = {}
  const load = Object.fromEntries(STATIONS.map((s) => [s, 0]))
  for (const o of SEED_KITCHEN) {
    const stations = Object.keys(splitByStation(normalizeItems(o.items)))
    stations.forEach((s) => (load[s] += 1))
    meta[o.id] = { stations, at: o.dispatchedAt }
  }
  return {
    tables: FLOOR.map((t) => ({ id: t.id, seats: t.seats, occupied: t.status !== 'free', spend: t.spend })),
    hourly: { ...SEED_HOURLY },
    orders: 86,
    lastOrder: { table: 'T3', total: SEED_ORDERS.o1042.total },
    avgSec: 11 * 60 + 24,
    help: [SEED_HELP.key],
    mix: { UPI: 21, Card: 14, Cash: 6, 'Apple Pay': 4, Transfer: 2 },
    load,
    meta,
    lastPay: { table: 'T4', amount: 1940, method: 'Card' },
    // Tonight's one-tap guest ratings so far. `live` = tables that rated on this page.
    rating: { sum: 106, count: 23, last: { table: 'T11', stars: 5 }, live: {} },
    feed: [
      { id: 'seed-help', at: SEED_HELP.at, kind: 'help', text: 'T9 · HELP · Water' },
      seedFeed(SEED_ORDERS.o1042, 'order'),
      seedFeed(SEED_ORDERS.o1041, 'kitchen'),
      seedFeed(SEED_ORDERS.o1040, 'kitchen'),
      { id: 'seed-pay', at: T0 - 4 * 60 * 1000, kind: 'pay', text: `T4 paid ${formatINR(1940)} · Card` },
    ],
  }
}

const withFeed = (m, entry) => [entry, ...m.feed].slice(0, 6)

/** Revenue lands immediately; the table is freed only once nothing is left to pay (split bills). */
function applyPayment(m, { table, amount, method, remaining = 0, at, id }) {
  const key = methodKey(method)
  const settled = !(remaining > 0)
  return {
    ...m,
    hourly: { ...m.hourly, [NOW_HOUR]: (m.hourly[NOW_HOUR] ?? 0) + amount },
    mix: { ...m.mix, [key]: (m.mix[key] ?? 0) + 1 },
    tables: settled ? m.tables.map((t) => (t.id === table ? { ...t, occupied: false, spend: 0 } : t)) : m.tables,
    lastPay: { table, amount, method: key },
    feed: withFeed(m, {
      id,
      at,
      kind: 'pay',
      text: settled
        ? `${table} paid ${formatINR(amount)} · ${key}`
        : `${table} part paid ${formatINR(amount)} · ${formatINR(remaining)} left`,
    }),
  }
}

function applyReady(m, stations, sample, entry) {
  const load = { ...m.load }
  stations.forEach((s) => (load[s] = Math.max(0, (load[s] ?? 0) - 1)))
  const avgSec = sample > 0 ? Math.round(m.avgSec * 0.88 + sample * 0.12) : m.avgSec
  return { ...m, load, avgSec, feed: withFeed(m, entry) }
}

function simulate(m, n, at) {
  const kind = SIM_SCRIPT[n % SIM_SCRIPT.length]
  const id = `sim-${n}`
  if (kind === 'order') {
    const a = SIM_ADDONS[n % SIM_ADDONS.length]
    return {
      ...m,
      orders: m.orders + 1,
      lastOrder: { table: a.table, total: a.total },
      feed: withFeed(m, { id, at, kind: 'order', text: `${a.table} added ${a.item} · ${formatINR(a.total)}` }),
    }
  }
  const amount = SIM_BAR_TABS[n % SIM_BAR_TABS.length]
  const key = SIM_METHODS[n % SIM_METHODS.length]
  return {
    ...m,
    hourly: { ...m.hourly, [NOW_HOUR]: (m.hourly[NOW_HOUR] ?? 0) + amount },
    mix: { ...m.mix, [key]: (m.mix[key] ?? 0) + 1 },
    lastPay: { table: 'Bar', amount, method: key },
    feed: withFeed(m, { id, at, kind: 'pay', text: `Bar tab settled · ${formatINR(amount)} · ${key}` }),
  }
}

function reducer(m, a) {
  switch (a.type) {
    case 'placed':
      return {
        ...m,
        orders: m.orders + 1,
        lastOrder: { table: a.table, total: a.total },
        tables: m.tables.map((t) => (t.id === a.table ? { ...t, occupied: true, spend: t.spend + a.total } : t)),
        feed: withFeed(m, {
          id: `placed-${a.id}`,
          at: a.at,
          kind: 'order',
          text: `${a.table} placed order ${fmtOrderId(a.id)} · ${formatINR(a.total)}`,
        }),
      }
    case 'dispatched': {
      const load = { ...m.load }
      a.stations.forEach((s) => (load[s] = (load[s] ?? 0) + 1))
      return {
        ...m,
        load,
        meta: { ...m.meta, [a.id]: { stations: a.stations, at: a.at } },
        feed: withFeed(m, {
          id: `dispatched-${a.id}`,
          at: a.at,
          kind: 'kitchen',
          text: `${a.table} order ${fmtOrderId(a.id)} → ${a.stations.join(', ')}`,
        }),
      }
    }
    case 'ready': {
      const meta = m.meta[a.id]
      const sample = meta ? (a.at - meta.at) / 1000 : 0
      return applyReady(m, meta?.stations ?? [], sample, {
        id: `ready-${a.id}`,
        at: a.at,
        kind: 'ready',
        text: `${a.table} order ${fmtOrderId(a.id)} ready at the pass`,
      })
    }
    case 'help':
      if (m.help.includes(a.key)) return m
      return {
        ...m,
        help: [...m.help, a.key],
        feed: withFeed(m, { id: `help-${a.key}-${a.at}`, at: a.at, kind: 'help', text: `${a.table} · HELP · ${a.kind}` }),
      }
    case 'resolved': {
      const left = m.help.filter((k) => !(k === a.key || (!a.kind && k.startsWith(`${a.table}:`))))
      if (left.length === m.help.length) return m
      return {
        ...m,
        help: left,
        feed: withFeed(m, {
          id: `resolved-${a.key}-${a.at}`,
          at: a.at,
          kind: 'resolved',
          text: `${a.table} · ${a.kind ?? 'request'} resolved`,
        }),
      }
    }
    case 'paid':
      return applyPayment(m, a)
    case 'rated': {
      // One-tap rating: a table re-rating on this page replaces its earlier stars.
      const prev = m.rating.live[a.table]
      const rating = {
        sum: m.rating.sum - (prev ?? 0) + a.stars,
        count: m.rating.count + (prev == null ? 1 : 0),
        last: { table: a.table, stars: a.stars },
        live: { ...m.rating.live, [a.table]: a.stars },
      }
      return {
        ...m,
        rating,
        feed: withFeed(m, { id: `rated-${a.table}-${a.at}`, at: a.at, kind: 'rating', text: `${a.table} rated ${a.stars}/5 ★` }),
      }
    }
    case 'sim':
      return simulate(m, a.n, a.at)
    default:
      return m
  }
}

const FEED_ICON = {
  order: Receipt,
  kitchen: ChefHat,
  ready: CircleCheck,
  help: BellRing,
  resolved: CircleCheck,
  pay: IndianRupee,
  seat: Users,
  rating: Star,
}

function ago(ms) {
  const s = Math.max(0, Math.round(ms / 1000))
  if (s < 10) return 'now'
  if (s < 60) return `${s}s`
  return `${Math.floor(s / 60)}m`
}

// ------------------------------------------------------------------

export default function ManagerOps() {
  const [m, send] = useReducer(reducer, undefined, initModel)
  const [now, setNow] = useState(() => Date.now())
  const [flash, setFlash] = useState({})
  const [visible, setVisible] = useState(false)
  const sectionRef = useRef(null)
  const simStep = useRef(0)
  const flashTimers = useRef(new Map())
  const seen = useRef({
    placed: new Set(),
    dispatched: new Set(SEED_KITCHEN.map((o) => String(o.id))),
    ready: new Set(),
  })

  const pulse = (keys) => {
    setFlash((prev) => {
      const next = { ...prev }
      keys.forEach((k) => (next[k] = true))
      return next
    })
    keys.forEach((k) => {
      clearTimeout(flashTimers.current.get(k))
      flashTimers.current.set(
        k,
        setTimeout(() => {
          flashTimers.current.delete(k)
          setFlash((prev) => {
            const next = { ...prev }
            delete next[k]
            return next
          })
        }, 1400),
      )
    })
  }

  useEffect(() => {
    const timers = flashTimers.current
    return () => {
      timers.forEach(clearTimeout)
      timers.clear()
    }
  }, [])

  // Only run the simulated floor while the dashboard is on screen.
  useEffect(() => {
    const el = sectionRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '120px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const pulseRef = useRef(pulse)
  useEffect(() => {
    pulseRef.current = pulse
  })

  useEffect(() => {
    if (!visible) return
    const id = setInterval(() => {
      const n = simStep.current++
      const at = Date.now()
      setNow(at)
      send({ type: 'sim', n, at })
      pulseRef.current(SIM_FLASH[SIM_SCRIPT[n % SIM_SCRIPT.length]])
    }, SIM_EVERY_MS)
    return () => clearInterval(id)
  }, [visible])

  // ---- live events from the other mock-ups -------------------------
  useLive(EVENTS.ORDER_PLACED, (o) => {
    if (!o || o.id == null || seen.current.placed.has(String(o.id))) return
    seen.current.placed.add(String(o.id))
    const at = Date.now()
    setNow(at)
    send({ type: 'placed', id: o.id, table: o.table ?? DEMO_TABLE, total: Number(o.total) || 0, at })
    pulse(['orders', 'occupancy'])
  })

  useLive(EVENTS.ORDER_DISPATCHED, (o) => {
    if (!o || o.id == null || seen.current.dispatched.has(String(o.id))) return
    seen.current.dispatched.add(String(o.id))
    const stations = Object.keys(splitByStation(normalizeItems(o.items)))
    const at = Date.now()
    setNow(at)
    send({ type: 'dispatched', id: o.id, table: o.table, stations, at: o.dispatchedAt ?? at })
    pulse(['load'])
  })

  useLive(EVENTS.ORDER_STAGE, (o) => {
    if (o?.stage !== 'ready' || o.id == null || seen.current.ready.has(String(o.id))) return
    seen.current.ready.add(String(o.id))
    const at = Date.now()
    setNow(at)
    send({ type: 'ready', id: o.id, table: o.table, at })
    pulse(['avg', 'load'])
  })

  useLive(EVENTS.HELP_REQUEST, (h) => {
    if (!h?.table || !h?.type) return
    const key = `${h.table}:${h.type}`
    if (m.help.includes(key)) return
    const at = Date.now()
    setNow(at)
    send({ type: 'help', key, table: h.table, kind: h.type, at })
    pulse(['help'])
  })

  useLive(EVENTS.HELP_RESOLVED, (h) => {
    if (!h?.table) return
    const key = `${h.table}:${h.type}`
    if (!m.help.some((k) => k === key || (!h.type && k.startsWith(`${h.table}:`)))) return
    const at = Date.now()
    setNow(at)
    send({ type: 'resolved', key, table: h.table, kind: h.type, at })
    pulse(['help'])
  })

  useLive(EVENTS.PAYMENT_DONE, (p) => {
    if (!p?.table) return
    const at = Date.now()
    setNow(at)
    const remaining = Number(p.remaining) || 0
    send({
      type: 'paid',
      table: p.table,
      amount: Number(p.amount) || 0,
      method: p.method,
      remaining,
      at,
      id: `paid-${p.table}-${at}`,
    })
    pulse(remaining > 0 ? ['revenue', 'chart'] : ['revenue', 'chart', 'occupancy'])
  })

  useLive(EVENTS.RATING_SUBMITTED, (r) => {
    const stars = Math.round(Number(r?.stars))
    if (!r?.table || !(stars >= 1 && stars <= 5)) return
    const at = Date.now()
    setNow(at)
    send({ type: 'rated', table: r.table, stars, at })
    pulse(['rating'])
  })

  // ---- derived numbers ---------------------------------------------
  const revenue = Object.values(m.hourly).reduce((a, b) => a + b, 0)
  const occupied = m.tables.filter((t) => t.occupied)
  const occPct = Math.round((occupied.length / m.tables.length) * 100)
  const seatsTotal = m.tables.reduce((n, t) => n + t.seats, 0)
  const seatsUsed = occupied.reduce((n, t) => n + t.seats, 0)
  const mixTotal = METHODS.reduce((n, k) => n + (m.mix[k] ?? 0), 0) || 1
  const maxLoad = Math.max(6, ...Object.values(m.load))
  const avgStars = m.rating.count ? m.rating.sum / m.rating.count : 0

  return (
    <section ref={sectionRef} id="ops" className="section overflow-x-clip bg-char-950">
      <div aria-hidden="true" className="ember-glow pointer-events-none absolute inset-0 opacity-60" />
      <div className="container-x relative grid gap-12 xl:grid-cols-12 xl:gap-14">
        <div className="xl:sticky xl:top-28 xl:col-span-4 xl:self-start">
          <SectionHeader
            eyebrow="Unified operations view"
            icon={LayoutDashboard}
            title="One screen. Whole restaurant."
            lead="Managers watch live table occupancy, total orders and daily revenue move the moment guests order, staff dispatch and bills settle — the floor, the kitchen and the till on one screen."
          />
          <Reveal as="ul" delay={120} className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-1">
            <Feature icon={Armchair} title="Live table occupancy">
              Seated, eating and free tables update with every scan, order and payment — no walk-around head count.
            </Feature>
            <Feature icon={Receipt} title="Total orders, counted as they land">
              Every QR order ticks the counter the instant it's placed, not when the shift ends.
            </Feature>
            <Feature icon={IndianRupee} title="Daily revenue to the rupee">
              Cash, card, bank transfer, Apple Pay and UPI settle into one running total, hour by hour.
            </Feature>
            <Feature icon={Activity} title="Kitchen and floor health">
              Ticket times, station load, open HELP alerts and guests' star ratings sit beside the money, so
              problems surface early.
            </Feature>
          </Reveal>
          <TryHint className="mt-8">Place an order, dispatch it or pay the bill above — these numbers move</TryHint>
        </div>

        <Reveal delay={80} className="min-w-0 xl:col-span-8">
          <ScreenFrame
            variant="cream"
            title="Operations — Spice Route Kitchen"
            badge={<CreamLive />}
            bodyClassName="p-3 sm:p-5"
          >
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2 px-1">
              <div>
                <p className="font-display text-xl font-semibold text-char-900">Tonight at a glance</p>
                <p className="text-xs text-char-600">Dinner service · floor, kitchen and till in one view</p>
              </div>
              <p className="mono rounded-full bg-char-900/[0.06] px-3 py-1 text-[11px] font-semibold text-char-700">
                12 tables · 3 stations
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-12">
              {/* Revenue (R39) */}
              <Tile flashing={flash.revenue} dark className="col-span-2 md:col-span-6">
                <TileLabel icon={IndianRupee} dark>
                  Daily revenue
                </TileLabel>
                <p className="mono mt-2 text-3xl font-bold tracking-tight text-cream-50 sm:text-4xl">
                  <span key={revenue} className="inline-block animate-slide-in">
                    {formatINR(revenue)}
                  </span>
                </p>
                <p className="mt-1 text-xs text-cream-200/65">
                  Last payment{' '}
                  <span className="font-semibold text-cream-50">
                    {m.lastPay.table} · {formatINR(m.lastPay.amount)} · {m.lastPay.method}
                  </span>
                </p>
                <div aria-hidden="true" className="mt-4 flex h-2 overflow-hidden rounded-full bg-white/10">
                  {METHODS.map((k) => (
                    <span
                      key={k}
                      className={`${METHOD_STYLE[k]} transition-all duration-700`}
                      style={{ width: `${((m.mix[k] ?? 0) / mixTotal) * 100}%` }}
                    />
                  ))}
                </div>
                <ul aria-label="Payment mix today" className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-cream-200/70">
                  {METHODS.map((k) => (
                    <li key={k} className="flex items-center gap-1">
                      <span aria-hidden="true" className={`size-1.5 rounded-full ${METHOD_STYLE[k]}`} />
                      {k} <span className="mono text-cream-50">{Math.round(((m.mix[k] ?? 0) / mixTotal) * 100)}%</span>
                    </li>
                  ))}
                </ul>
              </Tile>

              {/* Occupancy (R37) */}
              <Tile flashing={flash.occupancy} className="col-span-2 md:col-span-6">
                <TileLabel icon={Armchair}>Live table occupancy</TileLabel>
                <p className="mt-2 flex items-baseline gap-2">
                  <span className="mono text-3xl font-bold tracking-tight text-char-900 sm:text-4xl">
                    <span key={occupied.length} className="inline-block animate-slide-in">
                      {occupied.length}
                    </span>
                    <span className="text-xl text-char-500">/{m.tables.length}</span>
                  </span>
                  <span className="text-sm text-char-600">tables</span>
                  <span className="mono ml-auto rounded-full bg-ember-500/12 px-2 py-0.5 text-sm font-bold text-ember-700">
                    {occPct}%
                  </span>
                </p>
                <div aria-hidden="true" className="mt-4 h-2 overflow-hidden rounded-full bg-char-900/10">
                  <div className="h-full rounded-full bg-ember-500 transition-[width] duration-700" style={{ width: `${occPct}%` }} />
                </div>
                <div aria-hidden="true" className="mt-2 grid grid-cols-12 gap-1">
                  {m.tables.map((t) => (
                    <span
                      key={t.id}
                      title={`${t.id} ${t.occupied ? 'occupied' : 'free'}`}
                      className={`h-1.5 rounded-full transition-colors duration-500 ${t.occupied ? 'bg-ember-400' : 'bg-char-900/10'}`}
                    />
                  ))}
                </div>
                <p className="mt-2 text-xs text-char-600">
                  <span className="mono font-semibold text-char-900">{seatsUsed}</span> of {seatsTotal} seats in use ·{' '}
                  <span className="mono font-semibold text-char-900">{m.tables.length - occupied.length}</span> tables free
                </p>
              </Tile>

              {/* Orders (R38) */}
              <Tile flashing={flash.orders} className="col-span-1 md:col-span-3">
                <TileLabel icon={Receipt}>Total orders today</TileLabel>
                <p className="mono mt-2 text-3xl font-bold tracking-tight text-char-900">
                  <span key={m.orders} className="inline-block animate-slide-in">
                    {m.orders}
                  </span>
                </p>
                <p className="mt-1 truncate text-xs text-char-600">
                  Latest <span className="font-semibold text-char-900">{m.lastOrder.table}</span> ·{' '}
                  {formatINR(m.lastOrder.total)}
                </p>
              </Tile>

              {/* Avg ticket time */}
              <Tile flashing={flash.avg} className="col-span-1 md:col-span-3">
                <TileLabel icon={Timer}>Avg ticket time</TileLabel>
                <p className="mono mt-2 text-3xl font-bold tracking-tight text-char-900">{mmss(m.avgSec)}</p>
                <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-char-900/10">
                  <div
                    className={`h-full rounded-full transition-[width] duration-700 ${m.avgSec <= TARGET_SEC ? 'bg-herb-500' : 'bg-chili-500'}`}
                    style={{ width: `${Math.min(100, (m.avgSec / TARGET_SEC) * 100)}%` }}
                  />
                </div>
                <p className="mt-1.5 truncate text-xs text-char-600">Target {mmss(TARGET_SEC)}</p>
              </Tile>

              {/* Open HELP alerts */}
              <Tile flashing={flash.help} alert={m.help.length > 0} className="col-span-1 md:col-span-3">
                <TileLabel icon={BellRing} alert={m.help.length > 0}>
                  Open HELP alerts
                </TileLabel>
                <p className="mono mt-2 text-3xl font-bold tracking-tight text-char-900">
                  <span key={m.help.length} className="inline-block animate-slide-in">
                    {m.help.length}
                  </span>
                </p>
                {m.help.length ? (
                  <ul className="mt-1.5 flex flex-wrap gap-1">
                    {m.help.slice(0, 3).map((k) => {
                      const [table, type] = k.split(':')
                      const Icon = HELP_ICON[type] ?? BellRing
                      return (
                        <li key={k} className="chip bg-chili-500/12 px-2 py-0.5 text-[10px] text-chili-700 ring-1 ring-chili-500/25">
                          <Icon className="size-3" aria-hidden="true" />
                          {table} · {type}
                        </li>
                      )
                    })}
                    {m.help.length > 3 && <li className="text-[10px] font-semibold text-char-600">+{m.help.length - 3}</li>}
                  </ul>
                ) : (
                  <p className="mt-1 text-xs text-char-600">All tables happy</p>
                )}
              </Tile>

              {/* Guest rating — one-tap stars from checkout */}
              <Tile flashing={flash.rating} className="col-span-1 md:col-span-3">
                <TileLabel icon={Star}>Guest rating</TileLabel>
                <p className="mt-2 flex items-baseline gap-1">
                  <span className="mono text-3xl font-bold tracking-tight text-char-900">
                    <span key={avgStars.toFixed(2)} className="inline-block animate-slide-in">
                      {avgStars.toFixed(1)}
                    </span>
                  </span>
                  <span className="text-sm font-semibold text-char-600">/ 5</span>
                </p>
                <span aria-hidden="true" className="mt-1 flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className={`size-3.5 ${i <= Math.round(avgStars) ? 'fill-ember-500 text-ember-500' : 'text-char-900/20'}`}
                    />
                  ))}
                </span>
                <p className="mt-1 truncate text-xs text-char-600">
                  <span className="mono font-semibold text-char-900">{m.rating.count}</span> tonight · last{' '}
                  {m.rating.last.table} {m.rating.last.stars}★
                </p>
              </Tile>

              {/* Revenue by hour chart */}
              <Tile flashing={flash.chart} className="col-span-2 md:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <TileLabel icon={Activity}>Revenue by hour</TileLabel>
                  <span aria-hidden="true" className="flex items-center gap-3 text-[10px] text-char-600">
                    <span className="flex items-center gap-1">
                      <span className="size-2 rounded-sm bg-ember-500" />
                      Actual
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="size-2 rounded-sm border border-dashed border-char-900/40" />
                      Forecast
                    </span>
                  </span>
                </div>
                <RevenueByHour hours={HOURS} actual={m.hourly} forecast={FORECAST} nowHour={NOW_HOUR} />
              </Tile>

              {/* Floor heatmap */}
              <Tile flashing={flash.occupancy} className="col-span-2 md:col-span-4">
                <TileLabel icon={Users}>Floor heatmap</TileLabel>
                <p className="mt-0.5 mb-3 text-[11px] text-char-600">Tinted by tonight's spend</p>
                <FloorHeatmap tables={m.tables} highlight={DEMO_TABLE} />
                <div aria-hidden="true" className="mt-3 flex items-center gap-2 text-[10px] text-char-600">
                  <span>Low</span>
                  <span className="h-1.5 flex-1 rounded-full bg-linear-to-r from-ember-500/25 to-ember-500" />
                  <span>High</span>
                  <span className="ml-1 size-2.5 rounded-sm border border-dashed border-char-900/40" />
                  <span>Free</span>
                </div>
              </Tile>

              {/* Station load */}
              <Tile flashing={flash.load} className="col-span-2 md:col-span-6">
                <div className="flex items-center justify-between gap-2">
                  <TileLabel icon={ChefHat}>Kitchen load</TileLabel>
                  <a
                    href="#kitchen"
                    className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-ember-700 underline-offset-4 hover:underline"
                  >
                    KDS
                    <ArrowUpRight className="size-3" aria-hidden="true" />
                  </a>
                </div>
                <ul className="mt-3 space-y-2.5">
                  {STATIONS.map((s) => {
                    const Icon = STATION_ICON[s]
                    const v = m.load[s] ?? 0
                    return (
                      <li key={s} className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-2 text-xs">
                        <span className="flex items-center gap-1.5 font-semibold text-char-800">
                          <Icon className="size-3.5 text-ember-600" aria-hidden="true" />
                          {s}
                        </span>
                        <span aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-char-900/10">
                          <span
                            className={`block h-full rounded-full transition-[width] duration-700 ${v >= 5 ? 'bg-chili-500' : 'bg-ember-500'}`}
                            style={{ width: `${(v / maxLoad) * 100}%` }}
                          />
                        </span>
                        <span className="mono w-20 shrink-0 text-right whitespace-nowrap text-char-700">
                          {v} {v === 1 ? 'ticket' : 'tickets'}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </Tile>

              {/* Activity feed */}
              <Tile className="col-span-2 md:col-span-6">
                <TileLabel icon={Activity}>Live activity</TileLabel>
                <ul className="mt-2 divide-y divide-char-900/[0.06]">
                  {m.feed.slice(0, 4).map((e) => {
                    const Icon = FEED_ICON[e.kind] ?? Activity
                    const tone =
                      e.kind === 'help'
                        ? 'bg-chili-500/12 text-chili-700'
                        : e.kind === 'pay'
                          ? 'bg-herb-500/20 text-char-800'
                          : 'bg-ember-500/12 text-ember-700'
                    return (
                      <li key={e.id} className="flex items-center gap-2.5 py-1.5 text-xs">
                        <span className={`grid size-6 shrink-0 place-items-center rounded-md ${tone}`}>
                          <Icon className="size-3.5" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1 truncate text-char-800">{e.text}</span>
                        <span className="mono shrink-0 text-[10px] text-char-500">{ago(now - e.at)}</span>
                      </li>
                    )
                  })}
                </ul>
              </Tile>
            </div>
          </ScreenFrame>
        </Reveal>
      </div>
    </section>
  )
}

function CreamLive() {
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-widest text-char-700 uppercase">
      <span className="relative flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-herb-500 opacity-60 motion-reduce:hidden" />
        <span className="relative inline-flex size-2 rounded-full bg-herb-500" />
      </span>
      Live
    </span>
  )
}

function Tile({ flashing, dark, alert, className = '', children }) {
  const base = dark
    ? 'bg-char-900 text-cream-50 ring-1 ring-black/20'
    : alert
      ? 'bg-chili-500/[0.07] ring-1 ring-chili-500/30'
      : 'bg-cream-50 ring-1 ring-char-900/[0.08]'
  return (
    <div
      className={`min-w-0 rounded-2xl p-4 transition duration-700 ${base} ${
        flashing ? 'shadow-[0_0_0_4px_rgb(226_105_30/0.35)]' : 'shadow-[0_0_0_0_rgb(226_105_30/0)]'
      } ${className}`}
    >
      {children}
    </div>
  )
}

function TileLabel({ icon: Icon, dark, alert, children }) {
  return (
    <p
      className={`flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase ${
        dark ? 'text-cream-200/70' : alert ? 'text-chili-700' : 'text-char-600'
      }`}
    >
      <Icon className={`size-3.5 ${dark ? 'text-ember-400' : alert ? 'text-chili-700' : 'text-ember-600'}`} aria-hidden="true" />
      {children}
    </p>
  )
}
