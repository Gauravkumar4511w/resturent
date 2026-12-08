import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ChefHat, ConciergeBell, LayoutDashboard, Mail, Server, Smartphone, Zap } from 'lucide-react'
import { EVENTS, useLive } from '../../../lib/liveBus.js'
import { LiveDot, TryHint } from '../../ui.jsx'

const GUEST = { Icon: Smartphone }
const SERVER = { Icon: Server, label: 'Server' }
const STAFF = { Icon: ConciergeBell }
const KDS = { Icon: ChefHat }

/** The five hops that keep every screen in sync — same names as the Socket.IO contract. */
const FLOW = [
  {
    event: EVENTS.ORDER_PLACED,
    path: [{ ...GUEST, label: 'Guest app' }, SERVER, { ...STAFF, label: 'Staff console' }],
    copy: 'Guest taps Place order. Express saves it to MongoDB, the ticket lands on the staff console and the manager’s order count ticks up.',
    speed: '~instant',
  },
  {
    event: EVENTS.ORDER_DISPATCHED,
    path: [{ ...STAFF, label: 'Staff console' }, SERVER, { ...KDS, label: 'Kitchen display' }],
    copy: 'One tap sends the ticket to the kitchen, already split into Tandoor, Curry and Drinks stations.',
    speed: '~instant',
  },
  {
    event: EVENTS.ORDER_STAGE,
    path: [{ ...KDS, label: 'Kitchen display' }, SERVER, { ...GUEST, label: 'Guest stage bar' }],
    copy: 'Cooks bump the ticket and the guest’s Ordered → Cooking → Ready bar and countdown move on their own.',
    speed: '~instant',
  },
  {
    event: EVENTS.HELP_REQUEST,
    path: [{ ...GUEST, label: 'Guest chips' }, SERVER, { ...STAFF, label: 'Staff table map' }],
    copy: 'Water, Napkins or Bill raises a HELP alert on table T5 in the staff’s live table map.',
    speed: '~instant',
  },
  {
    event: EVENTS.PAYMENT_DONE,
    path: [
      { ...GUEST, label: 'Guest checkout' },
      SERVER,
      [
        { Icon: LayoutDashboard, label: 'Manager revenue' },
        { Icon: Mail, label: 'Email receipt' },
      ],
    ],
    copy: 'Revenue updates on the manager view, the table frees up once the bill is fully settled, and the itemized receipt is emailed automatically.',
    speed: '~instant · email in moments',
  },
]

const TRACKED = new Set(FLOW.map((f) => f.event))
const FLASH_MS = 2600

/**
 * Real-time event flow (R48). Listens to the in-page live bus, so when a
 * visitor uses the demos above, the matching row lights up.
 */
export default function EventFlow() {
  const [hits, setHits] = useState({})
  const [flash, setFlash] = useState({})
  const timers = useRef({})

  useEffect(() => {
    const t = timers.current
    return () => Object.values(t).forEach(clearTimeout)
  }, [])

  useLive('*', ({ type, detail }) => {
    if (!TRACKED.has(type)) return
    setHits((h) => ({ ...h, [type]: { count: (h[type]?.count ?? 0) + 1, table: detail?.table } }))
    setFlash((f) => ({ ...f, [type]: true }))
    clearTimeout(timers.current[type])
    timers.current[type] = setTimeout(() => setFlash((f) => ({ ...f, [type]: false })), FLASH_MS)
  })

  return (
    <div data-req="R48">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="h-card text-cream-50">Real-time event flow</h3>
        <LiveDot label="Listening to this page" />
      </div>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-cream-200/70">
        Each arrow is a single WebSocket message — no polling, no page refresh — so every screen updates about as fast
        as the network allows.
      </p>
      <TryHint className="mt-4">Use the demos above — matching events light up here</TryHint>

      <div className="relative mt-6">
        {/* timeline rail */}
        <span
          aria-hidden="true"
          className="absolute top-6 bottom-6 left-6 w-px bg-linear-to-b from-ember-500/50 via-ember-500/20 to-transparent sm:left-[1.625rem]"
        />
        <ol className="relative space-y-3">
          {FLOW.map((row, i) => {
            const hit = hits[row.event]
            const on = !!flash[row.event]
            return (
              <li
                key={row.event}
                className={`relative rounded-2xl p-4 pl-12 ring-1 transition-[background-color,box-shadow] duration-500 sm:p-5 sm:pl-14 ${
                  on
                    ? 'bg-ember-500/12 shadow-[0_0_40px_-12px_rgb(226_105_30/0.6)] ring-ember-500/60'
                    : 'bg-char-850 ring-white/[0.06]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute top-4 left-3 grid size-6 place-items-center rounded-full font-mono text-[10px] font-semibold ring-1 transition sm:top-5 sm:left-3.5 ${
                    on ? 'bg-ember-500 text-char-950 ring-ember-400' : 'bg-char-900 text-ember-300 ring-ember-500/40'
                  }`}
                >
                  {i + 1}
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  <code className="rounded-md bg-char-950 px-2 py-0.5 font-mono text-[13px] font-semibold text-ember-300 ring-1 ring-ember-500/25">
                    {row.event}
                  </code>
                  {hit && (
                    <span className="chip bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-cream-200/70 ring-1 ring-white/10">
                      {on ? `just fired${hit.table ? ` · ${hit.table}` : ''}` : `seen ×${hit.count}`}
                    </span>
                  )}
                  <span className="chip ml-auto bg-herb-400/10 px-2 py-0.5 text-[11px] text-herb-400 ring-1 ring-herb-400/25">
                    <Zap className="size-3" aria-hidden="true" />
                    {row.speed}
                  </span>
                </div>

                <p className="mt-3 flex flex-wrap items-center gap-1.5">
                  {row.path.map((node, j) => (
                    <PathStep key={j} node={node} last={j === row.path.length - 1} />
                  ))}
                </p>

                <p className="mt-2.5 text-sm leading-relaxed text-cream-200/70">{row.copy}</p>
              </li>
            )
          })}
        </ol>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-cream-300/70">
        Also on the wire: <code className="font-mono text-cream-200/80">help:resolved</code> clears a HELP alert and{' '}
        <code className="font-mono text-cream-200/80">rating:submitted</code> sends the guest’s one-tap stars to the manager view.
      </p>
    </div>
  )
}

function PathStep({ node, last }) {
  const nodes = Array.isArray(node) ? node : [node]
  return (
    <>
      {nodes.map((n, k) => (
        <span key={n.label} className="contents">
          {k > 0 && (
            <span className="text-xs font-semibold text-cream-300/65">
              <span aria-hidden="true">+</span>
              <span className="sr-only">and</span>
            </span>
          )}
          <Hop {...n} />
        </span>
      ))}
      {!last && (
        <>
          <ArrowRight className="size-3.5 shrink-0 text-ember-500/70" aria-hidden="true" />
          <span className="sr-only">to</span>
        </>
      )}
    </>
  )
}

function Hop({ Icon, label }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-char-950/70 px-2 py-1 text-xs font-semibold text-cream-100 ring-1 ring-white/[0.07]">
      <Icon className="size-3.5 text-ember-400" aria-hidden="true" />
      {label}
    </span>
  )
}
