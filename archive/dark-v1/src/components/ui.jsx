// Shared UI primitives. Every section imports from here so the page
// looks like one system. Do not restyle these per-section — extend via className.

import { useEffect, useRef, useState } from 'react'

/** Standard section heading block: eyebrow → display title → lead paragraph. */
export function SectionHeader({ eyebrow, icon: Icon, title, lead, align = 'left', className = '' }) {
  const center = align === 'center'
  return (
    <Reveal className={`${center ? 'mx-auto text-center' : ''} max-w-3xl ${className}`}>
      {eyebrow && (
        <p className="eyebrow">
          {Icon && <Icon className="size-4" aria-hidden="true" />}
          {eyebrow}
        </p>
      )}
      <h2 className="h-display mt-4">{title}</h2>
      {lead && <p className={`lead mt-5 ${center ? 'mx-auto' : ''}`}>{lead}</p>}
    </Reveal>
  )
}

/** Fades + lifts children in when scrolled into view (respects reduced motion via CSS). */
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
      { rootMargin: '0px 0px -10% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <Tag
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition duration-700 ease-out motion-reduce:transition-none ${
        shown ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
      } ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  )
}

/**
 * Phone mock-up for the Guest Mobile Web App.
 * Shows a browser URL bar (no app install) pre-linked to the table, e.g. ?table=T5.
 */
export function PhoneFrame({ table = 'T5', path = '/menu', className = '', children, label = 'Guest mobile web app' }) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`relative mx-auto w-full max-w-[340px] rounded-[2.6rem] bg-char-700 p-2.5 shadow-[0_40px_100px_-30px_rgb(0_0_0/0.9)] ring-1 ring-white/10 ${className}`}
    >
      <div className="relative flex h-full flex-col overflow-hidden rounded-[2.1rem] bg-cream-50 text-char-900">
        {/* status bar */}
        <div className="flex items-center justify-between px-6 pt-3 pb-1 text-[11px] font-semibold text-char-900">
          <span className="mono">9:41</span>
          <span className="absolute left-1/2 top-2 h-5 w-24 -translate-x-1/2 rounded-full bg-char-900" aria-hidden="true" />
          <span className="flex items-center gap-1" aria-hidden="true">
            <span className="h-2 w-3 rounded-[2px] bg-char-900/80" />
            <span className="h-2 w-4 rounded-[2px] bg-char-900" />
          </span>
        </div>
        {/* browser URL bar — it's a website, not an app */}
        <div className="mx-3 mt-1 flex items-center gap-2 rounded-xl bg-char-900/[0.06] px-3 py-1.5 text-[11px] text-char-600">
          <svg viewBox="0 0 16 16" className="size-3 shrink-0" aria-hidden="true">
            <path fill="currentColor" d="M8 1a4 4 0 0 0-4 4v2H3v8h10V7h-1V5a4 4 0 0 0-4-4Zm-2 6V5a2 2 0 1 1 4 0v2H6Z" />
          </svg>
          {/* domain may truncate, but the table param always stays visible */}
          <span className="flex min-w-0 mono">
            <span className="truncate">embertable.app/spice-route{path}</span>
            <span className="shrink-0 font-semibold text-ember-600">?table={table}</span>
          </span>
        </div>
        <div className="relative flex-1 overflow-hidden">{children}</div>
      </div>
    </div>
  )
}

/**
 * Tablet / monitor mock-up for the Staff Console, KDS and Manager view.
 * variant 'dark' = charcoal screen (KDS / console), 'cream' = light screen.
 */
export function ScreenFrame({ title, badge, variant = 'dark', className = '', bodyClassName = '', children }) {
  const dark = variant === 'dark'
  return (
    <div
      role="group"
      aria-label={title}
      className={`overflow-hidden rounded-2xl shadow-[0_40px_100px_-30px_rgb(0_0_0/0.9)] ring-1 ${
        dark ? 'bg-char-900 ring-white/10' : 'bg-cream-100 text-char-900 ring-black/10'
      } ${className}`}
    >
      <div
        className={`flex items-center gap-3 border-b px-4 py-2.5 ${
          dark ? 'border-white/[0.06] bg-char-850' : 'border-char-900/10 bg-cream-200'
        }`}
      >
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-chili-500/80" />
          <span className="size-2.5 rounded-full bg-saffron-400/80" />
          <span className="size-2.5 rounded-full bg-herb-400/80" />
        </span>
        <span className={`truncate text-xs font-semibold ${dark ? 'text-cream-200/80' : 'text-char-700'}`}>{title}</span>
        <span className="ml-auto">{badge ?? <LiveDot />}</span>
      </div>
      <div className={bodyClassName}>{children}</div>
    </div>
  )
}

/** Small pulsing "LIVE" indicator (socket connected). */
export function LiveDot({ label = 'Live', className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-widest text-herb-400 uppercase ${className}`}>
      <span className="relative flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-herb-400 opacity-60 motion-reduce:hidden" />
        <span className="relative inline-flex size-2 rounded-full bg-herb-400" />
      </span>
      {label}
    </span>
  )
}

/** Short feature bullet with icon, for the copy column beside a mock-up. */
export function Feature({ icon: Icon, title, children, tone = 'dark' }) {
  return (
    <li className="flex gap-4">
      <span
        className={`mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl ${
          tone === 'dark' ? 'bg-ember-500/12 text-ember-400 ring-1 ring-ember-500/25' : 'bg-ember-500 text-char-950'
        }`}
      >
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div>
        <p className={`font-semibold ${tone === 'dark' ? 'text-cream-50' : 'text-char-900'}`}>{title}</p>
        <p className={`mt-1 text-sm leading-relaxed ${tone === 'dark' ? 'text-cream-200/65' : 'text-char-600'}`}>{children}</p>
      </div>
    </li>
  )
}

/** Hint line under interactive mock-ups telling visitors they can click. */
export function TryHint({ children, className = '' }) {
  return (
    <p className={`flex items-center gap-2 font-mono text-[11px] tracking-wider text-cream-300/60 uppercase ${className}`}>
      <span className="inline-block size-1.5 rounded-full bg-ember-500" aria-hidden="true" />
      {children}
    </p>
  )
}
