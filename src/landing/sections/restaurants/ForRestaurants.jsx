// "For restaurants" (P3 + T5): one short section. A live WebGL floor plan of the
// dining room on top, the three staff screens as a fanned 3D trio below it, and
// the tech stack as a compact strip. The staff console's buttons drive everything:
// the KDS, the manager's figures and the beacons on the 3D floor.

import { useEffect, useState, useSyncExternalStore } from 'react'
import { BellRing, ChefHat, LayoutDashboard, MonitorSmartphone, RadioTower, RotateCcw, Store } from 'lucide-react'
import { FloatCard, IconTile, LiveDot, Reveal, Stage, TryHint, WindowFrame3D } from '../../ui/primitives.jsx'
import Scene3D from '../../ui/Scene3D.jsx'
import { MANAGER, T7_TICKETS, TECH } from './data.js'
import { FLOOR_MAP, LEGEND, TABLE_STATES, demoStates, pushFloor } from './floor.js'
import { KitchenDisplay, ManagerView, StaffConsole } from './StaffScreens.jsx'

const loadFloor = () => import('./floorScene.js').then((m) => m.buildFloorScene)
// The scene re-fits the camera to the canvas on every resize; this is its starting point.
const FLOOR_CAMERA = { fov: 22, position: [0, 11, 14], lookAt: [0, 0.3, 0] }

// The glass callout over the floor follows the latest staff action (decorative; the
// aria-live status below says the same in words).
const EVENTS = {
  idle: { icon: RadioTower, tint: 'ocean', title: 'Live floor · 6 tables', sub: 'Every screen synced over WebSockets' },
  sent: { icon: ChefHat, tint: 'saffron', title: `T7 sent to the kitchen`, sub: `${T7_TICKETS.length} station tickets on the rail` },
  acked: { icon: BellRing, tint: 'basil', title: 'T5 · Water on the way', sub: 'The waiter is fetching it' },
}

const WIDE = '(min-width: 1024px)'
const subscribeWide = (cb) => {
  const m = window.matchMedia(WIDE)
  m.addEventListener('change', cb)
  return () => m.removeEventListener('change', cb)
}
/** True on lg+ screens, where the three screens fan out in 3D. */
const useWide = () =>
  useSyncExternalStore(
    subscribeWide,
    () => window.matchMedia(WIDE).matches,
    () => false,
  )

export default function ForRestaurants() {
  const [sent, setSent] = useState(false)
  const [acked, setAcked] = useState(false)
  const [event, setEvent] = useState('idle')
  const [status, setStatus] = useState('')
  const wide = useWide()
  const states = demoStates({ sent, acked })

  // Mirror the demo into the 3D floor plan.
  useEffect(() => {
    pushFloor(demoStates({ sent, acked }))
  }, [sent, acked])

  const send = () => {
    setSent(true)
    setEvent('sent')
    setStatus(
      `Table 7's order went to the kitchen as ${T7_TICKETS.length} tickets, one per station. Orders today: ${MANAGER.orders + 1}.`,
    )
  }
  const ack = () => {
    setAcked(true)
    setEvent('acked')
    setStatus('Water request from Table 5 acknowledged. The guest now sees "On the way".')
  }
  const reset = () => {
    setSent(false)
    setAcked(false)
    setEvent('idle')
    setStatus('Staff demo reset.')
  }

  const ev = EVENTS[event]

  return (
    <section id="restaurants" aria-labelledby="restaurants-title" className="relative py-20 sm:py-28">
      <div className="wrap">
        <Reveal className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-14">
          <div className="lg:col-span-7">
            <p className="kicker text-ocean-700">
              <Store className="size-3.5" aria-hidden="true" />
              For restaurants
            </p>
            <h2 id="restaurants-title" className="t-display mt-6">
              Every tap lands on your team&apos;s screens, <em className="accent text-ocean-600">live.</em>
            </h2>
          </div>
          <p className="t-lead lg:col-span-5 lg:pb-2">
            Guests use the web app. Your team gets three screens that update the moment anything changes: one for the
            floor, one for the kitchen and one for the manager.
          </p>
        </Reveal>

        <Stage tint="ocean" className="mt-10 sm:mt-14" innerClassName="px-4 py-8 sm:px-8 sm:py-12 lg:px-12">
          {/* The dining room in 3D (8/12 on wide screens, so the room fills its box) with the live panel beside it */}
          <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="relative lg:col-span-8">
              <p className="sr-only">
                Illustration: a 3D floor plan of the dining room. Each table has a beacon in the colour of its status on
                the staff console&apos;s table map, and a waiter walks between the tables.
              </p>
              <Scene3D
                load={loadFloor}
                camera={FLOOR_CAMERA}
                className="relative h-[300px] sm:h-[400px] md:h-[460px] lg:h-[520px]"
                fallback={<FloorFallback states={states} />}
              />
            </div>
            <div className="order-first flex flex-col gap-5 lg:order-none lg:col-span-4">
              <div className="flex flex-wrap items-center justify-center gap-3 lg:flex-col lg:items-start">
                <TryHint>Try the staff console&apos;s buttons</TryHint>
                <button type="button" onClick={reset} className="btn-clay-light btn-sm">
                  <RotateCcw className="size-4" aria-hidden="true" />
                  Reset demo
                </button>
              </div>
              <div aria-hidden="true" className="hidden justify-center sm:flex lg:justify-start">
                <div key={event} className="animate-pop-in" style={{ perspective: '900px' }}>
                  <FloatCard {...ev} z={40} className="w-[250px]" />
                </div>
              </div>
              <ul
                aria-label="Beacon colours on the floor plan"
                className="flex flex-wrap justify-center gap-x-4 gap-y-2 lg:grid lg:grid-cols-2 lg:gap-x-3 lg:gap-y-2.5"
              >
                {LEGEND.map((l) => (
                  <li key={l.state} className="flex items-center gap-1.5 text-xs font-semibold text-ink-700">
                    <span
                      aria-hidden="true"
                      className={`size-2.5 shrink-0 rounded-full shadow-[0_1px_0_rgb(29_25_21/0.25)] ${TABLE_STATES[l.state].dot}`}
                    />
                    {l.label}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* The three staff screens, fanned out in 3D on wide screens */}
          <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-6 lg:mt-12 lg:grid-cols-3 lg:gap-5">
            <ScreenPanel
              icon={MonitorSmartphone}
              tint="ocean"
              title="Staff console"
              device="Floor staff · tablet"
              text="New orders and guest requests appear on a live table map. Staff send tickets to the kitchen in one tap."
              restY={wide ? 16 : 0}
              className="sd-swing-l lg:mt-8"
            >
              <StaffConsole states={states} sent={sent} acked={acked} onSend={send} onAck={ack} />
            </ScreenPanel>
            <ScreenPanel
              icon={ChefHat}
              tint="tomato"
              title="Kitchen display"
              device="Kitchen · wall screen"
              text="Tickets split by station, so Tandoor, Curry and Drinks each see only their dishes, with a live timer on every ticket."
              restX={wide ? 10 : 6}
              className="sd-rise"
            >
              <KitchenDisplay sent={sent} />
            </ScreenPanel>
            <ScreenPanel
              icon={LayoutDashboard}
              tint="basil"
              title="Manager view"
              device="Manager · any browser"
              text="Live table occupancy, orders and revenue for the day, updated as each order comes in."
              restY={wide ? -16 : 0}
              className="sd-swing-r md:col-span-2 lg:col-span-1 lg:mt-8"
            >
              <ManagerView sent={sent} />
            </ScreenPanel>
          </div>
        </Stage>

        <p role="status" aria-live="polite" className="sr-only">
          {status}
        </p>

        <TechStrip />
      </div>
    </section>
  )
}

/** One staff screen: heading, the screen as a 3D window, one line on what it does. */
function ScreenPanel({ icon, tint, title, device, text, restX = 6, restY = 0, className = '', children }) {
  return (
    <article className={`flex min-w-0 flex-col ${className}`}>
      <div className="flex items-center gap-3 px-1">
        <IconTile icon={icon} tint={tint} />
        <div className="min-w-0">
          <h3 className="t-title text-lg leading-tight">{title}</h3>
          <p className="text-xs font-semibold text-ink-700">{device}</p>
        </div>
      </div>
      <WindowFrame3D
        title={`${title} · Spice Route Kitchen`}
        badge={<LiveDot />}
        restX={restX}
        restY={restY}
        className="mt-4"
        bodyClassName="bg-white p-3 sm:p-3.5"
      >
        {children}
      </WindowFrame3D>
      <p className="mt-4 px-1 text-sm leading-relaxed text-ink-700">{text}</p>
    </article>
  )
}

function TechStrip() {
  return (
    <Reveal className="clay mt-6 p-5 sm:p-7">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <h3 className="kicker self-start">Under the hood</h3>
        <p className="text-sm text-ink-700">One codebase for the guest app and every staff screen.</p>
      </div>
      <ul aria-label="Tech stack" className="mt-6 grid gap-x-6 gap-y-5 min-[460px]:grid-cols-2 lg:grid-cols-5">
        {TECH.map((t) => (
          <li key={t.name} className="flex items-start gap-3">
            <IconTile icon={t.icon} tint={t.tint} size="sm" className="mt-0.5" />
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-1.5 text-sm font-bold text-ink-900">
                {t.name}
                {t.key && <span className="pill bg-tomato-50 px-1.5 py-0 text-[10px] text-tomato-700 ring-1 ring-tomato-200">real-time</span>}
              </p>
              <p className="mt-0.5 text-xs leading-snug text-ink-500">{t.role}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-6 border-t border-line pt-4 text-xs leading-relaxed text-ink-500">
        Plus QR URL routing (<code className="gmono font-bold text-tomato-700">?table=T5</code> ties each code to its
        table), a payment gateway for paying at the table and transactional email for receipts.
      </p>
    </Reveal>
  )
}

/** No-WebGL fallback: the same six tables as a CSS 3D isometric floor (decorative). */
function FloorFallback({ states }) {
  return (
    <div className="grid size-full place-items-center overflow-hidden" style={{ perspective: '1100px' }}>
      <ul className="grid grid-cols-3 gap-3 [transform:rotateX(52deg)_rotateZ(-38deg)] [transform-style:preserve-3d]">
        {FLOOR_MAP.map((t) => {
          const s = TABLE_STATES[states[t.id] ?? t.state]
          return (
            <li
              key={t.id}
              className={`grid size-16 place-items-center rounded-2xl shadow-[0_7px_0_var(--color-line-strong)] ring-1 sm:size-20 ${s.cls}`}
            >
              <span className={`size-4 rounded-full ${s.dot}`} />
            </li>
          )
        })}
      </ul>
    </div>
  )
}
