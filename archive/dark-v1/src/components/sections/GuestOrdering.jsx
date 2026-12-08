import { BadgePercent, Flame, Link2, QrCode, Search, ShieldCheck, Smartphone } from 'lucide-react'
import { RESTAURANT } from '../../data/menu.js'
import { DEMO_TABLE } from '../../lib/liveBus.js'
import { Feature, LiveDot, PhoneFrame, Reveal, SectionHeader, TryHint } from '../ui.jsx'
import GuestMenuApp from './guest/GuestMenuApp.jsx'
import QrPattern from './guest/QrPattern.jsx'

/** Guest Mobile Web App — scan the table QR, browse, customise and order from the browser. */
export default function GuestOrdering() {
  return (
    <section id="guest" aria-labelledby="guest-title" className="section overflow-x-clip bg-char-900">
      <div aria-hidden="true" className="ember-glow pointer-events-none absolute inset-0 opacity-70" />
      <div className="container-x relative grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
        {/* Copy column */}
        <div className="min-w-0 lg:col-span-7">
          <SectionHeader
            eyebrow="Guest mobile web app"
            icon={Smartphone}
            title={
              <span id="guest-title">
                Scan, browse, order. <span className="text-ember-400">No app required.</span>
              </span>
            }
            lead={`Every table has its own QR code. One scan opens ${RESTAURANT.name}'s live menu in the phone's browser, already linked to table ${DEMO_TABLE} — no download, no sign-up, no waving down a server.`}
          />

          <Reveal delay={120}>
            <ul className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2">
              <Feature icon={QrCode} title="Table QR, straight to the browser">
                Point the camera and the menu opens as a web page. Nothing to install, no account to create.
              </Feature>
              <Feature icon={Link2} title={`Pre-linked to table ${DEMO_TABLE}`}>
                URL routing carries the table number into the session, so every order lands at the right seat.
              </Feature>
              <Feature icon={Search} title="Instant search & category filters">
                Results narrow as you type. Jump between Starters, Tandoor, Curries, Breads, Drinks and Combos.
              </Feature>
              <Feature icon={ShieldCheck} title="Allergens on every dish">
                Dairy, gluten, nuts, fish and more are tagged up front — not buried in the fine print.
              </Feature>
              <Feature icon={Flame} title="Spice level & portion size">
                Mild to Fiery, Half to Large. The price updates live as guests customise each dish.
              </Feature>
              <Feature icon={BadgePercent} title="Combos, then one-tap ordering">
                Bundles show what's inside and what you save. Place order and the ticket hits the staff console.
              </Feature>
            </ul>
          </Reveal>

          {/* QR URL routing, made concrete */}
          <Reveal delay={200}>
            <div className="card-dark mt-10 overflow-hidden">
              <div className="flex items-center gap-2 border-b border-white/[0.06] px-5 py-2.5">
                <Link2 className="size-3.5 text-ember-400" aria-hidden="true" />
                <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-cream-300/70 uppercase">
                  QR URL routing
                </span>
                <LiveDot label="Linked" className="ml-auto" />
              </div>
              <dl className="grid gap-3 px-5 py-4 text-sm sm:grid-cols-[auto_1fr] sm:gap-x-6">
                <dt className="text-cream-300/60">Table QR opens</dt>
                <dd className="mono break-all text-cream-100">
                  embertable.app/spice-route/menu<span className="font-semibold text-ember-400">?table={DEMO_TABLE}</span>
                </dd>
                <dt className="text-cream-300/60">Session</dt>
                <dd className="mono text-cream-100">
                  {RESTAURANT.name} · Table <span className="text-herb-400">{DEMO_TABLE}</span>
                </dd>
                <dt className="text-cream-300/60">Live channel</dt>
                <dd className="mono text-cream-100">
                  socket room <span className="text-herb-400">table:{DEMO_TABLE}</span>
                </dd>
              </dl>
            </div>
          </Reveal>

          <TryHint className="mt-8">Try it — place an order and watch it reach the staff console below</TryHint>
        </div>

        {/* Interactive phone */}
        <div className="relative min-w-0 lg:col-span-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-16 bottom-16 rounded-full bg-ember-500/25 blur-3xl"
          />

          {/* Table tent the guest just scanned (decorative) */}
          <div
            aria-hidden="true"
            className="card-cream absolute top-20 -left-10 z-0 hidden w-36 -rotate-6 p-3 xl:block"
          >
            <p className="font-mono text-[8px] font-bold tracking-[0.2em] text-ember-700 uppercase">Scan to order</p>
            <QrPattern className="mt-2 rounded-lg bg-white p-1.5" />
            <p className="mt-2 text-center font-display text-lg leading-none font-semibold">Table {DEMO_TABLE}</p>
          </div>

          <PhoneFrame
            table={DEMO_TABLE}
            label={`Interactive demo: ${RESTAURANT.name} menu at table ${DEMO_TABLE}`}
            className="z-10 h-[640px]"
          >
            <GuestMenuApp />
          </PhoneFrame>

          <p className="relative mt-6 flex items-center justify-center gap-2 text-center text-xs font-semibold text-cream-200/70">
            <LiveDot label="" />
            Orders reach the staff console the instant they're placed
          </p>
        </div>
      </div>
    </section>
  )
}
