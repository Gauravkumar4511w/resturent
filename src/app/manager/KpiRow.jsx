import { Armchair, BellRing, HandCoins, Hourglass, IndianRupee, ReceiptText, Star, Timer, TrendingUp, Wallet } from 'lucide-react'
import { formatINR } from '../../data/menu.js'
import { mmss } from '../store/selectors.js'
import { Meter, Stars } from './Bits.jsx'
import { useCountUpFromZero } from './hooks.js'
import { fmtMinutes, pct } from './metrics.js'

/** Today's headline numbers: revenue (hero) + eight tiles. Context lines only state real figures. */
export default function KpiRow({ k, till, pipeline, prep, money, requests, now, speed }) {
  const waiting = requests.length
  const oldestReq = waiting ? now - requests[0].at : 0
  const pendingN = money.pending.length
  return (
    <section aria-labelledby="kpi-h" className="mt-5">
      <h2 id="kpi-h" className="sr-only">
        Today at a glance
      </h2>
      <dl className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 xl:grid-cols-5">
        <RevenueHero revenue={k.revenue} till={till} money={money} />
        <Tile
          label="Orders today"
          Icon={ReceiptText}
          tint="bg-saffron-100 text-saffron-700"
          value={pipeline.todayCount}
          context={`${pipeline.open.length} open now · ${pipeline.lastHourCount} in the last hour`}
        />
        <Tile
          label="Tables occupied"
          Icon={Armchair}
          tint="bg-ocean-100 text-ocean-700"
          text={`${k.occupied}/${k.tableCount}`}
          context={`${k.seatsUsed} of ${k.seats} seats in use`}
        >
          <Meter value={k.occupied} max={k.tableCount} className="mt-2 h-1.5" />
        </Tile>
        <Tile
          label="Average ticket"
          Icon={Wallet}
          tint="bg-plum-100 text-plum-700"
          value={k.avgTicket}
          money
          context={till.tablesPaid ? `Per paid table · ${till.tablesPaid} ${till.tablesPaid === 1 ? 'table' : 'tables'} today` : 'No tables have paid yet'}
        />
        <Tile
          label="Tips"
          Icon={HandCoins}
          tint="bg-basil-100 text-basil-700"
          value={k.tips}
          money
          context={k.revenue ? `${pct(k.tips, k.revenue)}% on top of bills${till.tipsLastHour ? ` · ${formatINR(till.tipsLastHour)} last hour` : ''}` : 'No tips yet today'}
        />
        <Tile
          label="Average prep time"
          Icon={Timer}
          tint="bg-tomato-100 text-tomato-700"
          text={fmtMinutes(prep.avgMs)}
          context={
            prep.count
              ? `Kitchen send to last dish ready · ${prep.count} orders${speed > 1 ? ' · restaurant minutes' : ''}`
              : 'No finished orders yet today'
          }
        />
        <Tile
          label="Average rating"
          Icon={Star}
          tint="bg-saffron-100 text-saffron-700"
          text={k.ratingCount ? k.avgRating.toFixed(1) : '—'}
          suffix={k.ratingCount ? <Stars value={k.avgRating} className="size-3.5" /> : null}
          srSuffix={k.ratingCount ? ' out of 5 stars' : ''}
          context={k.ratingCount ? `From ${k.ratingCount} ${k.ratingCount === 1 ? 'rating' : 'ratings'} today` : 'No ratings yet today'}
        />
        <Tile
          label="Open guest requests"
          Icon={BellRing}
          tint={waiting ? 'bg-tomato-100 text-tomato-700' : 'bg-basil-100 text-basil-700'}
          value={waiting}
          alert={waiting > 0}
          context={waiting ? `Oldest waiting ${mmss(oldestReq)}` : 'Nothing waiting'}
        />
        <Tile
          label="Waiting to confirm"
          Icon={Hourglass}
          tint="bg-saffron-100 text-saffron-700"
          value={money.pendingTotal}
          money
          context={pendingN ? `${pendingN} cash or bank ${pendingN === 1 ? 'payment' : 'payments'} for staff to check` : 'No cash or transfers waiting'}
        />
      </dl>
    </section>
  )
}

function RevenueHero({ revenue, till, money }) {
  const n = useCountUpFromZero(revenue, 1100)
  return (
    <div className="card col-span-2 flex flex-col p-5 md:col-span-4 xl:col-span-1 xl:row-span-2">
      <dt className="flex items-center gap-2.5 text-sm font-bold text-ink-700">
        <span className="grid size-8 place-items-center rounded-xl bg-basil-100 text-basil-700">
          <IndianRupee className="size-4" aria-hidden="true" />
        </span>
        Revenue today
      </dt>
      <dd className="mt-3 font-mono text-4xl font-semibold tracking-tight text-ink-900 xl:text-[2rem] 2xl:text-4xl">{formatINR(n)}</dd>
      <dd className="mt-1 text-xs text-ink-500">
        {till.billsPaid} {till.billsPaid === 1 ? 'payment' : 'payments'} confirmed · GST included, tips not
      </dd>
      <dd className="mt-auto flex flex-wrap gap-2 pt-4">
        <span className="chip bg-basil-50 text-basil-700 ring-1 ring-basil-200">
          <TrendingUp className="size-3.5" aria-hidden="true" />
          {till.revenueLastHour ? `${formatINR(till.revenueLastHour)} in the last hour` : 'Nothing paid in the last hour'}
        </span>
        {money.pendingTotal > 0 && (
          <span className="chip bg-saffron-50 text-saffron-700 ring-1 ring-saffron-200">
            <Hourglass className="size-3.5" aria-hidden="true" />+{formatINR(money.pendingTotal)} waiting to confirm
          </span>
        )}
      </dd>
    </div>
  )
}

/**
 * One KPI tile. Pass `value` (number, counted up; `money` formats it as ₹)
 * or `text` (shown as is).
 */
function Tile({ label, Icon, tint, value, text, money, suffix, srSuffix = '', context, alert, children }) {
  const n = useCountUpFromZero(typeof value === 'number' ? value : 0)
  const shown = text ?? (money ? formatINR(n) : n.toLocaleString('en-IN'))
  return (
    <div className={`flex min-w-0 flex-col rounded-3xl bg-white p-4 shadow-soft ${alert ? 'ring-2 ring-tomato-300' : 'ring-1 ring-line'}`}>
      <dt className="flex items-start justify-between gap-2 text-xs font-bold text-ink-500">
        <span className="pt-1">{label}</span>
        <span className={`grid size-7 shrink-0 place-items-center rounded-lg ${tint}`}>
          <Icon className="size-3.5" aria-hidden="true" />
        </span>
      </dt>
      <dd className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="font-mono text-2xl font-semibold tracking-tight text-ink-900">{shown}</span>
        {suffix}
        {srSuffix && <span className="sr-only">{srSuffix}</span>}
      </dd>
      {children && <dd>{children}</dd>}
      <dd className="mt-1 text-xs leading-snug text-ink-500">{context}</dd>
    </div>
  )
}
