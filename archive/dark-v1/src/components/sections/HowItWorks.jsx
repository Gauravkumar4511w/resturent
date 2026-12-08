import {
  ArrowLeftRight,
  ArrowRight,
  ChefHat,
  ConciergeBell,
  LayoutDashboard,
  QrCode,
  Radio,
  Receipt,
  Route,
  Smartphone,
  Timer,
  Workflow,
} from 'lucide-react'
import { DEMO_TABLE } from '../../lib/liveBus.js'
import { LiveDot, Reveal, SectionHeader } from '../ui.jsx'
import QrPattern from './guest/QrPattern.jsx'

/* ------------------------------------------------------------------ */
/* Decorative mini-screens for the three role cards (aria-hidden)      */
/* ------------------------------------------------------------------ */

function GuestPreview() {
  return (
    <div className="flex h-full items-center justify-center gap-4">
      <div className="w-[92px] rounded-[16px] bg-char-600 p-1 shadow-[0_14px_30px_-10px_rgb(0_0_0/0.8)]">
        <div className="rounded-[12px] bg-cream-50 p-1.5">
          <div className="mono truncate rounded bg-char-900/[0.07] px-1 py-px text-[6.5px] text-char-600">
            ?table=<b className="text-ember-600">{DEMO_TABLE}</b>
          </div>
          {[0.8, 0.6, 0.7].map((w, i) => (
            <div key={i} className="mt-1.5 flex items-center gap-1">
              <span className="size-3.5 shrink-0 rounded bg-char-900" />
              <span className="min-w-0 flex-1">
                <span className="block h-1 rounded bg-char-900/15" style={{ width: `${w * 100}%` }} />
              </span>
            </div>
          ))}
          <div className="mt-2 rounded-md bg-ember-500 py-0.5 text-center text-[6.5px] font-bold text-char-950">Place order</div>
        </div>
      </div>
      <div className="flex flex-col gap-1.5 text-[10px] font-semibold">
        <span className="rounded-full bg-cream-50/10 px-2.5 py-1 text-cream-100">Spice · Hot</span>
        <span className="rounded-full bg-ember-500/20 px-2.5 py-1 text-ember-300">Ordered → Cooking</span>
        <span className="rounded-full bg-chili-500/20 px-2.5 py-1 text-chili-400">Water please</span>
      </div>
    </div>
  )
}

function StaffPreview() {
  const tables = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8']
  const busy = new Set(['T1', 'T2', 'T6', 'T7'])
  return (
    <div className="flex h-full flex-col justify-center">
      <div className="grid grid-cols-4 gap-1.5">
        {tables.map((t) => {
          const cls =
            t === 'T5'
              ? 'bg-ember-500 text-char-950'
              : t === 'T3'
                ? 'bg-chili-500 text-cream-50 animate-pulse'
                : busy.has(t)
                  ? 'bg-cream-50/12 text-cream-100'
                  : 'text-cream-300/40 ring-1 ring-white/10'
          return (
            <span key={t} className={`grid h-8 place-items-center rounded-md font-mono text-[9px] leading-none font-semibold ${cls}`}>
              {t === 'T3' ? 'HELP' : t}
            </span>
          )
        })}
      </div>
      <div className="mt-2.5 flex items-center gap-2 rounded-lg bg-cream-100 px-2 py-1.5 text-[9.5px] text-char-900">
        <span className="mono font-bold">#1043 · {DEMO_TABLE}</span>
        <span className="text-char-500">4 items</span>
        <span className="ml-auto rounded bg-char-900 px-1.5 py-0.5 font-bold text-cream-50">Dispatch →</span>
      </div>
    </div>
  )
}

function KdsPreview() {
  const cols = [
    ['Tandoor', '04:12', 'text-saffron-400'],
    ['Curry', '07:38', 'text-chili-400'],
    ['Drinks', '00:52', 'text-herb-400'],
  ]
  return (
    <div className="grid h-full grid-cols-3 gap-1.5">
      {cols.map(([name, time, tone]) => (
        <div key={name} className="flex flex-col rounded-lg bg-char-800 p-1.5 ring-1 ring-white/[0.06]">
          <p className="font-mono text-[7.5px] font-semibold tracking-[0.16em] text-cream-300/70 uppercase">{name}</p>
          <div className="mt-1.5 rounded bg-cream-100 p-1.5">
            <div className="h-1 w-3/4 rounded bg-char-900/25" />
            <div className="mt-1 h-1 w-1/2 rounded bg-char-900/15" />
            <p className="mono mt-1.5 text-[9px] font-bold text-char-900">{time}</p>
          </div>
          <div className="mt-1 rounded bg-cream-100/80 p-1.5">
            <div className="h-1 w-2/3 rounded bg-char-900/20" />
          </div>
          <p className={`mono mt-auto flex items-center gap-1 pt-1 text-[8.5px] font-semibold ${tone}`}>
            <span className="size-1.5 rounded-full bg-current" />
            {name === 'Drinks' ? 'Ready' : 'Cooking'}
          </p>
        </div>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

const ROLES = [
  {
    key: 'guest',
    who: 'For diners',
    device: 'Phone browser',
    icon: Smartphone,
    title: 'Guest Mobile Web App',
    sees: 'Their table’s live menu, order stage, countdown and itemised bill.',
    does: 'Orders, customises dishes, pings staff for help, splits the bill and pays.',
    href: '#guest',
    cta: 'Explore the guest app',
    Preview: GuestPreview,
  },
  {
    key: 'staff',
    who: 'For floor staff',
    device: 'Floor tablet',
    icon: ConciergeBell,
    title: 'Staff Floor & Order Console',
    sees: 'Incoming tickets and a live table map that flashes HELP requests.',
    does: 'Confirms each ticket, dispatches it to the kitchen and clears requests.',
    href: '#staff',
    cta: 'Open the staff console',
    Preview: StaffPreview,
  },
  {
    key: 'kitchen',
    who: 'For the kitchen',
    device: 'Kitchen screen',
    icon: ChefHat,
    title: 'Kitchen Display System',
    sees: 'Tickets split by station — Tandoor, Curry, Drinks — with elapsed timers.',
    does: 'Moves items from cooking to ready, which updates the guest instantly.',
    href: '#kitchen',
    cta: 'See the KDS',
    Preview: KdsPreview,
  },
]

/** Events travelling between neighbouring screens (shown on the sync rail). */
const LINKS = ['orders · help requests', 'tickets · stage updates']

const STEPS = [
  {
    icon: QrCode,
    title: 'Scan the table QR',
    body: `Every table has its own code. ${DEMO_TABLE}’s opens the menu already linked to table ${DEMO_TABLE}.`,
    tags: ['Guest app'],
    href: '#guest',
    cta: 'See the QR menu',
  },
  {
    icon: Smartphone,
    title: 'Order from the browser — no app',
    body: 'Search, filter by category, check allergens, set spice and portion, add a combo, place the order.',
    tags: ['Guest app'],
    href: '#guest',
    cta: 'Try the menu',
  },
  {
    icon: ConciergeBell,
    title: 'Staff console receives & dispatches',
    body: 'The ticket pops onto the floor console in real time. One tap sends it to the kitchen.',
    tags: ['Staff console'],
    href: '#staff',
    cta: 'Open the console',
  },
  {
    icon: ChefHat,
    title: 'KDS splits it by station',
    body: 'Tandoor, Curry and Drinks each see only their items, with live elapsed timers on every ticket.',
    tags: ['KDS'],
    href: '#kitchen',
    cta: 'See the kitchen display',
  },
  {
    icon: Timer,
    title: 'Guest tracks, plays, asks',
    body: 'A live countdown and Ordered → Cooking → Ready stage bar, a spice trivia quiz, and Water / Napkins / Bill chips that flash HELP on the staff map.',
    tags: ['Guest app', 'Staff console'],
    href: '#waiting',
    cta: 'Explore the wait',
  },
  {
    icon: Receipt,
    title: 'Split, tip, pay, rate',
    body: 'Split the itemised bill, pick a tip, pay by Cash, Card, Bank Transfer, Apple Pay or Google Pay/UPI. The receipt is emailed automatically; one tap leaves a star rating.',
    tags: ['Guest app'],
    href: '#checkout',
    cta: 'See checkout',
  },
]

/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */

function RoleCard({ role }) {
  const { icon: Icon, Preview } = role
  return (
    <article className="card-cream relative flex flex-1 flex-col p-3 transition duration-300 hover:-translate-y-1 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ember-400">
      <div
        aria-hidden="true"
        className="grid-lines relative h-40 overflow-hidden rounded-2xl bg-char-900 p-4 ring-1 ring-black/20"
      >
        <span className="pointer-events-none absolute -top-12 -right-12 size-40 rounded-full bg-ember-500/20 blur-2xl" />
        <div className="relative h-full">
          <Preview />
        </div>
      </div>
      <div className="flex flex-1 flex-col px-3 pt-5 pb-3">
        <div className="flex items-center justify-between gap-3">
          <p className="font-mono text-[11px] font-semibold tracking-[0.2em] text-ember-700 uppercase">{role.who}</p>
          <span className="chip chip-cream">
            <Icon className="size-3.5" aria-hidden="true" />
            {role.device}
          </span>
        </div>
        <h3 className="h-card mt-3 text-char-900">{role.title}</h3>
        <dl className="mt-4 flex-1 space-y-3 text-sm leading-relaxed">
          <div>
            <dt className="font-bold text-char-900">Sees</dt>
            <dd className="text-char-600">{role.sees}</dd>
          </div>
          <div>
            <dt className="font-bold text-char-900">Does</dt>
            <dd className="text-char-600">{role.does}</dd>
          </div>
        </dl>
        <a
          href={role.href}
          className="mt-5 inline-flex items-center gap-1.5 self-start text-sm font-bold text-ember-700 transition after:absolute after:inset-0 after:rounded-3xl hover:text-ember-600 focus-visible:outline-none"
        >
          {role.cta}
          <ArrowRight className="size-4" aria-hidden="true" />
        </a>
      </div>
    </article>
  )
}

/** Mobile-only vertical connector between stacked role cards. */
function MobileLink({ label }) {
  return (
    <div aria-hidden="true" className="flex flex-col items-center lg:hidden">
      <span className="h-5 w-px bg-ember-500/60" />
      {label && (
        <span className="my-1 inline-flex items-center gap-1.5 rounded-full bg-char-850 px-3 py-1 font-mono text-[10px] font-semibold tracking-wider text-ember-300 ring-1 ring-ember-500/30">
          <ArrowLeftRight className="size-3" />
          {label}
        </span>
      )}
      <span className="h-5 w-px bg-ember-500/60" />
    </div>
  )
}

function TableTent() {
  return (
    <figure className="card-cream relative mx-auto w-full max-w-[19rem] p-5 lg:mx-0">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] font-bold tracking-[0.22em] text-ember-700 uppercase">Scan to order</span>
        <span className="chip chip-cream">Dine-in</span>
      </div>
      <div className="relative mt-4 rounded-2xl bg-white p-4 ring-1 ring-char-900/10">
        <QrPattern />
        {/* viewfinder corners */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-1.5">
          <span className="absolute top-0 left-0 size-5 rounded-tl-lg border-t-2 border-l-2 border-ember-500" />
          <span className="absolute top-0 right-0 size-5 rounded-tr-lg border-t-2 border-r-2 border-ember-500" />
          <span className="absolute bottom-0 left-0 size-5 rounded-bl-lg border-b-2 border-l-2 border-ember-500" />
          <span className="absolute right-0 bottom-0 size-5 rounded-br-lg border-r-2 border-b-2 border-ember-500" />
        </span>
      </div>
      <figcaption className="mt-4 text-center">
        <span className="block font-display text-3xl font-semibold text-char-900">Table {DEMO_TABLE}</span>
        <span className="mono mt-1 block text-xs text-char-500">
          embertable.app/…<span className="font-semibold text-ember-700">?table={DEMO_TABLE}</span>
        </span>
        <span className="mt-3 block text-sm text-char-600">Opens in the phone’s browser. No app, no sign-up.</span>
      </figcaption>
    </figure>
  )
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

export default function HowItWorks() {
  return (
    <section id="how" aria-labelledby="how-title" className="section overflow-x-clip bg-char-950">
      <div aria-hidden="true" className="grid-lines pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
      <div className="container-x relative">
        <SectionHeader
          align="center"
          eyebrow="How it works"
          icon={Workflow}
          title={<span id="how-title">Three screens. One dinner. Always in sync.</span>}
          lead="EmberTable links the guest’s phone, the floor staff console and the kitchen display over one real-time channel. A tap on any screen shows up on the others instantly — from the first QR scan to the emailed receipt."
        />

        {/* ---------- Three synchronized interfaces ---------- */}
        <div className="relative mt-16">
          <Reveal className="relative z-10 flex justify-center">
            <p className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full bg-char-850 px-5 py-2.5 shadow-[0_0_50px_-10px_var(--color-ember-500)] ring-1 ring-ember-500/40">
              <Radio className="size-4 text-ember-400" aria-hidden="true" />
              <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-cream-50 uppercase">
                Real-time sync · Socket.IO
              </span>
              <LiveDot />
            </p>
          </Reveal>

          {/* Desktop sync rail: one bus, three drops */}
          <div aria-hidden="true" className="relative hidden h-16 lg:block">
            <span className="absolute top-0 left-1/2 h-1/2 w-px -translate-x-1/2 bg-ember-500/70" />
            <span className="absolute top-1/2 right-[calc((100%_-_3rem)/6)] left-[calc((100%_-_3rem)/6)] h-px bg-linear-to-r from-ember-500/50 via-ember-400 to-ember-500/50" />
            <span className="absolute top-1/2 left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ember-400 ring-4 ring-ember-500/25" />
            {LINKS.map((label, i) => (
              <span
                key={label}
                className={`absolute top-1/2 inline-flex -translate-x-1/2 -translate-y-[calc(100%+8px)] items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider whitespace-nowrap text-ember-300/90 ${
                  i === 0 ? 'left-1/3' : 'left-2/3'
                }`}
              >
                <ArrowLeftRight className="size-3" />
                {label}
              </span>
            ))}
            <div className="absolute inset-x-0 top-1/2 bottom-0 grid grid-cols-3 gap-6">
              {ROLES.map((r) => (
                <span key={r.key} className="relative mx-auto h-full w-px bg-ember-500/70">
                  <span className="absolute -bottom-1 left-1/2 size-2 -translate-x-1/2 rounded-full bg-ember-400">
                    <span className="absolute inset-0 animate-ping rounded-full bg-ember-400/70 motion-reduce:hidden" />
                  </span>
                </span>
              ))}
            </div>
          </div>

          <ul className="mx-auto grid max-w-xl lg:max-w-none lg:grid-cols-3 lg:gap-6">
            {ROLES.map((role, i) => (
              <Reveal as="li" key={role.key} delay={i * 120} className="flex flex-col">
                <MobileLink label={i > 0 ? LINKS[i - 1] : null} />
                <RoleCard role={role} />
              </Reveal>
            ))}
          </ul>
        </div>

        {/* ---------- Numbered flow ---------- */}
        <div className="mt-24 grid gap-12 lg:mt-32 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <Reveal className="text-center lg:text-left">
                <p className="eyebrow">
                  <Route className="size-4" aria-hidden="true" />
                  The flow
                </p>
                <h3 className="mt-3 font-display text-3xl font-semibold tracking-tight text-cream-50 sm:text-4xl">
                  From scan to receipt
                </h3>
                <p className="mx-auto mt-3 max-w-md text-cream-200/70 lg:mx-0">
                  Follow one dinner at table {DEMO_TABLE}. Every step is live further down the page — jump in anywhere.
                </p>
              </Reveal>
              <Reveal delay={120} className="mt-8">
                <TableTent />
              </Reveal>
            </div>
          </div>

          <ol className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
            {STEPS.map((step, i) => {
              const Icon = step.icon
              return (
                <Reveal as="li" key={step.title} delay={(i % 2) * 100}>
                  <div className="card-dark relative flex h-full flex-col p-6 transition duration-300 hover:bg-char-800 hover:ring-ember-500/40 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ember-400">
                    <div className="flex items-center justify-between">
                      <span aria-hidden="true" className="mono text-3xl font-semibold text-ember-500">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="grid size-10 place-items-center rounded-xl bg-ember-500/12 text-ember-400 ring-1 ring-ember-500/25">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                    </div>
                    <h4 className="mt-5 text-lg font-semibold text-cream-50">{step.title}</h4>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-cream-200/65">{step.body}</p>
                    <ul aria-label="Screens involved" className="mt-5 flex flex-wrap gap-2">
                      {step.tags.map((t) => (
                        <li key={t} className="chip chip-ember">
                          {t}
                        </li>
                      ))}
                    </ul>
                    <a
                      href={step.href}
                      className="mt-5 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-ember-300 transition after:absolute after:inset-0 after:rounded-3xl hover:text-ember-200 focus-visible:outline-none"
                    >
                      {step.cta}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </a>
                  </div>
                </Reveal>
              )
            })}

            {/* Finale: the manager's view watches every step */}
            <Reveal as="li" delay={100} className="sm:col-span-2">
              <div className="card-dark relative flex flex-col gap-5 overflow-hidden p-6 ring-ember-500/40 transition duration-300 hover:bg-char-800 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ember-400 sm:flex-row sm:items-center">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-16 -left-10 size-56 rounded-full bg-ember-500/20 blur-3xl"
                />
                <span className="relative grid size-12 shrink-0 place-items-center rounded-2xl bg-ember-500 text-char-950">
                  <LayoutDashboard className="size-6" aria-hidden="true" />
                </span>
                <div className="relative min-w-0 flex-1">
                  <p className="flex items-center gap-3 font-mono text-[11px] font-semibold tracking-[0.2em] text-ember-300 uppercase">
                    Meanwhile
                    <LiveDot />
                  </p>
                  <h4 className="mt-1.5 text-lg font-semibold text-cream-50">
                    The manager’s unified ops view watches it all
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-cream-200/65">
                    Live table occupancy, total order count and daily revenue — fed by the same real-time stream as the three screens.
                  </p>
                </div>
                <a
                  href="#ops"
                  className="btn-ghost shrink-0 self-start after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none sm:self-center"
                >
                  See the ops view
                  <ArrowRight className="size-4" aria-hidden="true" />
                </a>
              </div>
            </Reveal>
          </ol>
        </div>
      </div>
    </section>
  )
}
