import { useState } from 'react'
import { ChartColumn, Table2 } from 'lucide-react'
import { formatINR } from '../../data/menu.js'
import { Card } from './Bits.jsx'
import { compactINR, hourLabel, hourRange, niceTicks } from './metrics.js'

/**
 * M3 — revenue by hour today. One series as columns (earlier hours ocean, the
 * current hour tomato and labeled "now"); peak and current hour carry value
 * labels, every column has a hover / focus tooltip, and a table view shows it all.
 */
export default function RevenueCard({ series, total }) {
  const [table, setTable] = useState(false)
  const payments = series.reduce((n, d) => n + d.count, 0)
  const tips = series.reduce((n, d) => n + d.tips, 0)
  return (
    <Card
      id="revenue"
      title="Revenue by hour"
      subtitle={`${formatINR(total)} today · confirmed payments, GST included`}
      icon={ChartColumn}
      tint="bg-basil-100 text-basil-700"
      action={
        <button
          type="button"
          aria-pressed={table}
          onClick={() => setTable((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-ink-900 ring-1 ring-line-strong hover:bg-paper-2"
        >
          {table ? <ChartColumn className="size-3.5" aria-hidden="true" /> : <Table2 className="size-3.5" aria-hidden="true" />}
          {table ? 'Show chart' : 'Show table'}
        </button>
      }
    >
      {table ? (
        <div className="scroll-thin max-h-72 overflow-y-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">Revenue by hour today</caption>
            <thead>
              <tr className="text-left text-xs text-ink-500">
                <th scope="col" className="pb-1.5 font-semibold">
                  Hour
                </th>
                <th scope="col" className="pb-1.5 text-right font-semibold">
                  Revenue
                </th>
                <th scope="col" className="pb-1.5 text-right font-semibold">
                  Payments
                </th>
                <th scope="col" className="pb-1.5 text-right font-semibold">
                  Tips
                </th>
              </tr>
            </thead>
            <tbody>
              {series.map((d) => (
                <tr key={d.hour} className={`border-t border-line ${d.current ? 'bg-tomato-50' : ''}`}>
                  <th scope="row" className="py-1.5 pl-1 text-left font-semibold text-ink-900">
                    {hourRange(d.hour)}
                    {d.current && <span className="ml-1.5 text-xs font-bold text-tomato-700">now</span>}
                  </th>
                  <td className="py-1.5 text-right font-mono text-ink-900 tabular-nums">{formatINR(d.amount)}</td>
                  <td className="py-1.5 text-right font-mono text-ink-700 tabular-nums">{d.count}</td>
                  <td className="py-1.5 pr-1 text-right font-mono text-ink-700 tabular-nums">{formatINR(d.tips)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-line-strong">
                <th scope="row" className="py-1.5 pl-1 text-left font-bold text-ink-900">
                  Shown hours
                </th>
                <td className="py-1.5 text-right font-mono font-bold text-ink-900 tabular-nums">{formatINR(series.reduce((n, d) => n + d.amount, 0))}</td>
                <td className="py-1.5 text-right font-mono text-ink-700 tabular-nums">{payments}</td>
                <td className="py-1.5 pr-1 text-right font-mono text-ink-700 tabular-nums">{formatINR(tips)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      ) : (
        <HourChart series={series} />
      )}
    </Card>
  )
}

function HourChart({ series }) {
  const [active, setActive] = useState(null)
  const n = series.length
  const max = Math.max(0, ...series.map((d) => d.amount))
  const ticks = niceTicks(max)
  const top = ticks[ticks.length - 1] || 1
  const peak = series.reduce((b, d) => (d.amount > (b?.amount ?? 0) ? d : b), null)
  const cur = series[n - 1]
  const hPct = (d) => (d.amount / top) * 100
  const summary = `Revenue by hour today, from ${hourLabel(series[0].hour)} to now. ${
    peak ? `Busiest hour so far ${hourRange(peak.hour)} with ${formatINR(peak.amount)}.` : 'No payments yet today.'
  } This hour so far ${formatINR(cur.amount)}. Use Show table for every value.`
  const tip = active != null ? series[active] : null
  const shift = active == null ? 50 : (active + 0.5) / n < 0.2 ? 15 : (active + 0.5) / n > 0.8 ? 85 : 50

  return (
    <figure className="m-0">
      <figcaption className="sr-only">{summary}</figcaption>
      <div className="pt-5">
        <div className="relative h-52">
          {/* gridlines + y ticks */}
          <div className="absolute inset-y-0 right-0 left-12" aria-hidden="true">
            {ticks.map((t) => (
              <div key={t} className={`absolute inset-x-0 border-t ${t === 0 ? 'border-line-strong' : 'border-line'}`} style={{ bottom: `${(t / top) * 100}%` }} />
            ))}
          </div>
          <div className="absolute inset-y-0 left-0 w-10" aria-hidden="true">
            {ticks.map((t) => (
              <span key={t} className="absolute right-0 translate-y-1/2 font-mono text-[10px] text-ink-500 tabular-nums" style={{ bottom: `${(t / top) * 100}%` }}>
                {compactINR(t)}
              </span>
            ))}
          </div>

          {/* columns */}
          <div className="absolute inset-y-0 right-0 left-12 flex items-end gap-0.5" onMouseLeave={() => setActive(null)}>
            {series.map((d, i) => {
              const h = hPct(d)
              const labeled = d.amount > 0 && (d.current || d === peak)
              return (
                <div
                  key={d.hour}
                  tabIndex={0}
                  role="img"
                  aria-label={`${hourRange(d.hour)}${d.current ? ', this hour so far' : ''}: ${formatINR(d.amount)} from ${d.count} ${d.count === 1 ? 'payment' : 'payments'}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  className="relative flex h-full min-w-0 flex-1 cursor-default items-end justify-center rounded-md"
                >
                  <span
                    className={`block w-full max-w-6 rounded-t-[4px] transition-[height,background-color] duration-500 ${
                      d.current ? 'bg-tomato-600' : active === i ? 'bg-ocean-600' : 'bg-ocean-500'
                    }`}
                    style={{ height: `${h}%` }}
                  />
                  {labeled && (
                    <span
                      className="pointer-events-none absolute left-1/2 -translate-x-1/2 font-mono text-[10px] font-bold whitespace-nowrap text-ink-900"
                      style={{ bottom: `calc(${h}% + 4px)` }}
                      aria-hidden="true"
                    >
                      {compactINR(d.amount)}
                    </span>
                  )}
                </div>
              )
            })}

            {tip && (
              <div
                className="pointer-events-none absolute z-10 w-max max-w-[13rem] rounded-xl bg-ink-900 px-3 py-2 text-[11px] leading-snug text-white shadow-lift"
                style={{ left: `${((active + 0.5) / n) * 100}%`, bottom: `calc(${Math.min(hPct(tip), 62)}% + 22px)`, transform: `translateX(-${shift}%)` }}
                aria-hidden="true"
              >
                <p className="font-bold">
                  {hourRange(tip.hour)}
                  {tip.current ? ' · so far' : ''}
                </p>
                <p className="mt-0.5 font-mono text-sm">{formatINR(tip.amount)}</p>
                <p className="text-white/80">
                  {tip.count} {tip.count === 1 ? 'payment' : 'payments'} · {formatINR(tip.tips)} tips
                </p>
              </div>
            )}
          </div>
        </div>

        {/* x axis */}
        <div className="ml-12 flex gap-0.5 pt-2" aria-hidden="true">
          {series.map((d, i) => {
            const fromEnd = n - 1 - i
            const thin = n > 7 && fromEnd % 2 === 1
            return (
              <span
                key={d.hour}
                className={`min-w-0 flex-1 text-center font-mono text-[10px] leading-tight whitespace-nowrap ${d.current ? 'font-bold text-ink-900' : 'text-ink-500'} ${thin ? '@max-md:invisible' : ''}`}
              >
                {hourLabel(d.hour)}
                {d.current && <span className="block font-sans font-bold text-tomato-700">now</span>}
              </span>
            )
          })}
        </div>
      </div>

      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-700" aria-hidden="true">
        <li className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-ocean-500" />
          Earlier hours
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-tomato-600" />
          This hour, so far
        </li>
        <li className="text-ink-500">Hover or focus a column for details</li>
      </ul>
    </figure>
  )
}
