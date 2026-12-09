// Analytics for today: revenue by hour, payment methods, average bill, tips, top dishes,
// ratings and tonight's games.
import { IndianRupee, Receipt, HandCoins, ReceiptText, Star, Gamepad2 } from 'lucide-react'
import { Screen, Card, Stat, SectionTitle, EmptyState } from '../../ui/kit.jsx'
import { useNow } from '../../ui/hooks.js'
import { useStore } from '../../store/store.js'
import { formatINR, todayKpis, tableLeaderboard } from '../../store/selectors.js'
import { OwnerBar, CardHead } from '../ui.jsx'
import { fmtRating, plural, pctOf, tableLabel } from '../lib/owner.js'
import { hourSeries, peakOf, methodRows, ratingDistribution, ratingsToday } from '../lib/analytics.js'
import { BarChart, HBars } from './Charts.jsx'

const MEDAL = ['🥇', '🥈', '🥉']

export default function Analytics() {
  const s = useStore()
  const now = useNow(15000)
  const k = todayKpis(s, now)
  const series = hourSeries(k.byHour, new Date(now).getHours())
  const peak = peakOf(series)
  const methods = methodRows(k.byMethod)
  const ratings = ratingsToday(s, now)
  const dist = ratingDistribution(ratings)
  const board = tableLeaderboard(s).slice(0, 5)

  return (
    <>
      <OwnerBar title="Analytics" back="/o/more" />
      <Screen>
        <p className="px-1 text-[13px] text-ink-500">Today, since the day started. Updates live.</p>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <Stat label="Revenue" value={formatINR(k.revenue)} tint="tomato" icon={IndianRupee} sub="paid bills, excl. tips" />
          <Stat label="Average bill" value={formatINR(k.avgTicket)} icon={Receipt} sub="per paid table" />
          <Stat label="Tips" value={formatINR(k.tips)} icon={HandCoins} sub={`${pctOf(k.tips, k.revenue)}% of revenue`} />
          <Stat label="Orders" value={k.ordersToday} icon={ReceiptText} sub={`${k.openOrders} open now`} />
        </div>

        <SectionTitle>Revenue by hour</SectionTitle>
        <Card className="p-4">
          {series.length ? (
            <>
              <CardHead title={peak ? `Busiest: ${peak.label}` : 'Revenue by hour'} sub={peak ? `${formatINR(peak.value)} that hour · tap a bar for details` : ''} />
              <div className="mt-3">
                <BarChart data={series.map((b) => ({ key: b.hour, short: b.short, label: b.label, value: b.value }))} fmt={formatINR} label="Revenue by hour" highlight={peak?.hour} />
              </div>
            </>
          ) : (
            <EmptyState emoji="📊" title="No payments yet today" className="py-4" />
          )}
        </Card>

        <SectionTitle>Payments by method</SectionTitle>
        <Card className="p-4">
          <HBars rows={methods.map((m) => ({ key: m.id, label: m.label, value: m.value, note: `${m.pct}%` }))} fmt={formatINR} label="Revenue by payment method" />
        </Card>

        <SectionTitle>Top dishes</SectionTitle>
        <Card className="overflow-hidden">
          {k.topDishes.length ? (
            <ol aria-label="Top 5 dishes by quantity" className="divide-y divide-line/70">
              {k.topDishes.map((d, i) => (
                <li key={d.id} className="flex items-center gap-3 px-4 py-2.5">
                  <span className="w-5 font-gmono text-[14px] font-bold text-ink-500">{i + 1}</span>
                  <span className="text-2xl" aria-hidden="true">
                    {d.emoji}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14.5px] font-bold text-ink-900">{d.name}</span>
                    <span className="block text-[12.5px] text-ink-500">{plural(d.qty, 'sold', 'sold')}</span>
                  </span>
                  <span className="font-gmono text-[14px] font-bold text-ink-900">{formatINR(d.revenue)}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="p-4 text-[14px] text-ink-500">No orders yet today.</p>
          )}
        </Card>

        <SectionTitle>Ratings</SectionTitle>
        <Card className="p-4">
          <div className="flex items-center gap-4">
            <div className="text-center">
              <p className="font-gmono text-[34px] leading-none font-bold text-ink-900">{fmtRating(k.avgRating)}</p>
              <p className="mt-1 flex items-center justify-center gap-0.5 text-saffron-500" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} className="size-3.5" fill={n <= Math.round(k.avgRating) ? 'currentColor' : 'none'} />
                ))}
              </p>
              <p className="mt-1 text-[12px] text-ink-500">{plural(k.ratingCount, 'rating')}</p>
            </div>
            <div className="min-w-0 flex-1">
              <HBars rows={dist.map((d) => ({ key: d.stars, label: `${d.stars} star${d.stars > 1 ? 's' : ''}`, value: d.count }))} fmt={(n) => String(n)} label="Ratings by stars" bar="bg-saffron-400" />
            </div>
          </div>
        </Card>

        <SectionTitle>Games tonight</SectionTitle>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-2xl bg-plum-50 text-plum-700 ring-1 ring-plum-200">
              <Gamepad2 className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-gmono text-[22px] leading-none font-bold text-ink-900">{k.gamesPlayed}</p>
              <p className="text-[12.5px] text-ink-500">games finished today</p>
            </div>
          </div>
          <h3 className="mt-4 text-[13px] font-bold text-ink-800">Table leaderboard</h3>
          {board.length ? (
            <ol className="mt-1.5 divide-y divide-line/70" aria-label="Table leaderboard">
              {board.map((r, i) => (
                <li key={r.table} className="flex items-center gap-3 py-2">
                  <span className="w-6 text-center text-lg" aria-hidden="true">
                    {MEDAL[i] ?? i + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[14.5px] font-semibold text-ink-900">
                    {tableLabel(r.table)} <span className="text-[12.5px] font-normal text-ink-500">· {r.guests.map((g) => g.name).join(', ')}</span>
                  </span>
                  <span className="font-gmono text-[14px] font-bold text-plum-700">{r.points} pts</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-1 text-[14px] text-ink-500">No tables playing right now.</p>
          )}
        </Card>
      </Screen>
    </>
  )
}
