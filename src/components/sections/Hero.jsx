import { ArrowRight } from 'lucide-react'
import { Avatar, GuestAppBar, IconTile, LiveDot, PhoneFrame } from '../ui.jsx'
import { LOYALTY } from '../../data/menu.js'
import { GUESTS, ORDER_ID, TABLE } from '../../data/table.js'
import { FLOATERS, HERO_FACTS, HERO_ORDER, QUICK_ACTIONS } from './frame/hero.js'
import { mmss, useCountdown } from './frame/useCountdown.js'

const FACT_TINTS = ['tomato', 'ocean', 'basil']

export default function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden pt-28 pb-16 sm:pt-32 md:pb-24">
      <HeroBackdrop />

      <div className="container-x grid items-center gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-8">
        {/* Copy */}
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/85 py-1.5 pr-4 pl-1.5 text-xs font-bold text-ink-700 shadow-soft ring-1 ring-line backdrop-blur">
            <span className="rounded-full bg-tomato-600 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-white uppercase">
              For diners
            </span>
            Scan, order, play, pay
          </p>

          <h1 id="hero-title" className="h-hero mt-6">
            Order, play and pay — right from{' '}
            <span className="relative inline-block whitespace-nowrap">
              the table
              <svg
                viewBox="0 0 220 14"
                preserveAspectRatio="none"
                className="absolute -bottom-[0.14em] left-0 h-[0.2em] w-full text-tomato-400"
                aria-hidden="true"
              >
                <path
                  d="M3 9.5C42 3.5 86 2.5 120 6.5s70 5.5 97-2"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            .
          </h1>

          <p className="lead mt-7 text-ink-700">
            Scan the QR code on your table and the menu opens in your phone&apos;s browser. There&apos;s no app to
            download. Order, follow your food, call the waiter and split the bill, all from the same page.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a href="#demo" className="btn-primary px-7 py-3.5 text-base">
              Book a demo
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <a href="#features" className="btn-secondary px-7 py-3.5 text-base">
              See what diners get
            </a>
          </div>

          <ul aria-label="Quick facts" className="mt-10 flex flex-wrap gap-x-7 gap-y-3">
            {HERO_FACTS.map((f, i) => (
              <li key={f.label} className="flex items-center gap-2.5 text-sm font-bold text-ink-800">
                <IconTile icon={f.icon} tint={FACT_TINTS[i]} size="sm" />
                {f.label}
              </li>
            ))}
          </ul>
        </div>

        {/* Phone + floating cards */}
        <div className="relative mx-auto w-full max-w-[600px] py-2">
          <div
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 -z-10 aspect-square w-[92%] max-w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-linear-to-br from-tomato-100 via-saffron-50 to-ocean-100"
          />
          <div
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 -z-10 aspect-square w-[108%] max-w-[590px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-tomato-200"
          />

          <HeroPhone />

          {FLOATERS.map((f) => (
            <div key={f.id} aria-hidden="true" className={`absolute z-10 hidden w-[168px] sm:block lg:hidden xl:block ${f.pos}`}>
              <div
                style={{ animationDelay: f.delay }}
                className="flex animate-float items-center gap-2.5 rounded-2xl bg-white/95 p-2.5 pr-3 shadow-lift ring-1 ring-line backdrop-blur motion-reduce:animate-none"
              >
                <IconTile icon={f.icon} tint={f.tint} size="sm" />
                <div className="min-w-0">
                  <p className="text-[13px] leading-tight font-extrabold text-ink-900">{f.title}</p>
                  <p className="mt-0.5 text-[11px] leading-snug font-semibold break-words text-ink-500">{f.sub}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/** The guest web app home screen: live order card + quick actions. */
function HeroPhone() {
  const left = useCountdown(HERO_ORDER.startSeconds)
  const ready = left === 0
  const progress = ready ? 100 : Math.round(((HERO_ORDER.totalSeconds - left) / HERO_ORDER.totalSeconds) * 100)

  return (
    <PhoneFrame path="" label={`EmberTable guest web app, home screen for ${TABLE.label}`} screenClassName="h-[620px]">
      <div className="flex h-full flex-col">
        <GuestAppBar />
        <div className="flex min-h-0 flex-1 flex-col gap-3.5 p-4">
          <div>
            <p className="text-[11px] font-bold text-ink-500">
              Good evening, {TABLE.label} <span aria-hidden="true">👋</span>
            </p>
            <p className="font-display text-[19px] leading-tight font-bold text-ink-900">
              {ready ? 'Your food is ready' : 'Your food is on the way'}
            </p>
          </div>

          {/* Live order card */}
          <a
            href="#tracking"
            aria-label={`Order ${ORDER_ID}, ${HERO_ORDER.dish} and ${HERO_ORDER.more} more: ${ready ? 'ready' : 'cooking'}. See live order tracking.`}
            className="block rounded-2xl bg-ocean-50 p-3.5 ring-1 ring-ocean-100 transition hover:ring-ocean-300"
          >
            <span className="flex items-center justify-between">
              <span className="mono text-[10px] font-bold tracking-wider text-ocean-700">ORDER {ORDER_ID}</span>
              <LiveDot />
            </span>
            <span className="mt-2.5 flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-xl ring-1 ring-ocean-100" aria-hidden="true">
                {HERO_ORDER.emoji}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-extrabold text-ink-900">
                  {HERO_ORDER.dish} <span className="font-semibold text-ink-500">+{HERO_ORDER.more} more</span>
                </span>
                <span className="block text-[11px] font-bold text-ocean-700">{ready ? 'Ready' : 'Cooking'}</span>
              </span>
              <span className="shrink-0 text-right">
                <span className="mono block text-lg leading-none font-bold text-ink-900">{mmss(left)}</span>
                <span className="mt-1 block text-[10px] font-semibold text-ink-500">left</span>
              </span>
            </span>
            <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-white" aria-hidden="true">
              <span
                className="block h-full rounded-full bg-ocean-500 transition-[width] duration-1000 ease-linear"
                style={{ width: `${progress}%` }}
              />
            </span>
            <span className="mt-1.5 grid grid-cols-3 text-[10px] font-bold">
              <span className="text-basil-700">✓ Ordered</span>
              <span className="text-center text-ocean-700">Cooking</span>
              <span className={`text-right ${ready ? 'text-basil-700' : 'text-ink-500'}`}>Ready</span>
            </span>
          </a>

          {/* Quick actions */}
          <div>
            <p className="text-[10px] font-extrabold tracking-[0.14em] text-ink-500 uppercase">Quick actions</p>
            <ul className="mt-2 grid grid-cols-3 gap-2">
              {QUICK_ACTIONS.map((a) => (
                <li key={a.label}>
                  <a
                    href={a.href}
                    className="flex h-full flex-col items-center gap-1.5 rounded-2xl bg-white px-1 py-3 text-center ring-1 ring-line transition hover:bg-paper hover:ring-line-strong"
                  >
                    <IconTile icon={a.icon} tint={a.tint} size="sm" />
                    <span className="text-[11px] leading-tight font-bold text-ink-800">{a.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Who's at the table */}
          <div className="mt-auto flex items-center gap-3 rounded-2xl bg-paper-2/70 p-3 ring-1 ring-line">
            <span className="flex -space-x-2">
              {GUESTS.map((g) => (
                <Avatar key={g.id} initials={g.initials} tint={g.tint} size="sm" className="ring-2 ring-white" />
              ))}
            </span>
            <p className="min-w-0 flex-1 text-[11px] leading-snug font-semibold text-ink-500">
              <span className="block font-extrabold text-ink-900">
                {GUESTS.length} at {TABLE.label}
              </span>
              One shared order
            </p>
            <span className="mono shrink-0 rounded-full bg-saffron-100 px-2.5 py-1 text-[11px] font-bold text-saffron-700">
              {LOYALTY.balance} pts
            </span>
          </div>
        </div>
      </div>
    </PhoneFrame>
  )
}

/** Soft tinted blobs + a fading dot grid. Decorative only. */
function HeroBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div className="dot-grid absolute inset-0 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_0%,black_35%,transparent_100%)]" />
      <div className="absolute -top-48 -right-40 size-[620px] rounded-full bg-tomato-100/70 blur-3xl" />
      <div className="absolute top-1/3 -left-48 size-[480px] rounded-full bg-saffron-100/80 blur-3xl" />
      <div className="absolute -bottom-40 left-1/2 size-[440px] rounded-full bg-ocean-100/60 blur-3xl" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent to-paper" />
    </div>
  )
}
