import { useMemo, useState } from 'react'
import { useStore } from '../store/store.js'
import { allTables, fmtTime, todayKpis } from '../store/selectors.js'
import { useNow } from '../ui/hooks.js'
import ActivityFeed from './ActivityFeed.jsx'
import FloorCard from './FloorCard.jsx'
import KpiRow from './KpiRow.jsx'
import ManagerHeader from './ManagerHeader.jsx'
import OrdersCard from './OrdersCard.jsx'
import PaymentsCard from './PaymentsCard.jsx'
import RatingsCard from './RatingsCard.jsx'
import RequestsCard from './RequestsCard.jsx'
import RevenueCard from './RevenueCard.jsx'
import TableSheet from './TableSheet.jsx'
import TopDishesCard from './TopDishesCard.jsx'
import { buildFeed } from './feed.js'
import {
  methodMix,
  moneyOutstanding,
  openRequests,
  orderPipeline,
  prepStats,
  ratingSummary,
  relTime,
  revenueByHour,
  stationLoad,
  tillExtras,
} from './metrics.js'

/**
 * /app/manager — Operations: one live view of the floor, kitchen and till.
 * Everything is read from the shared store, so it moves the moment a guest,
 * staff member, cook or the autopilot does anything in another tab.
 */
export default function ManagerApp() {
  const s = useStore()
  const now = useNow(1000)
  const [openTable, setOpenTable] = useState(null)

  const k = todayKpis(s, now)
  const tables = allTables(s)
  const till = tillExtras(s, now)
  const pipeline = orderPipeline(s, now)
  const prep = prepStats(s, now)
  const stations = stationLoad(s, now)
  const money = moneyOutstanding(s, tables)
  const requests = openRequests(s)
  const series = revenueByHour(s, now)
  const mix = methodMix(s, now)
  const ratings = ratingSummary(s, now)
  const feed = useMemo(() => buildFeed(s), [s])

  const lastRequest = useMemo(() => [...s.events].reverse().find((e) => e.type === 'help:request'), [s.events])
  const announce = lastRequest ? `New guest request: ${lastRequest.text}.` : ''
  const sheetTable = openTable ? tables.find((t) => t.id === openTable) : null
  const { speed, autopilot } = s.settings

  return (
    <div className="min-h-dvh bg-paper">
      <ManagerHeader restaurant={s.restaurant.name} now={now} />

      <main className="mx-auto max-w-[1600px] px-4 pt-6 pb-28 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">Operations</h1>
            <p className="mt-1 text-sm text-ink-500">Floor, kitchen and till for today, updated the moment anything happens on any screen.</p>
          </div>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-500">
            {feed[0] && (
              <span>
                Last activity <span className="font-mono text-ink-700">{relTime(feed[0].at, now, fmtTime)}</span>
              </span>
            )}
            <span>Autopilot {autopilot ? 'on' : 'off'}</span>
            <span>Kitchen speed {speed > 1 ? `×${speed}` : 'real time'}</span>
          </p>
        </div>

        <KpiRow k={k} till={till} pipeline={pipeline} prep={prep} money={money} requests={requests} now={now} speed={speed} />

        <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(340px,400px)]">
          <div className="grid min-w-0 content-start gap-5">
            <FloorCard tables={tables} k={k} now={now} onOpen={setOpenTable} />

            <div className="grid gap-5 lg:grid-cols-2">
              <OrdersCard pipeline={pipeline} stations={stations} prep={prep} settings={s.settings} now={now} />
              <div className="grid content-start gap-5">
                <RequestsCard requests={requests} now={now} announce={announce} />
                <TopDishesCard dishes={k.topDishes} />
              </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
              <RevenueCard series={series} total={k.revenue} />
              <PaymentsCard mix={mix} money={money} now={now} />
            </div>

            <RatingsCard summary={ratings} avg={k.avgRating} />
          </div>

          <ActivityFeed feed={feed} now={now} className="h-[36rem] xl:sticky xl:top-[5.5rem] xl:h-[calc(100dvh-10rem)]" />
        </div>
      </main>

      <TableSheet table={sheetTable} now={now} onClose={() => setOpenTable(null)} />
    </div>
  )
}
