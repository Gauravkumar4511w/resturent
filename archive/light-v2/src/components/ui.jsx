// Shared UI primitives for the light theme. Every section imports from here so
// the page reads as one system. Don't restyle these per section — extend via props/className.

import { useEffect, useRef, useState } from 'react'
import { featureById } from '../data/features.js'
import { RESTAURANT } from '../data/menu.js'
import { TABLE } from '../data/table.js'
import { TINTS } from '../lib/tints.js'

/** Fades + lifts children in when scrolled into view (reduced motion: shown immediately). */
export function Reveal({ as: Tag = 'div', delay = 0, className = '', children, ...rest }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(() => typeof IntersectionObserver === 'undefined')
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true)
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <Tag
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition duration-700 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
        shown ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
      } ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  )
}

/** Generic heading block: eyebrow → display title → lead. Use for non-feature sections. */
export function SectionHeader({ eyebrow, icon: Icon, title, lead, align = 'left', id, className = '' }) {
  const center = align === 'center'
  return (
    <Reveal className={`${center ? 'mx-auto text-center' : ''} max-w-3xl ${className}`}>
      {eyebrow && (
        <p className="eyebrow">
          {Icon && <Icon className="size-4" aria-hidden="true" />}
          {eyebrow}
        </p>
      )}
      <h2 id={id} className="h-display mt-4">
        {title}
      </h2>
      {lead && <p className={`lead mt-5 ${center ? 'mx-auto' : ''}`}>{lead}</p>}
    </Reveal>
  )
}

/** Rounded icon tile in a tint. */
export function IconTile({ icon: Icon, tint = 'tomato', size = 'md', className = '' }) {
  const s = size === 'lg' ? 'size-12 rounded-2xl [&>svg]:size-6' : size === 'sm' ? 'size-8 rounded-lg [&>svg]:size-4' : 'size-10 rounded-xl [&>svg]:size-5'
  return (
    <span className={`grid shrink-0 place-items-center ${s} ${TINTS[tint].icon} ${className}`}>
      <Icon aria-hidden="true" />
    </span>
  )
}

/** "01 / 10" + feature eyebrow, used at the top of each feature section. */
export function FeatureBadge({ featureId, className = '' }) {
  const f = featureById[featureId]
  const t = TINTS[f.tint]
  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      <span className={`mono inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${t.soft} ${t.text} ${t.ring}`}>
        {f.n}
        <span className="mx-1 opacity-50">/</span>10
      </span>
      <span className={`eyebrow ${t.text}`}>
        <f.icon className="size-4" aria-hidden="true" />
        {f.title}
      </span>
    </div>
  )
}

const STACKED_COLS = { 1: 'lg:grid-cols-1', 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' }

/**
 * Standard layout for each of the ten diner-feature sections.
 *
 *   <FeatureSection featureId="wifi" title="…" lead="…" points={[…]} visual={<Demo/>} band="white" reverse />
 *
 * - featureId: id from src/data/features.js (also becomes the <section id>)
 * - points:    [{ icon, title, text }] — 2–4 capability bullets beside the demo
 * - visual:    the interactive demo (phone, card, etc.)
 * - layout:    'split' (copy beside demo, default) or 'stacked' (copy on top, wide demo below)
 * - band:      'white' | 'paper' background band
 * - reverse:   put the demo on the left at lg+ (split layout only)
 * - children:  extra content under the bullets (e.g. a TryHint)
 */
export function FeatureSection({
  featureId,
  title,
  lead,
  points = [],
  visual,
  layout = 'split',
  band = 'white',
  reverse = false,
  children,
  className = '',
}) {
  const f = featureById[featureId]
  const titleId = `${featureId}-title`
  const stacked = layout === 'stacked'
  const pointList = points.length > 0 && (
    <ul
      className={`grid gap-5 ${
        stacked ? `mx-auto mt-10 max-w-6xl text-left sm:grid-cols-2 lg:gap-8 ${STACKED_COLS[Math.min(points.length, 4)]}` : 'mt-8'
      }`}
    >
      {points.map((p) => (
        <Point key={p.title} tint={f.tint} {...p} />
      ))}
    </ul>
  )
  const copy = stacked ? (
    <Reveal>
      <div className="mx-auto max-w-3xl text-center">
        <FeatureBadge featureId={featureId} className="justify-center" />
        <h2 id={titleId} className="h-display mt-5">
          {title}
        </h2>
        {lead && <p className="lead mx-auto mt-5">{lead}</p>}
      </div>
      {pointList}
      {children && <div className="mt-8 flex justify-center text-center">{children}</div>}
    </Reveal>
  ) : (
    <Reveal>
      <FeatureBadge featureId={featureId} />
      <h2 id={titleId} className="h-display mt-5">
        {title}
      </h2>
      {lead && <p className="lead mt-5">{lead}</p>}
      {pointList}
      {children}
    </Reveal>
  )
  return (
    <section
      id={featureId}
      aria-labelledby={titleId}
      className={`section ${band === 'paper' ? 'bg-paper' : 'bg-white'} ${className}`}
    >
      {stacked ? (
        <div className="container-x">
          {copy}
          <Reveal delay={120} className="mt-14">
            {visual}
          </Reveal>
        </div>
      ) : (
        <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className={reverse ? 'lg:order-2' : ''}>{copy}</div>
          <Reveal delay={120} className={`min-w-0 ${reverse ? 'lg:order-1' : ''}`}>
            {visual}
          </Reveal>
        </div>
      )}
    </section>
  )
}

/** One capability bullet (icon + title + text). */
export function Point({ icon: Icon, title, text, tint = 'tomato' }) {
  return (
    <li className="flex gap-4">
      {Icon && <IconTile icon={Icon} tint={tint} className="mt-0.5" />}
      <div>
        <p className="font-bold text-ink-900">{title}</p>
        {text && <p className="mt-1 text-sm leading-relaxed text-ink-500">{text}</p>}
      </div>
    </li>
  )
}

/**
 * Phone mock-up of the guest web app (light). Shows the browser URL bar so it reads
 * as a website (no app install), pre-linked to the table: …/menu?table=T5.
 * screenClassName sets the screen height (default h-[600px]).
 */
export function PhoneFrame({
  table = TABLE.id,
  path = '/menu',
  label = 'Guest web app on a phone',
  className = '',
  screenClassName = 'h-[600px]',
  children,
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`relative mx-auto w-full max-w-[330px] rounded-[2.75rem] bg-ink-900 p-[9px] shadow-phone ${className}`}
    >
      <div className={`relative flex flex-col overflow-hidden rounded-[2.2rem] bg-white text-ink-800 ${screenClassName}`}>
        <div className="relative flex items-center justify-between px-6 pt-3 pb-1 text-[11px] font-bold text-ink-900">
          <span className="mono">9:41</span>
          <span className="absolute top-2 left-1/2 h-[22px] w-24 -translate-x-1/2 rounded-full bg-ink-900" aria-hidden="true" />
          <span className="flex items-center gap-1" aria-hidden="true">
            <span className="h-2 w-3 rounded-[2px] bg-ink-900/70" />
            <span className="h-2 w-4 rounded-[2px] bg-ink-900" />
          </span>
        </div>
        <div className="mx-3 mt-1.5 flex items-center gap-2 rounded-full bg-paper-2 px-3 py-1.5 text-[11px] text-ink-500">
          <svg viewBox="0 0 16 16" className="size-3 shrink-0" aria-hidden="true">
            <path fill="currentColor" d="M8 1a4 4 0 0 0-4 4v2H3v8h10V7h-1V5a4 4 0 0 0-4-4Zm-2 6V5a2 2 0 1 1 4 0v2H6Z" />
          </svg>
          <span className="mono flex min-w-0">
            <span className="truncate">
              {RESTAURANT.domain}/{RESTAURANT.slug}
              {path}
            </span>
            <span className="shrink-0 font-bold text-tomato-700">?table={table}</span>
          </span>
        </div>
        <div className="relative min-h-0 flex-1 overflow-hidden">{children}</div>
      </div>
    </div>
  )
}

/** App header used at the top of every phone screen, so all phones look like one app. */
export function GuestAppBar({ title = RESTAURANT.name, subtitle, right, className = '' }) {
  return (
    <div className={`flex items-center gap-3 border-b border-line px-4 py-3 ${className}`}>
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tomato-600 text-base text-white" aria-hidden="true">
        🍛
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-extrabold text-ink-900">{title}</p>
        <p className="truncate text-[11px] font-semibold text-ink-500">{subtitle ?? `${TABLE.label} · Dine-in`}</p>
      </div>
      {right ?? (
        <span className="mono shrink-0 rounded-full bg-tomato-50 px-2.5 py-1 text-[11px] font-bold text-tomato-700 ring-1 ring-tomato-100">
          {TABLE.id}
        </span>
      )}
    </div>
  )
}

/** Light desktop/tablet window, e.g. the staff tablet or an email inbox. */
export function WindowFrame({ title, badge, className = '', bodyClassName = '', children }) {
  return (
    <div role="group" aria-label={title} className={`overflow-hidden rounded-2xl bg-white shadow-lift ring-1 ring-line ${className}`}>
      <div className="flex items-center gap-3 border-b border-line bg-paper px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-ink-300" />
          <span className="size-2.5 rounded-full bg-ink-300" />
          <span className="size-2.5 rounded-full bg-ink-300" />
        </span>
        <span className="truncate text-xs font-bold text-ink-700">{title}</span>
        <span className="ml-auto shrink-0">{badge}</span>
      </div>
      <div className={bodyClassName}>{children}</div>
    </div>
  )
}

/** Small pulsing "Live" indicator. */
export function LiveDot({ label = 'Live', className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-widest text-basil-700 uppercase ${className}`}>
      <span className="relative flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-basil-500 opacity-60 motion-reduce:hidden" />
        <span className="relative inline-flex size-2 rounded-full bg-basil-500" />
      </span>
      {label}
    </span>
  )
}

/** Hint under interactive demos telling visitors they can click. */
export function TryHint({ children, className = '' }) {
  return (
    <p className={`flex items-center gap-2 font-mono text-[11px] font-semibold tracking-wider text-ink-500 uppercase ${className}`}>
      <span className="inline-block size-1.5 rounded-full bg-tomato-500" aria-hidden="true" />
      {children}
    </p>
  )
}

/** Round avatar with initials in a tint. */
export function Avatar({ initials, tint = 'tomato', size = 'md', className = '' }) {
  const s = size === 'sm' ? 'size-7 text-[10px]' : size === 'lg' ? 'size-11 text-sm' : 'size-9 text-xs'
  return (
    <span className={`grid shrink-0 place-items-center rounded-full font-extrabold ${s} ${TINTS[tint].solid} ${className}`} aria-hidden="true">
      {initials}
    </span>
  )
}
