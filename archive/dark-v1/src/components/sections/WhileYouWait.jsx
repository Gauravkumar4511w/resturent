import { useEffect, useRef, useState } from 'react'
import { BellRing, ChefHat, Gift, Hourglass, RotateCcw, Send, Timer } from 'lucide-react'
import { Feature, Reveal, SectionHeader, TryHint } from '../ui.jsx'
import { DEMO_TABLE, EVENTS, emit, useLive } from '../../lib/liveBus.js'
import { SEED_T5_ID, STAGE_IDS, makeSeedOrder, sameId, shortId, toLines } from './guest-wait/demoOrder.js'
import { REQUEST_TYPES } from './guest-wait/requests.js'
import WaitPhone from './guest-wait/WaitPhone.jsx'
import StaffMapCard from './guest-wait/StaffMapCard.jsx'
import WifiCard from './guest-wait/WifiCard.jsx'
import LoyaltyCard from './guest-wait/LoyaltyCard.jsx'
import TableGames from './guest-wait/TableGames.jsx'

// Demo clocks are compressed so a visitor sees the whole lifecycle in ~2 minutes.
const LIVE_ETA_MS = 105_000
const SEED_ETA_MS = 120_000

const STARTING_BALANCE = 1165
const PAYMENT_BONUS = 25

/**
 * The shared #1040 dinner, already cooking. Its clock is paused (`readyAt: null`)
 * until #waiting scrolls into view, so visitors always arrive to a ticking countdown.
 */
function seedWaitingOrder() {
  const seed = makeSeedOrder()
  return {
    id: seed.id,
    items: seed.items,
    lines: toLines(seed),
    total: seed.total,
    placedAt: seed.placedAt,
    readyAt: null,
    stage: 'cooking',
    dispatched: true,
    live: false,
    replay: false,
  }
}

function seedLoyalty() {
  const seed = makeSeedOrder()
  const pts = Math.floor(seed.total / 10)
  return {
    balance: STARTING_BALANCE + pts,
    visit: pts,
    ledger: [{ id: 'seed', label: `Order ${shortId(SEED_T5_ID)}`, pts }],
    bump: null,
  }
}

/** Move an order forward only (Ordered → Cooking → Ready); never backwards. */
function advance(order, stage) {
  const from = STAGE_IDS.indexOf(order.stage)
  const to = STAGE_IDS.indexOf(stage)
  if (to <= from) return order
  return { ...order, stage, dispatched: true }
}

/** Only events for the order on screen (seed #1040 or the latest live order) move the tracker. */
function concerns(order, d) {
  return d?.table === DEMO_TABLE && (d.id == null || sameId(d.id, order.id))
}

export default function WhileYouWait() {
  const [order, setOrder] = useState(seedWaitingOrder)
  const [now, setNow] = useState(() => Date.now())
  const [requests, setRequests] = useState({}) // type → requestedAt (T5 only)
  const [loyalty, setLoyalty] = useState(seedLoyalty)
  const sectionRef = useRef(null)
  const orderRef = useRef(order)
  const bumpSeq = useRef(0)

  useEffect(() => {
    orderRef.current = order
  })

  const ready = order.stage === 'ready'
  const clockRunning = order.readyAt != null && !ready

  // Start the seeded countdown the first time the section is actually seen.
  useEffect(() => {
    const el = sectionRef.current
    const start = () => {
      const t = Date.now()
      setOrder((o) => (o.readyAt == null ? { ...o, readyAt: t + SEED_ETA_MS } : o))
      setNow(t)
    }
    if (!el || typeof IntersectionObserver === 'undefined') {
      const id = setTimeout(start, 0)
      return () => clearTimeout(id)
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        start()
        io.disconnect()
      },
      { threshold: 0.15 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Tick once a second. When the seeded dinner's countdown runs out, the kitchen marks it
  // ready over the bus (so the KDS bumps #1040 too); a local replay just finishes locally.
  useEffect(() => {
    if (!clockRunning) return
    const id = setInterval(() => {
      const t = Date.now()
      setNow(t)
      const o = orderRef.current
      if (o.live || o.stage !== 'cooking' || o.readyAt == null || t < o.readyAt) return
      if (o.replay) setOrder((cur) => (cur.replay && !cur.live ? advance(cur, 'ready') : cur))
      else emit(EVENTS.ORDER_STAGE, { id: o.id, table: DEMO_TABLE, stage: 'ready' })
    }, 1000)
    return () => clearInterval(id)
  }, [clockRunning])

  function earn(pts, label) {
    if (!(pts > 0)) return
    bumpSeq.current += 1
    const key = bumpSeq.current
    setLoyalty((l) => ({
      balance: l.balance + pts,
      visit: l.visit + pts,
      ledger: [{ id: key, label, pts }, ...l.ledger].slice(0, 6),
      bump: { n: pts, key, label },
    }))
  }

  // ── Live sync ────────────────────────────────────────────────────────────
  useLive(EVENTS.ORDER_PLACED, (d) => {
    if (d?.table !== DEMO_TABLE) return
    const t = Date.now()
    const lines = toLines(d)
    const total = Number.isFinite(Number(d.total)) ? Number(d.total) : lines.reduce((s, l) => s + l.amount, 0)
    const id = d.id ?? `#${t.toString(36).slice(-4).toUpperCase()}`
    setOrder({
      id,
      items: Array.isArray(d.items) ? d.items : [],
      lines,
      total,
      placedAt: t,
      readyAt: t + LIVE_ETA_MS,
      stage: 'ordered',
      dispatched: false,
      live: true,
      replay: false,
    })
    setNow(t)
    earn(Math.floor(total / 10), `Order ${shortId(id)}`)
  })

  useLive(EVENTS.ORDER_DISPATCHED, (d) => {
    setOrder((o) => (concerns(o, d) && !o.dispatched ? { ...o, dispatched: true } : o))
  })

  useLive(EVENTS.ORDER_STAGE, (d) => {
    if (!STAGE_IDS.includes(d?.stage)) return
    setOrder((o) => (concerns(o, d) && !o.replay ? advance(o, d.stage) : o))
  })

  useLive(EVENTS.HELP_REQUEST, (d) => {
    if (d?.table !== DEMO_TABLE || !REQUEST_TYPES.includes(d.type)) return
    setRequests((r) => (r[d.type] != null ? r : { ...r, [d.type]: Number(d.at) || Date.now() }))
  })

  useLive(EVENTS.HELP_RESOLVED, (d) => {
    if (d?.table !== DEMO_TABLE) return
    setRequests((r) => {
      if (!d.type) return {}
      if (r[d.type] == null) return r
      const nextReq = { ...r }
      delete nextReq[d.type]
      return nextReq
    })
  })

  useLive(EVENTS.PAYMENT_DONE, (d) => {
    if (d?.table !== DEMO_TABLE) return
    earn(PAYMENT_BONUS, 'Paid in-app bonus')
  })

  // ── Guest + demo actions ─────────────────────────────────────────────────
  function toggleRequest(type) {
    if (requests[type] != null) emit(EVENTS.HELP_RESOLVED, { table: DEMO_TABLE, type })
    else emit(EVENTS.HELP_REQUEST, { table: DEMO_TABLE, type, at: Date.now() })
  }

  /** Plays the staff / kitchen role for the order on screen — over the bus, so every screen follows. */
  function kitchenStep() {
    const o = order
    if (o.replay) {
      if (o.stage === 'cooking') setOrder((cur) => advance(cur, 'ready'))
      else replay()
      return
    }
    if (o.stage === 'ordered' && !o.dispatched) {
      emit(EVENTS.ORDER_DISPATCHED, { id: o.id, table: DEMO_TABLE, items: o.items, dispatchedAt: Date.now() })
    } else if (o.stage === 'ordered') {
      emit(EVENTS.ORDER_STAGE, { id: o.id, table: DEMO_TABLE, stage: 'cooking' })
    } else if (o.stage === 'cooking') {
      emit(EVENTS.ORDER_STAGE, { id: o.id, table: DEMO_TABLE, stage: 'ready' })
    } else if (!o.live) {
      replay()
    }
  }

  /** Re-runs the seeded wait on this phone only (the kitchen has already served #1040). */
  function replay() {
    const t = Date.now()
    setOrder((o) => ({ ...o, placedAt: t - 90_000, readyAt: t + SEED_ETA_MS, stage: 'cooking', dispatched: true, replay: true }))
    setNow(t)
  }

  const step =
    order.stage === 'ordered' && !order.dispatched
      ? { label: 'Staff: send to kitchen', icon: Send }
      : order.stage === 'ordered'
        ? { label: 'Kitchen: start cooking', icon: ChefHat }
        : order.stage === 'cooking'
          ? { label: 'Kitchen: mark ready', icon: ChefHat }
          : order.live
            ? null
            : { label: 'Replay the wait', icon: RotateCcw }

  const shownOrder = order.readyAt == null ? { ...order, readyAt: now + SEED_ETA_MS } : order
  const demoNote = order.live
    ? ready
      ? `Order ${shortId(order.id)} is served. Place another from the menu above to track it here.`
      : `Live order ${shortId(order.id)} — the staff console and kitchen display follow every step.`
    : order.replay
      ? 'Replaying the wait on this phone only — the kitchen already served this order.'
      : `Seeded dinner ${shortId(order.id)} — the same ticket is on the kitchen display. Place your own from the menu above.`

  return (
    <section ref={sectionRef} id="waiting" className="section bg-char-950">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 right-[-12%] size-[34rem] rounded-full bg-ember-500/10 blur-3xl" />
        <div className="absolute bottom-0 left-[-10%] size-[26rem] rounded-full bg-ember-700/10 blur-3xl" />
        <div className="grid-lines absolute inset-0 opacity-50 [mask-image:radial-gradient(70%_60%_at_50%_40%,black,transparent)]" />
      </div>

      <div className="container-x relative">
        <SectionHeader
          eyebrow="While you wait"
          icon={Hourglass}
          title={
            <>
              The wait becomes part of <span className="text-ember-400">the meal.</span>
            </>
          }
          lead="Once the order lands, the guest's phone turns into a live table companion: a countdown synced to the kitchen, one-tap WiFi, loyalty points, table mini-games, and request chips that ping the floor instantly."
        />

        <div className="mt-14 grid items-start gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-10">
          {/* Guest phone + demo controls */}
          <div className="lg:col-span-5">
            <Reveal>
              <WaitPhone
                order={shownOrder}
                now={now}
                balance={loyalty.balance}
                bumpKey={loyalty.bump?.key}
                requests={requests}
                onToggleRequest={toggleRequest}
              />
            </Reveal>

            <div className="mx-auto mt-6 max-w-[340px] lg:max-w-none">
              <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-char-850 px-4 py-3 ring-1 ring-white/[0.06]">
                <span className="font-mono text-[10px] font-semibold tracking-widest text-cream-200/55 uppercase">
                  Demo
                </span>
                {step && (
                  <button type="button" onClick={kitchenStep} className="btn-primary px-4 py-2 text-xs">
                    <step.icon className="size-3.5" aria-hidden="true" />
                    {step.label}
                  </button>
                )}
                <p className="min-w-0 flex-1 basis-48 text-xs leading-snug text-cream-200/60">{demoNote}</p>
              </div>
              <TryHint className="mt-4">Tap Water, Napkins or Bill — watch the staff map</TryHint>
              <TryHint className="mt-2">Countdown runs fast for the demo</TryHint>

              <ul className="mt-10 space-y-6">
                <Feature icon={Timer} title="Live countdown + stage bar">
                  Ordered → Cooking → Ready moves the instant the kitchen bumps a ticket. No refreshing, no guessing.
                </Feature>
                <Feature icon={BellRing} title="Requests that reach the floor">
                  Water, Napkins and Bill chips raise a HELP alert on the staff's live table map in real time.
                </Feature>
                <Feature icon={Gift} title="Rewards that build every visit">
                  1 point per ₹10, plus bonuses for paying in-app and playing the table mini-games.
                </Feature>
              </ul>
            </div>
          </div>

          {/* Bento */}
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
            <Reveal className="sm:col-span-2">
              <StaffMapCard />
            </Reveal>
            <Reveal delay={80}>
              <WifiCard />
            </Reveal>
            <Reveal delay={160}>
              <LoyaltyCard balance={loyalty.balance} visit={loyalty.visit} ledger={loyalty.ledger} bump={loyalty.bump} />
            </Reveal>
            <Reveal className="sm:col-span-2" delay={120}>
              <TableGames onEarn={earn} />
              <TryHint className="mt-4">Answer or spin to earn bonus points — once per visit</TryHint>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
