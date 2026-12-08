// Pieces of the table-QR demo: the physical table tent, the phone camera
// (viewfinder + detected link) and the two browser screens it opens.

import { useEffect, useRef } from 'react'
import { ArrowLeft, ArrowRight, Camera, Check, Globe, MapPin, Search } from 'lucide-react'
import { GuestAppBar } from '../../ui.jsx'
import { MENU, RESTAURANT, formatINR } from '../../../data/menu.js'
import { prefersReducedMotion } from '../../../lib/motion.js'
import QrCode from './QrCode.jsx'
import VegMark from './VegMark.jsx'
import { menuHost, menuPath } from './qr.js'

/** The card that stands on the table. */
export function TableTent({ table }) {
  return (
    <figure className="relative mx-auto w-full max-w-[22rem] @min-[34rem]:max-w-none">
      <div className="relative overflow-hidden rounded-3xl bg-white shadow-lift ring-1 ring-line">
        <div className="flex items-center justify-between gap-2 bg-tomato-600 px-4 py-2 text-white">
          <span className="truncate text-[11px] font-extrabold tracking-wide">{RESTAURANT.name}</span>
          <span className="text-sm" aria-hidden="true">
            🍛
          </span>
        </div>
        <div className="flex items-center gap-4 p-4 @min-[34rem]:flex-col @min-[34rem]:gap-3 @min-[34rem]:p-4 @min-[34rem]:text-center">
          <div key={table.id} className="w-28 shrink-0 animate-pop-in rounded-2xl bg-white p-1.5 ring-1 ring-line @min-[34rem]:w-full">
            <QrCode seed={table.seed} label={table.id} />
          </div>
          <div className="min-w-0">
            <p className="flex flex-wrap items-baseline gap-x-1.5 @min-[34rem]:justify-center">
              <span className="font-display text-2xl leading-tight font-bold text-ink-900">{table.label}</span>
              <span className="text-ink-500" aria-hidden="true">
                ·
              </span>
              <span className="text-sm font-bold text-tomato-700">Scan to order</span>
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-500">Opens the menu in your browser. No app needed.</p>
          </div>
        </div>
      </div>
      {/* The tent's fold, so it reads as a card standing on the table */}
      <div className="mx-auto h-2.5 w-[86%] rounded-b-2xl bg-paper-2 ring-1 ring-line" aria-hidden="true" />
      <figcaption className="sr-only">{`Table tent for ${table.label} with its own QR code`}</figcaption>
    </figure>
  )
}

const BRACKETS = [
  'top-0 left-0 border-t-[3px] border-l-[3px] rounded-tl-lg',
  'top-0 right-0 border-t-[3px] border-r-[3px] rounded-tr-lg',
  'bottom-0 left-0 border-b-[3px] border-l-[3px] rounded-bl-lg',
  'bottom-0 right-0 border-b-[3px] border-r-[3px] rounded-br-lg',
]

/**
 * Full-screen phone camera laid over the PhoneFrame's screen.
 * stage: 'idle' | 'scanning' | 'found'
 */
export function CameraScreen({ table, stage, visible, onOpenLink }) {
  const lineRef = useRef(null)
  const scanning = stage === 'scanning'
  const found = stage === 'found'

  // Sweep the scan line over the code while scanning (never runs with reduced motion).
  useEffect(() => {
    const el = lineRef.current
    if (!scanning || !el || typeof el.animate !== 'function' || prefersReducedMotion()) return
    const anim = el.animate([{ top: '2%' }, { top: '96%' }], {
      duration: 850,
      iterations: Infinity,
      direction: 'alternate',
      easing: 'ease-in-out',
    })
    return () => anim.cancel()
  }, [scanning, table.id])

  return (
    <div
      role="group"
      aria-label="Phone camera"
      aria-hidden={!visible}
      inert={!visible}
      className={`absolute inset-[9px] flex flex-col overflow-hidden rounded-[2.2rem] bg-paper-2 transition-opacity duration-500 ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      {/* status bar */}
      <div className="relative flex items-center justify-between px-6 pt-3 pb-1 text-[11px] font-bold text-ink-900" aria-hidden="true">
        <span className="mono">9:41</span>
        <span className="absolute top-2 left-1/2 h-[22px] w-24 -translate-x-1/2 rounded-full bg-ink-900" />
        <span className="flex items-center gap-1">
          <span className="h-2 w-3 rounded-[2px] bg-ink-900/70" />
          <span className="h-2 w-4 rounded-[2px] bg-ink-900" />
        </span>
      </div>

      <div className="mt-2 flex justify-center">
        <span className="chip bg-white text-ink-700 ring-1 ring-line">
          <Camera className="size-3.5" aria-hidden="true" />
          Camera
        </span>
      </div>

      {/* viewfinder: the table seen through the camera */}
      <div className="relative mx-3 mt-3 flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-[1.6rem] bg-linear-to-b from-paper via-paper-2 to-saffron-100 ring-1 ring-line">
        <div className="dot-grid absolute inset-x-0 top-0 h-1/2" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 h-[38%] bg-linear-to-b from-saffron-100 to-saffron-200/70" aria-hidden="true" />
        <span className="absolute bottom-5 left-4 text-3xl opacity-80" aria-hidden="true">
          🍽️
        </span>
        <span className="absolute right-5 bottom-7 text-2xl opacity-80" aria-hidden="true">
          🥛
        </span>

        {/* the tent as the camera sees it */}
        <div className="relative w-[150px] -rotate-2 rounded-2xl bg-white p-2.5 pb-2 shadow-lift ring-1 ring-line" aria-hidden="true">
          <div className="mb-2 h-1.5 rounded-full bg-tomato-600" />
          <div className="relative">
            <QrCode seed={table.seed} label={table.id} />
            <div className="absolute -inset-2">
              {BRACKETS.map((b) => (
                <span
                  key={b}
                  className={`absolute size-5 transition-colors duration-300 ${b} ${found ? 'border-basil-500' : 'border-tomato-500'}`}
                />
              ))}
            </div>
            {scanning && (
              <div className="absolute inset-0 overflow-hidden">
                <span
                  ref={lineRef}
                  className="absolute inset-x-0 top-[2%] h-[3px] rounded-full bg-tomato-500 shadow-[0_0_14px_3px_rgb(238_82_40/0.55)]"
                />
              </div>
            )}
          </div>
          <p className="mt-2 text-center text-[10px] font-bold text-ink-900">{`${table.label} · Scan to order`}</p>
        </div>

        {found && (
          <span className="absolute top-3 left-1/2 -translate-x-1/2 animate-pop-in chip bg-basil-600 text-white shadow-soft">
            <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
            QR code found
          </span>
        )}
      </div>

      {/* detected link — step 2 */}
      <div className="mx-3 mt-3 flex min-h-[60px] items-center justify-center">
        {found ? (
          <button
            type="button"
            onClick={onOpenLink}
            className="flex w-full animate-pop-in cursor-pointer items-center gap-3 rounded-2xl bg-white px-3 py-2.5 text-left shadow-lift ring-1 ring-line transition hover:ring-line-strong"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-saffron-300 text-ink-900">
              <Globe className="size-4" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-extrabold text-ink-900">Open in browser</span>
              <span className="mono flex min-w-0 text-[10px] text-ink-500">
                <span className="truncate">
                  {menuHost}
                  {menuPath}
                </span>
                <span className="shrink-0 font-bold text-tomato-700">{table.id}</span>
              </span>
            </span>
            <ArrowRight className="size-4 shrink-0 text-ink-700" aria-hidden="true" />
          </button>
        ) : (
          <p className="text-center text-xs font-semibold text-ink-500">
            {scanning ? 'Reading the code…' : `Point at the ${table.label} code`}
          </p>
        )}
      </div>

      {/* camera controls (decorative) */}
      <div className="flex flex-col items-center gap-3 pt-2 pb-5" aria-hidden="true">
        <div className="mono flex gap-5 text-[10px] font-bold tracking-widest uppercase">
          <span className="text-ink-500">Photo</span>
          <span className="text-tomato-700">QR</span>
          <span className="text-ink-500">Video</span>
        </div>
        <span className="grid size-14 place-items-center rounded-full ring-4 ring-ink-900/15">
          <span className="size-11 rounded-full bg-white shadow-soft ring-1 ring-line" />
        </span>
      </div>
    </div>
  )
}

/** Focus a heading on mount when asked (keeps keyboard users in place when a screen swaps). */
function useFocusOnMount(shouldFocus) {
  const ref = useRef(null)
  useEffect(() => {
    if (shouldFocus) ref.current?.focus({ preventScroll: true })
  }, [shouldFocus])
  return ref
}

function TableBadge({ table }) {
  return (
    <span className="mono shrink-0 rounded-full bg-tomato-50 px-2.5 py-1 text-[11px] font-bold text-tomato-700 ring-1 ring-tomato-100">
      {table.id}
    </span>
  )
}

/** First screen after the link opens: welcome, linked to the table. */
export function WelcomeScreen({ table, focus, onViewMenu }) {
  const headingRef = useFocusOnMount(focus)
  return (
    <div className="flex h-full animate-pop-in flex-col">
      <GuestAppBar subtitle={`${table.label} · Dine-in`} right={<TableBadge table={table} />} />
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="relative">
          <span className="grid size-20 place-items-center rounded-3xl bg-tomato-50 text-4xl ring-1 ring-tomato-100" aria-hidden="true">
            🍛
          </span>
          <span className="absolute -right-2 -bottom-2 grid size-8 place-items-center rounded-full bg-basil-600 text-white ring-4 ring-white">
            <Check className="size-4" strokeWidth={3} aria-hidden="true" />
          </span>
        </div>
        <h3 ref={headingRef} tabIndex={-1} className="mt-6 font-display text-[1.45rem] leading-tight font-bold text-ink-900">
          Welcome to {RESTAURANT.name}
        </h3>
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-tomato-50 px-3.5 py-1.5 text-sm font-bold text-tomato-700 ring-1 ring-tomato-100">
          <MapPin className="size-4" aria-hidden="true" />
          You’re at {table.label}
        </p>
        <p className="mt-4 text-xs leading-relaxed text-ink-500">
          Orders from this phone go straight to {table.label}. You’re in the browser, so there’s nothing to install.
        </p>
      </div>
      <div className="p-4">
        <button type="button" onClick={onViewMenu} className="btn-primary w-full">
          View menu
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

const POPULAR = MENU.filter((d) => d.popular)

/** The menu, opened for the scanned table. */
export function TableMenuScreen({ table, focus, onBack }) {
  const headingRef = useFocusOnMount(focus)
  return (
    <div className="flex h-full animate-pop-in flex-col">
      <GuestAppBar subtitle={`${table.label} · Dine-in`} right={<TableBadge table={table} />} />
      <p className="flex items-center gap-2 bg-tomato-50 px-4 py-2 text-[11px] font-bold text-tomato-700">
        <MapPin className="size-3.5" aria-hidden="true" />
        Ordering for {table.label}
      </p>
      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-4 py-4">
        <h3 ref={headingRef} tabIndex={-1} className="mono text-[11px] font-bold tracking-widest text-ink-500 uppercase">
          Popular tonight
        </h3>
        <ul className="mt-2 divide-y divide-line">
          {POPULAR.map((d) => (
            <li key={d.id} className="flex items-center gap-3 py-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-paper-2 text-xl" aria-hidden="true">
                {d.emoji}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <VegMark veg={d.veg} />
                  <span className="truncate text-[13px] font-bold text-ink-900">{d.name}</span>
                </span>
                <span className="mt-0.5 block truncate text-[11px] text-ink-500">{d.desc}</span>
              </span>
              <span className="mono shrink-0 text-[13px] font-bold text-ink-900">{formatINR(d.price)}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex gap-2 border-t border-line p-3">
        <button type="button" onClick={onBack} className="btn-secondary px-4 py-2.5 text-xs">
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back
        </button>
        <a href="#menu" className="btn-ink flex-1 px-3 text-xs">
          <Search className="size-3.5" aria-hidden="true" />
          Search the full menu
        </a>
      </div>
    </div>
  )
}
