import { useStore } from '../store/store.js'
import { useGuest } from './guestContext.js'
import ServiceButton from './service/ServiceButton.jsx'

/**
 * Sticky top bar every guest screen starts with, so all tabs look like one app.
 *
 *   <GuestHeader title="Menu" subtitle="17 dishes" right={<button…/>} />
 *
 * Shows the restaurant, the table chip and this phone's guest name above the
 * screen title (rendered as the page <h1>). `children` render under the title
 * inside the sticky area (e.g. a search field or category tabs).
 */
export default function GuestHeader({ title, subtitle, right, children }) {
  const { table, me } = useGuest()
  const name = useStore((s) => s.restaurant.name)
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur">
      <div className="flex items-center gap-2.5 px-4 pt-3">
        {/* decorative logo — in the demo the Demo button sits on top of it */}
        <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-tomato-600 text-sm text-white" aria-hidden="true">
          🍛
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[11px] font-bold text-ink-500">{name}</p>
          <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs font-bold text-ink-900">
            <span className="mono shrink-0 rounded-full bg-tomato-50 px-2 py-0.5 text-[11px] text-tomato-700 ring-1 ring-tomato-100">Table {table.slice(1)}</span>
            <span className="truncate">{me.name || 'Guest'}</span>
          </p>
        </div>
        {/* Docked here (not floating) so it never covers page controls */}
        <ServiceButton />
      </div>
      <div className="flex items-end gap-3 px-4 pt-2 pb-3">
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-[1.7rem] leading-tight font-bold tracking-tight text-ink-900">{title}</h1>
          {subtitle && <p className="mt-0.5 text-sm text-ink-500">{subtitle}</p>}
        </div>
        {right}
      </div>
      {children}
    </header>
  )
}
