import { useState } from 'react'
import { ChefHat, LayoutDashboard, MonitorSmartphone, RotateCcw, Store } from 'lucide-react'
import { IconTile, LiveDot, Reveal, TryHint } from '../ui.jsx'
import { MANAGER, T7_TICKETS, TECH } from './frame/restaurants.js'
import { KitchenMock, ManagerMock, StaffConsoleMock } from './frame/StaffMocks.jsx'

export default function ForRestaurants() {
  const [sent, setSent] = useState(false)
  const [acked, setAcked] = useState(false)
  const [status, setStatus] = useState('')

  const send = () => {
    setSent(true)
    setStatus(
      `Table 7's order went to the kitchen as ${T7_TICKETS.length} tickets, one per station. Orders today: ${MANAGER.orders + 1}.`,
    )
  }
  const ack = () => {
    setAcked(true)
    setStatus('Water request from Table 5 acknowledged. The guest now sees "On the way".')
  }
  const reset = () => {
    setSent(false)
    setAcked(false)
    setStatus('Staff demo reset.')
  }

  return (
    <section id="restaurants" aria-labelledby="restaurants-title" className="section bg-paper-2">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16">
          <Reveal>
            <p className="eyebrow">
              <Store className="size-4" aria-hidden="true" />
              For restaurants
            </p>
            <h2 id="restaurants-title" className="h-display mt-4">
              Every tap a guest makes lands on your staff&apos;s screens, live.
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <p className="text-lg leading-relaxed text-ink-700">
              Guests use the web app. Your team gets three screens that update the moment anything changes: one for
              the floor, one for the kitchen and one for the manager.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
              <TryHint>Try the buttons on the staff console</TryHint>
              <button
                type="button"
                onClick={reset}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2 py-1 text-xs font-bold text-ink-700 underline-offset-4 hover:text-ink-900 hover:underline"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Reset demo
              </button>
            </div>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <ScreenCard
            icon={MonitorSmartphone}
            tint="ocean"
            title="Staff console"
            device="Floor staff · tablet"
            text="New orders and guest requests appear on a live table map. Staff send tickets to the kitchen in one tap."
          >
            <StaffConsoleMock sent={sent} acked={acked} onSend={send} onAck={ack} />
          </ScreenCard>
          <ScreenCard
            icon={ChefHat}
            tint="tomato"
            title="Kitchen display"
            device="Kitchen · wall screen"
            text="Tickets split by station, so Tandoor, Curry and Drinks each see only their dishes, with a live timer on every ticket."
            delay={80}
          >
            <KitchenMock sent={sent} />
          </ScreenCard>
          <ScreenCard
            icon={LayoutDashboard}
            tint="basil"
            title="Manager view"
            device="Manager · any browser"
            text="Live table occupancy, orders and revenue for the day, updated as each order comes in."
            delay={160}
            className="md:col-span-2 lg:col-span-1"
          >
            <ManagerMock sent={sent} />
          </ScreenCard>
        </div>

        <p aria-live="polite" className="sr-only">
          {status}
        </p>

        <TechStrip />
      </div>
    </section>
  )
}

function ScreenCard({ icon, tint, title, device, text, delay = 0, className = '', children }) {
  return (
    <Reveal as="article" delay={delay} className={`card flex flex-col p-5 sm:p-6 ${className}`}>
      <div className="flex items-center gap-3">
        <IconTile icon={icon} tint={tint} />
        <div className="min-w-0">
          <h3 className="h-card text-lg leading-tight">{title}</h3>
          <p className="text-xs font-semibold text-ink-500">{device}</p>
        </div>
        <LiveDot className="ml-auto" />
      </div>
      <p className="mt-4 text-sm leading-relaxed text-ink-700">{text}</p>
      <div className="well mt-5 flex-1 p-3">{children}</div>
    </Reveal>
  )
}

function TechStrip() {
  return (
    <Reveal className="mt-8 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-line sm:p-7">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
        <h3 className="eyebrow">Under the hood</h3>
        <p className="text-sm text-ink-500">One codebase for the guest app and every staff screen.</p>
      </div>
      <ul className="mt-6 grid gap-x-6 gap-y-5 min-[440px]:grid-cols-2 lg:grid-cols-4">
        {TECH.map((t) => (
          <li key={t.name} className="flex items-start gap-3">
            <span
              className={`grid size-9 shrink-0 place-items-center rounded-xl ring-1 ${
                t.key ? 'bg-tomato-100 text-tomato-700 ring-tomato-200' : 'bg-paper-2 text-ink-700 ring-line'
              }`}
            >
              <t.icon className="size-[18px]" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-ink-900">{t.name}</p>
              <p className="text-xs leading-snug text-ink-500">
                {t.code && <code className="mono mr-1 font-bold text-tomato-700">{t.code}</code>}
                {t.role}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Reveal>
  )
}
