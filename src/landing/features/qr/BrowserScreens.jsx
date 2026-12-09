// The two browser screens the scanned link opens: a welcome that confirms the
// table, then the menu for that table.

import { useEffect, useRef } from 'react'
import { ArrowLeft, ArrowRight, Check, Link2, MapPin, Search } from 'lucide-react'
import { GuestAppBar } from '../../ui/primitives.jsx'
import { MENU, RESTAURANT, formatINR } from '../../../data/menu.js'
import VegMark from '../menu/VegMark.jsx'
import { menuHost, menuPath } from './qrFlow.js'

const POPULAR = MENU.filter((d) => d.popular)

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
    <span className="gmono shrink-0 rounded-full bg-tomato-50 px-2.5 py-1 text-[11px] font-bold text-tomato-700 ring-1 ring-tomato-100">
      {table.id}
    </span>
  )
}

/** First screen after the link opens: welcome, linked to the table. */
export function WelcomeScreen({ table, focus, onViewMenu }) {
  const headingRef = useFocusOnMount(focus)
  return (
    <div className="flex h-full animate-pop-in flex-col bg-white">
      <GuestAppBar subtitle={`${table.label} · Dine-in`} right={<TableBadge table={table} />} />
      <div className="flex flex-1 flex-col items-center justify-center px-5 text-center">
        <div className="relative">
          <span className="grid size-20 place-items-center rounded-[1.6rem] bg-linear-to-b from-tomato-50 to-tomato-100 text-4xl shadow-clay ring-1 ring-tomato-100" aria-hidden="true">
            🍛
          </span>
          <span className="absolute -right-2 -bottom-2 grid size-8 place-items-center rounded-full bg-basil-600 text-white ring-4 ring-white">
            <Check className="size-4" strokeWidth={3} aria-hidden="true" />
          </span>
        </div>
        <h3 ref={headingRef} tabIndex={-1} className="mt-6 text-[1.35rem] leading-tight font-extrabold tracking-tight text-ink-900">
          Welcome to {RESTAURANT.name}
        </h3>
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-tomato-50 px-3.5 py-1.5 text-sm font-bold text-tomato-700 ring-1 ring-tomato-100">
          <MapPin className="size-4" aria-hidden="true" />
          You&apos;re at {table.label}
        </p>
        <div className="mt-5 w-full rounded-2xl bg-canvas p-3 text-left ring-1 ring-line">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-ink-700">
            <Link2 className="size-3.5 text-tomato-700" aria-hidden="true" />
            The link knows your table
          </p>
          <p className="gmono mt-1.5 text-[10.5px] leading-snug break-all text-ink-500">
            {menuHost}
            {menuPath}
            <mark className="rounded bg-tomato-100 px-0.5 font-bold text-tomato-700">{table.id}</mark>
          </p>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-ink-500">This is a web page in your browser. There&apos;s nothing to install.</p>
      </div>
      <div className="p-4">
        <button type="button" onClick={onViewMenu} className="btn-clay btn-sm w-full">
          View the menu
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

/** The menu, opened for the scanned table. */
export function MenuScreen({ table, focus, onBack }) {
  const headingRef = useFocusOnMount(focus)
  return (
    <div className="flex h-full animate-pop-in flex-col bg-white">
      <GuestAppBar subtitle={`${table.label} · Dine-in`} right={<TableBadge table={table} />} />
      <p className="flex items-center gap-2 bg-tomato-50 px-4 py-2 text-[11px] font-bold text-tomato-700">
        <MapPin className="size-3.5" aria-hidden="true" />
        Ordering for {table.label}
      </p>
      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-3 py-4">
        <h3 ref={headingRef} tabIndex={-1} className="gmono px-1 text-[11px] font-bold tracking-widest text-ink-500 uppercase">
          Popular tonight
        </h3>
        <ul className="mt-2 grid gap-2">
          {POPULAR.map((d) => (
            <li key={d.id} className="flex items-center gap-3 rounded-2xl bg-white p-2.5 shadow-clay ring-1 ring-line">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-canvas text-xl ring-1 ring-line" aria-hidden="true">
                {d.emoji}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <VegMark veg={d.veg} />
                  <span className="truncate text-[13px] font-bold text-ink-900">{d.name}</span>
                </span>
                <span className="mt-0.5 block truncate text-[11px] text-ink-500">{d.desc}</span>
              </span>
              <span className="gmono shrink-0 text-[13px] font-bold text-ink-900">{formatINR(d.price)}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex gap-2 border-t border-line p-3">
        <button type="button" onClick={onBack} className="btn-clay-light btn-sm px-3.5 text-xs">
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back
        </button>
        <a href="#menu" className="btn-clay-ink btn-sm min-w-0 flex-1 px-3 text-xs">
          <Search className="size-3.5" aria-hidden="true" />
          Search the menu
        </a>
      </div>
    </div>
  )
}
