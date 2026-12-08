// Inline-SVG charts for the operations dashboard (no chart library).
import { formatINR } from '../../../data/menu.js'

const hourLabel = (h) => `${h % 12 === 0 ? 12 : h % 12}${h < 12 ? 'a' : 'p'}`
const hourLong = (h) => `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? 'AM' : 'PM'}`
const kLabel = (v) => `₹${Math.round(v / 1000)}k`

/** Revenue by hour: solid ember bars for actuals, dashed outlines for the forecast. */
export function RevenueByHour({ hours, actual, forecast, nowHour }) {
  const values = hours.map((h) => actual[h] ?? forecast[h] ?? 0)
  const max = Math.ceil((Math.max(...values, 1) * 1.12) / 2000) * 2000
  const W = hours.length * 10
  const H = 100
  const nowIdx = hours.indexOf(nowHour)
  const nowVal = actual[nowHour] ?? 0
  const past = hours.filter((h) => actual[h] != null && h !== nowHour)
  const peak = past.reduce((best, h) => (actual[h] > (actual[best] ?? -1) ? h : best), past[0])
  const future = hours.filter((h) => actual[h] == null && forecast[h] != null)
  const summary = `Revenue by hour today. Peak so far ${hourLong(peak)} at ${formatINR(actual[peak] ?? 0)}. Current hour, ${hourLong(
    nowHour,
  )}, ${formatINR(nowVal)} and counting. Forecast: ${future.map((h) => `${hourLong(h)} ${formatINR(forecast[h])}`).join(', ')}.`

  return (
    <div className="pt-6">
      <div className="relative h-36 sm:h-40">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={summary}
          className="absolute inset-0 block size-full overflow-visible"
        >
          {[0.25, 0.5, 0.75, 1].map((f) => (
            <line
              key={f}
              x1="0"
              x2={W}
              y1={H - f * H}
              y2={H - f * H}
              className="stroke-char-900/10"
              strokeDasharray="2 3"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <line x1="0" x2={W} y1={H} y2={H} className="stroke-char-900/25" vectorEffect="non-scaling-stroke" />
          {hours.map((h, i) => {
            const bh = (values[i] / max) * H
            const x = i * 10 + 1.6
            return actual[h] != null ? (
              <rect
                key={h}
                x={x}
                y={H - bh}
                width="6.8"
                height={bh}
                className={h === nowHour ? 'fill-ember-600' : 'fill-ember-500'}
              />
            ) : (
              <rect
                key={h}
                x={x}
                y={H - bh}
                width="6.8"
                height={bh}
                className="fill-char-900/[0.04] stroke-char-900/35"
                strokeDasharray="3 2"
                vectorEffect="non-scaling-stroke"
              />
            )
          })}
        </svg>
        {/* axis + value labels live in HTML so they stay crisp at any width */}
        {[0.5, 1].map((f) => (
          <span
            key={f}
            aria-hidden="true"
            className="mono pointer-events-none absolute right-0 -translate-y-full pb-0.5 text-[9px] text-char-500"
            style={{ top: `${(1 - f) * 100}%` }}
          >
            {kLabel(max * f)}
          </span>
        ))}
        {nowIdx >= 0 && (
          <span
            aria-hidden="true"
            className="mono pointer-events-none absolute -translate-x-1/2 rounded-md bg-char-900 px-1.5 py-0.5 text-[10px] font-bold whitespace-nowrap text-cream-50 shadow"
            style={{ left: `${((nowIdx + 0.5) / hours.length) * 100}%`, bottom: `calc(${(nowVal / max) * 100}% + 6px)` }}
          >
            {formatINR(nowVal)}
          </span>
        )}
      </div>
      <div
        aria-hidden="true"
        className="mono mt-1.5 grid text-center text-[9px] text-char-500 sm:text-[10px]"
        style={{ gridTemplateColumns: `repeat(${hours.length}, minmax(0, 1fr))` }}
      >
        {hours.map((h) => (
          <span key={h} className={h === nowHour ? 'font-bold text-ember-700' : ''}>
            {hourLabel(h)}
          </span>
        ))}
      </div>
    </div>
  )
}

/** Mini floor heatmap: each table tinted by tonight's spend; free tables dashed. */
export function FloorHeatmap({ tables, highlight }) {
  const cols = 4
  const cw = 40
  const ch = 30
  const gap = 5
  const rows = Math.ceil(tables.length / cols)
  const W = cols * cw + (cols - 1) * gap
  const H = rows * ch + (rows - 1) * gap
  const occupied = tables.filter((t) => t.occupied)
  const free = tables.filter((t) => !t.occupied)
  const top = [...occupied].sort((a, b) => b.spend - a.spend).slice(0, 3)
  const summary = `Floor heatmap: ${occupied.length} of ${tables.length} tables occupied. Highest spend ${top
    .map((t) => `${t.id} ${formatINR(t.spend)}`)
    .join(', ')}. Free: ${free.map((t) => t.id).join(', ') || 'none'}.`

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={summary} className="block h-auto w-full">
      {tables.map((t, i) => {
        const x = (i % cols) * (cw + gap)
        const y = Math.floor(i / cols) * (ch + gap)
        const heat = t.occupied ? Math.min(1, 0.25 + t.spend / 4200) : 0
        const dark = heat > 0.6
        return (
          <g key={t.id}>
            {t.occupied ? (
              <rect
                x={x}
                y={y}
                width={cw}
                height={ch}
                rx="5"
                className="fill-ember-500"
                fillOpacity={heat}
              />
            ) : (
              <rect
                x={x + 0.5}
                y={y + 0.5}
                width={cw - 1}
                height={ch - 1}
                rx="5"
                className="fill-none stroke-char-900/30"
                strokeDasharray="3 2"
              />
            )}
            {t.id === highlight && (
              <rect x={x + 0.75} y={y + 0.75} width={cw - 1.5} height={ch - 1.5} rx="5" className="fill-none stroke-char-900" strokeWidth="1.5" />
            )}
            <text
              x={x + cw / 2}
              y={y + ch / 2}
              textAnchor="middle"
              dominantBaseline="central"
              className={`font-mono text-[10px] font-bold ${t.occupied ? (dark ? 'fill-cream-50' : 'fill-char-900') : 'fill-char-500'}`}
            >
              {t.id}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
