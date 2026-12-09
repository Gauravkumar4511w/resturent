// v3 shared UI primitives ("clay 3D", light). Every section imports from here so
// the page reads as one system. Don't restyle these per section — extend via props.
//
// Building blocks:
//   Reveal        fade/rise (or 3D tilt-up) when scrolled into view
//   Tilt          CSS 3D wrapper that leans with the pointer; children can sit at depth with <Depth z={40}>
//   Phone3D       the guest web app on a phone with real thickness; tilts, and faces you when you use it
//   WindowFrame3D a light desktop/tablet window (staff screens, inbox) in 3D
//   GuestAppBar   header row used inside every phone screen
//   FeatureBlock  standard layout of one diner feature: header → 3D stage with the demo → capability cards
//   Stage         big pastel panel with a perspective floor grid that tilts up into place on scroll
//   FloatCard     glass notification card that floats at depth
//   IconTile, LiveDot, TryHint, Avatar, FeatureNum

import { useEffect, useRef, useState } from 'react'
import { featureById } from '../../data/features.js'
import { RESTAURANT } from '../../data/menu.js'
import { TABLE } from '../../data/table.js'
import { prefersReducedMotion } from '../../lib/motion.js'
import { TINT3, TINTS } from './tints.js'

/* ------------------------------------------------------------------ motion */

function useShown(ref) {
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
  }, [ref])
  return shown
}

const HIDDEN = {
  rise: 'translate-y-6 opacity-0',
  tilt: 'opacity-0 [transform:perspective(1200px)_rotateX(16deg)_translateY(40px)]',
  left: 'opacity-0 [transform:perspective(1200px)_rotateY(14deg)_translateX(-30px)]',
  right: 'opacity-0 [transform:perspective(1200px)_rotateY(-14deg)_translateX(30px)]',
}

/** Fades in when scrolled into view. variant: 'rise' | 'tilt' | 'left' | 'right'. Reduced motion: shown at once. */
export function Reveal({ as: Tag = 'div', delay = 0, variant = 'rise', className = '', children, ...rest }) {
  const ref = useRef(null)
  const shown = useShown(ref)
  return (
    <Tag
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition duration-[900ms] ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:[transform:none] motion-reduce:transition-none ${
        shown ? 'translate-y-0 opacity-100' : HIDDEN[variant]
      } ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  )
}

/**
 * CSS 3D tilt. Rests at (restX, restY) degrees, leans up to `max` degrees toward a
 * mouse pointer, and — when `straighten` — turns to face the visitor while the pointer
 * or keyboard focus is inside (so demos are easy to read and click).
 * Touch devices and reduced motion: flat (no rest angle, no tilt).
 * Children can float at depth with <Depth z={30}> (keep every wrapper in between preserve-3d).
 */
export function Tilt({
  as: Tag = 'div',
  max = 8,
  restX = 0,
  restY = 0,
  straighten = true,
  perspective = 1400,
  className = '',
  style,
  children,
  ...rest
}) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const set = (x, y) => {
      el.style.setProperty('--tilt-x', `${x}deg`)
      el.style.setProperty('--tilt-y', `${y}deg`)
    }
    const fine = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches
    if (prefersReducedMotion() || !fine) {
      set(0, 0)
      return
    }
    set(restX, restY)
    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width - 0.5
      const py = (e.clientY - r.top) / r.height - 0.5
      const bx = straighten ? 0 : restX
      const by = straighten ? 0 : restY
      set(bx - py * max, by + px * max)
    }
    const onLeave = () => {
      if (!el.contains(document.activeElement)) set(restX, restY)
    }
    const onFocusIn = () => straighten && set(0, 0)
    const onFocusOut = (e) => {
      if (!el.contains(e.relatedTarget) && !el.matches(':hover')) set(restX, restY)
    }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    el.addEventListener('focusin', onFocusIn)
    el.addEventListener('focusout', onFocusOut)
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      el.removeEventListener('focusin', onFocusIn)
      el.removeEventListener('focusout', onFocusOut)
    }
  }, [max, restX, restY, straighten])
  return (
    <Tag
      ref={ref}
      className={className}
      style={{
        transform: `perspective(${perspective}px) rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg))`,
        transformStyle: 'preserve-3d',
        transition: 'transform 0.45s cubic-bezier(.2,.8,.2,1)',
        ...style,
      }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

/** Places children at a depth inside a <Tilt> (parallax layer). */
export function Depth({ z = 30, as: Tag = 'div', className = '', style, children, ...rest }) {
  return (
    <Tag className={className} style={{ transform: `translateZ(${z}px)`, transformStyle: 'preserve-3d', ...style }} {...rest}>
      {children}
    </Tag>
  )
}

/* ------------------------------------------------------------------ devices */

const PHONE_LAYERS = [2, 4, 6, 8, 10, 12, 14]

/**
 * The guest web app on a phone with real 3D thickness. Shows the browser URL bar so it
 * reads as a website (no app install), pre-linked to the table: …/menu?table=T5.
 *   restY/restX – resting angle in degrees (e.g. restY={-14} turns it to the left)
 *   screenClassName – screen height (default h-[600px])
 *   tilt={false} – flat phone (e.g. inside another <Tilt>)
 */
export function Phone3D({
  table = TABLE.id,
  path = '/menu',
  label = 'Guest web app on a phone',
  className = '',
  screenClassName = 'h-[600px]',
  restX = 4,
  restY = -12,
  tilt = true,
  children,
}) {
  const body = (
    <div role="group" aria-label={label} className="relative" style={{ transformStyle: 'preserve-3d' }}>
      {PHONE_LAYERS.map((z, i) => (
        <span
          key={z}
          aria-hidden="true"
          className={`absolute inset-0 rounded-[2.75rem] ${i === PHONE_LAYERS.length - 1 ? 'bg-ink-900' : 'bg-ink-800'}`}
          style={{ transform: `translateZ(-${z}px)` }}
        />
      ))}
      <div className="relative rounded-[2.75rem] bg-linear-to-b from-ink-700 via-ink-800 to-ink-900 p-[9px] ring-1 ring-black/40 [box-shadow:inset_0_1px_0_rgb(255_255_255/0.18),0_60px_90px_-40px_rgb(29_25_21/0.5)]">
        <div className={`relative flex flex-col overflow-hidden rounded-[2.2rem] bg-white text-ink-800 ${screenClassName}`}>
          <div className="relative flex items-center justify-between px-6 pt-3 pb-1 text-[11px] font-bold text-ink-900">
            <span className="gmono">9:41</span>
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
            <span className="gmono flex min-w-0">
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
    </div>
  )
  return (
    <div className={`relative mx-auto w-full max-w-[330px] ${className}`}>
      <div aria-hidden="true" className="absolute inset-x-8 -bottom-7 h-12 rounded-[100%] bg-ink-900/25 blur-2xl" />
      {tilt ? (
        <Tilt restX={restX} restY={restY} max={6}>
          {body}
        </Tilt>
      ) : (
        body
      )}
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
        <span className="gmono shrink-0 rounded-full bg-tomato-50 px-2.5 py-1 text-[11px] font-bold text-tomato-700 ring-1 ring-tomato-100">
          {TABLE.id}
        </span>
      )}
    </div>
  )
}

/** Light desktop/tablet window (staff tablet, inbox…) that tilts in 3D. */
export function WindowFrame3D({ title, badge, className = '', bodyClassName = '', restX = 6, restY = 0, tilt = true, children }) {
  const win = (
    <div
      role="group"
      aria-label={title}
      className="overflow-hidden rounded-2xl bg-white ring-1 ring-line [box-shadow:0_2px_6px_rgb(29_25_21/0.05),0_50px_90px_-40px_rgb(29_25_21/0.4)]"
    >
      <div className="flex items-center gap-3 border-b border-line bg-canvas px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-tomato-300" />
          <span className="size-2.5 rounded-full bg-saffron-300" />
          <span className="size-2.5 rounded-full bg-basil-300" />
        </span>
        <span className="truncate text-xs font-bold text-ink-700">{title}</span>
        <span className="ml-auto shrink-0">{badge}</span>
      </div>
      <div className={bodyClassName}>{children}</div>
    </div>
  )
  return (
    <div className={`relative ${className}`}>
      {tilt ? (
        <Tilt restX={restX} restY={restY} max={4}>
          {win}
        </Tilt>
      ) : (
        win
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ small parts */

/** Raised clay icon tile in a tint. size: 'sm' | 'md' | 'lg'. */
export function IconTile({ icon: Icon, tint = 'tomato', size = 'md', className = '' }) {
  const s =
    size === 'lg' ? 'size-12 rounded-2xl [&>svg]:size-6' : size === 'sm' ? 'size-8 rounded-[10px] [&>svg]:size-4' : 'size-10 rounded-xl [&>svg]:size-5'
  return (
    <span className={`grid shrink-0 place-items-center ${s} ${TINT3[tint].tile} ${className}`}>
      <Icon aria-hidden="true" />
    </span>
  )
}

/** Small pulsing "Live" indicator. */
export function LiveDot({ label = 'Live', className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 font-gmono text-[10px] font-bold tracking-widest text-basil-700 uppercase ${className}`}>
      <span className="relative flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-basil-500 opacity-60 motion-reduce:hidden" />
        <span className="relative inline-flex size-2 rounded-full bg-basil-500" />
      </span>
      {label}
    </span>
  )
}

/** "Try it" hint pill for interactive demos. */
export function TryHint({ children, className = '' }) {
  return (
    <p className={`inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 font-gmono text-[11px] font-semibold tracking-wide text-ink-700 uppercase shadow-clay ring-1 ring-line backdrop-blur ${className}`}>
      <span className="relative flex size-2" aria-hidden="true">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-tomato-400 opacity-70 motion-reduce:hidden" />
        <span className="relative inline-flex size-2 rounded-full bg-tomato-500" />
      </span>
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

const NUM_TEXT = {
  tomato: 'text-tomato-500',
  saffron: 'text-saffron-400',
  basil: 'text-basil-500',
  ocean: 'text-ocean-500',
  plum: 'text-plum-500',
}

/** Big extruded serif feature number ("01"). Decorative — pair with real text. */
export function FeatureNum({ n, tint = 'tomato', className = '' }) {
  return (
    <span aria-hidden="true" style={TINT3[tint].depth} className={`text-3d font-serif text-[4.5rem] leading-[0.8] italic sm:text-[5.5rem] ${NUM_TEXT[tint]} ${className}`}>
      {n}
    </span>
  )
}

/** Glass notification card that can float at depth inside a <Tilt>. */
export function FloatCard({ icon, tint = 'tomato', title, sub, z = 0, bob = true, delay = '0s', className = '' }) {
  return (
    <div className={className} style={{ transform: `translateZ(${z}px)` }}>
      <div
        style={{ animationDelay: delay }}
        className={`glass flex items-center gap-2.5 rounded-2xl p-2.5 pr-3.5 ${bob ? 'animate-bob motion-reduce:animate-none' : ''}`}
      >
        {icon && <IconTile icon={icon} tint={tint} size="sm" />}
        <div className="min-w-0">
          <p className="text-[13px] leading-tight font-extrabold text-ink-900">{title}</p>
          {sub && <p className="mt-0.5 text-[11px] leading-snug font-semibold text-ink-500">{sub}</p>}
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ feature layout */

/**
 * Big pastel stage that hosts a demo. Tilts up into place as it scrolls in (CSS
 * scroll-driven animation; static where unsupported / reduced motion).
 * motion: 'tilt' | 'rise' | 'none'
 */
export function Stage({ tint = 'tomato', floor = true, motion = 'tilt', className = '', innerClassName = '', children }) {
  const m = motion === 'tilt' ? 'sd-tilt' : motion === 'rise' ? 'sd-rise' : ''
  return (
    <div className={`stage ${TINT3[tint].stage} ${m} ${className}`} style={{ '--grid': TINT3[tint].grid }}>
      {floor && <div aria-hidden="true" className="stage-floor" />}
      <div aria-hidden="true" className="pointer-events-none absolute -top-32 left-1/2 -z-10 h-72 w-[75%] -translate-x-1/2 rounded-full bg-white/70 blur-3xl" />
      <div className={`relative ${innerClassName}`}>{children}</div>
    </div>
  )
}

/** One capability card (icon + title + text). */
export function PointCard({ icon: Icon, title, text, tint = 'tomato' }) {
  return (
    <li className="clay flex gap-4 p-5">
      {Icon && <IconTile icon={Icon} tint={tint} />}
      <div className="min-w-0">
        <p className="font-bold tracking-tight text-ink-900">{title}</p>
        {text && <p className="mt-1 text-sm leading-relaxed text-ink-500">{text}</p>}
      </div>
    </li>
  )
}

const POINT_COLS = { 1: 'lg:grid-cols-1', 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' }

/** Number + kicker + title for a feature (used by FeatureBlock; usable alone). */
export function FeatureHeading({ featureId, title, titleId, className = '' }) {
  const f = featureById[featureId]
  return (
    <div className={className}>
      <div className="flex items-end gap-4">
        <FeatureNum n={f.n} tint={f.tint} />
        <p className={`kicker mb-1 ${TINT3[f.tint].text}`}>
          <f.icon className="size-3.5" aria-hidden="true" />
          {f.title}
          <span className="sr-only">, feature {Number(f.n)} of 10</span>
        </p>
      </div>
      <h2 id={titleId} className="t-display mt-6">
        {title}
      </h2>
    </div>
  )
}

/**
 * Standard layout of one diner feature.
 *
 *   <FeatureBlock featureId="wifi" title={<>WiFi, <em className="accent">one tap away.</em></>}
 *     lead="…" points={[{ icon, title, text }]} hint="Tap copy" layout="stacked">
 *     <Demo />
 *   </FeatureBlock>
 *
 * - featureId  id from src/data/features.js (also the <section id>; tint comes from the feature)
 * - layout     'stacked' (heading row on top, wide stage, cards below — default)
 *              'split'   (heading + lead + cards beside the stage; `reverse` puts the stage left)
 * - hint       short "try it" text shown on the stage
 * - stageClassName / stageInner  extra classes for the stage / its content box
 */
export function FeatureBlock({
  featureId,
  title,
  lead,
  points = [],
  hint,
  layout = 'stacked',
  reverse = false,
  tint,
  stageClassName = '',
  stageInner = 'px-4 py-10 sm:px-8 sm:py-14 lg:px-12',
  className = '',
  children,
}) {
  const f = featureById[featureId]
  const t = tint ?? f.tint
  const titleId = `${featureId}-title`
  const hintEl = hint ? <TryHint className="mb-8">{hint}</TryHint> : null

  if (layout === 'split') {
    return (
      <section id={featureId} aria-labelledby={titleId} className={`relative py-16 sm:py-24 ${className}`}>
        <div className="wrap grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal variant={reverse ? 'right' : 'left'} className={`lg:col-span-5 ${reverse ? 'lg:order-2' : ''}`}>
            <FeatureHeading featureId={featureId} title={title} titleId={titleId} />
            {lead && <p className="t-lead mt-6">{lead}</p>}
            {points.length > 0 && (
              <ul className="mt-8 grid gap-3">
                {points.map((p) => (
                  <PointCard key={p.title} tint={t} {...p} />
                ))}
              </ul>
            )}
          </Reveal>
          <div className={`min-w-0 lg:col-span-7 ${reverse ? 'lg:order-1' : ''}`}>
            <Stage tint={t} className={stageClassName} innerClassName={stageInner}>
              {hint && <div className="flex justify-center">{hintEl}</div>}
              {children}
            </Stage>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section id={featureId} aria-labelledby={titleId} className={`relative py-16 sm:py-24 ${className}`}>
      <div className="wrap">
        <Reveal className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-14">
          <FeatureHeading featureId={featureId} title={title} titleId={titleId} className="lg:col-span-7" />
          {lead && <p className="t-lead lg:col-span-5 lg:pb-2">{lead}</p>}
        </Reveal>
        <Stage tint={t} className={`mt-10 sm:mt-14 ${stageClassName}`} innerClassName={stageInner}>
          {hint && <div className="flex justify-center">{hintEl}</div>}
          {children}
        </Stage>
        {points.length > 0 && (
          <ul className={`mt-6 grid gap-4 sm:grid-cols-2 ${POINT_COLS[Math.min(points.length, 4)]}`}>
            {points.map((p) => (
              <PointCard key={p.title} tint={t} {...p} />
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
