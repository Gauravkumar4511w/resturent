import { CalendarDays } from 'lucide-react'
import Logo from '../../components/Logo.jsx'

/** Sticky top bar: brand, role, restaurant, today's date, live clock, LIVE badge. */
export default function ManagerHeader({ restaurant, now }) {
  const d = new Date(now)
  const date = d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })
  const shortDate = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
  const clock = d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true }).toLowerCase()
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
        <a href="/app" aria-label="EmberTable — all app views" className="shrink-0 rounded-xl">
          <Logo />
        </a>
        <span className="hidden h-8 w-px bg-line-strong sm:block" aria-hidden="true" />
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-tomato-700 uppercase">Manager view</p>
          <p className="truncate text-sm font-bold text-ink-900">{restaurant}</p>
        </div>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <p className="hidden items-center gap-1.5 text-sm text-ink-700 md:inline-flex">
            <CalendarDays className="size-4 text-ink-500" aria-hidden="true" />
            <time dateTime={`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`}>
              <span className="hidden lg:inline">{date}</span>
              <span className="lg:hidden">{shortDate}</span>
            </time>
          </p>
          <time
            dateTime={d.toISOString()}
            className="rounded-full bg-white px-3 py-1 font-mono text-sm font-semibold text-ink-900 tabular-nums ring-1 ring-line"
          >
            {clock}
          </time>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-basil-50 px-2.5 py-1 text-[11px] font-bold tracking-[0.14em] text-basil-700 uppercase ring-1 ring-basil-200">
            <span className="relative flex size-2" aria-hidden="true">
              <span className="absolute inline-flex size-full rounded-full bg-basil-500 opacity-60 motion-safe:animate-ping" />
              <span className="relative inline-flex size-2 rounded-full bg-basil-500" />
            </span>
            Live
          </span>
        </div>
      </div>
    </header>
  )
}
