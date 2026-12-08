import { AlarmClock, Bot } from 'lucide-react'
import Logo from '../../components/Logo.jsx'
import { fmtTime } from '../store/selectors.js'
import { FILTERS, STATION_META, plural } from './kitchen.js'

/**
 * KDS header: brand, live clock, late alert, autopilot note and the station
 * filter with live counts (open tickets · dishes cooking · late) per station.
 */
export default function KitchenHeader({ restaurant, filter, onFilter, summaries, total, late, now, settings }) {
  const speed = settings.speed || 1
  return (
    <header className="border-b border-line bg-white">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 lg:px-6">
        <div className="flex min-w-0 items-center gap-4">
          <a href="/app" aria-label="EmberTable — all app views" className="shrink-0 rounded-xl">
            <Logo />
          </a>
          <span aria-hidden="true" className="hidden h-9 w-px bg-line sm:block" />
          <div className="min-w-0">
            <h1 className="font-display text-xl leading-tight font-bold tracking-tight text-ink-900 sm:text-2xl">Kitchen display</h1>
            <p className="truncate text-xs font-semibold text-ink-500 sm:text-sm">
              {restaurant} · {plural(total.tickets, 'open ticket')}
            </p>
          </div>
        </div>

        <div role="group" aria-label="Show station" className="order-last grid w-full grid-cols-2 gap-2 md:flex md:flex-wrap min-[1800px]:order-none min-[1800px]:w-auto">
          {FILTERS.map((f) => {
            const meta = STATION_META[f]
            const sum = f === 'all' ? total : summaries[f]
            const on = filter === f
            return (
              <button
                key={f}
                type="button"
                aria-pressed={on}
                onClick={() => onFilter(f)}
                className={`flex min-h-12 min-w-0 cursor-pointer items-center gap-2.5 rounded-2xl py-1.5 pr-4 pl-1.5 text-left ring-1 transition active:scale-[0.98] ${
                  on ? 'bg-ink-900 text-white ring-ink-900' : 'bg-white text-ink-900 ring-line-strong hover:bg-paper-2'
                }`}
              >
                <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${on ? 'bg-white/15 text-white' : meta.tile}`}>
                  <meta.Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm leading-tight font-bold">{meta.label}</span>
                  <span className={`block truncate text-[11px] font-semibold ${on ? 'text-ink-300' : 'text-ink-500'}`}>
                    {plural(sum.tickets, 'ticket')} · {sum.cooking} cooking
                    {sum.late > 0 && <span className={`font-extrabold ${on ? 'text-tomato-300' : 'text-tomato-700'}`}> · {sum.late} late</span>}
                  </span>
                </span>
              </button>
            )
          })}
        </div>

        <div className="ml-auto flex flex-wrap items-center justify-end gap-2.5">
          {late > 0 && (
            <p className="inline-flex items-center gap-1.5 rounded-full bg-tomato-600 px-3 py-1.5 text-sm font-bold text-white">
              <AlarmClock className="size-4" aria-hidden="true" />
              {plural(late, 'ticket')} running late
            </p>
          )}
          {settings.autopilot && (
            <p className="chip chip-neutral">
              <Bot className="size-3.5" aria-hidden="true" />
              Autopilot is cooking too
            </p>
          )}
          <div className="text-right">
            <p className="mono text-2xl leading-none font-bold text-ink-900 sm:text-3xl">
              <span className="sr-only">Time now: </span>
              <time dateTime={new Date(now).toISOString()}>{fmtTime(now)}</time>
            </p>
            <p className="mt-1 text-[11px] font-semibold text-ink-500">{speed > 1 ? `Timers in restaurant time (×${speed})` : 'Timers in real time'}</p>
          </div>
        </div>
      </div>
    </header>
  )
}
