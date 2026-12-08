import { useEffect } from 'react'
import { Keyboard } from 'lucide-react'
import { useStore } from '../store/store.js'
import { STATIONS, stationTickets } from '../store/selectors.js'
import { useNow } from '../ui/hooks.js'
import Toaster from '../ui/Toaster.jsx'
import AllDay from './AllDay.jsx'
import KitchenHeader from './KitchenHeader.jsx'
import NewTicketLog from './NewTicketLog.jsx'
import StationColumn from './StationColumn.jsx'
import { AGE, allDay, stationSummary } from './kitchen.js'
import { useStationFilter } from './useStationFilter.js'

/**
 * /app/kitchen — Kitchen Display System. Tickets arrive the moment staff
 * dispatch an order, split by station (Tandoor, Curry, Drinks). Cooks start,
 * bump single dishes or a whole station's ticket; each tap updates the guest's
 * order tracker and the staff console live.
 */
export default function KitchenApp() {
  const state = useStore()
  const now = useNow(1000)
  const [filter, setFilter] = useStationFilter()
  const { settings } = state

  const byStation = Object.fromEntries(STATIONS.map((st) => [st, stationTickets(state, st)]))
  const summaries = Object.fromEntries(STATIONS.map((st) => [st, stationSummary(byStation[st], settings, now)]))
  const total = STATIONS.reduce(
    (acc, st) => ({
      tickets: acc.tickets + summaries[st].tickets,
      cooking: acc.cooking + summaries[st].cooking,
      late: acc.late + summaries[st].late,
    }),
    { tickets: 0, cooking: 0, late: 0 },
  )
  const shown = filter === 'all' ? STATIONS : [filter]
  const rows = allDay(shown.flatMap((st) => byStation[st]))
  const late = shown.reduce((n, st) => n + summaries[st].late, 0)

  useEffect(() => {
    document.title = late > 0 ? `(${late} late) Kitchen display · EmberTable` : 'Kitchen display · EmberTable'
  }, [late])

  return (
    <div className="flex min-h-dvh flex-col bg-paper lg:h-dvh lg:overflow-hidden">
      <a
        href="#kds-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-full focus:bg-ink-900 focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
      >
        Skip to tickets
      </a>

      <KitchenHeader restaurant={state.restaurant.name} filter={filter} onFilter={setFilter} summaries={summaries} total={total} late={late} now={now} settings={settings} />
      <AllDay rows={rows} scope={filter === 'all' ? 'all stations' : filter} />

      <main
        id="kds-main"
        tabIndex={-1}
        aria-label={filter === 'all' ? 'Tickets by station' : `${filter} tickets`}
        className={`min-h-0 flex-1 p-3 focus:outline-none lg:p-4 ${
          filter === 'all' ? 'grid gap-3 lg:grid-cols-3 lg:grid-rows-[minmax(0,1fr)] lg:gap-4' : 'flex flex-col'
        }`}
      >
        {shown.map((st) => (
          <StationColumn key={st} station={st} tickets={byStation[st]} settings={settings} now={now} wide={filter !== 'all'} />
        ))}
      </main>

      {/* At lg+ the page is one screen tall: the footer is at least 72px tall and
          keeps its right 200px empty, so the fixed Demo button (bottom-right,
          about 150×44px) never covers a ticket or a Recall button. */}
      <footer className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-2 border-t border-line bg-white px-4 pt-2.5 pb-20 text-xs text-ink-500 lg:min-h-[4.5rem] lg:pr-[12.5rem] lg:pb-2.5 lg:pl-6">
        <p className="flex min-w-0 items-start gap-2">
          <Keyboard className="mt-px size-4 shrink-0 text-ink-700" aria-hidden="true" />
          <span>
            <Kbd>Tab</Kbd> to a ticket · <Kbd>↑</Kbd> <Kbd>↓</Kbd> move between tickets · <Kbd>Enter</Kbd> or <Kbd>Space</Kbd> on a dish marks it ready (again to undo) ·{' '}
            <strong className="text-ink-700">Bump</strong> marks the whole station ticket ready
            {settings.autopilot && <> · Autopilot also starts and bumps dishes — turn it off in Demo to run the line yourself</>}
          </span>
        </p>
        <ul aria-label="Ticket colors" className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {Object.entries(AGE).map(([k, a]) => (
            <li key={k} className="inline-flex items-center gap-1.5 font-semibold text-ink-700">
              <span aria-hidden="true" className={`size-3 rounded-sm ${a.band}`} />
              {a.label}
            </li>
          ))}
          <li className="text-ink-500">Late = past the longest dish’s cook time, counted from when cooking started</li>
        </ul>
      </footer>

      <NewTicketLog orders={state.orders} stations={shown} now={now} />
      <Toaster className="bottom-20 left-1/2 -translate-x-1/2" />
    </div>
  )
}

function Kbd({ children }) {
  return <kbd className="rounded-md border border-line-strong bg-paper-2 px-1.5 py-px font-mono text-[11px] font-bold text-ink-700">{children}</kbd>
}
