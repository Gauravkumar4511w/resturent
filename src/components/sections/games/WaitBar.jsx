import { useEffect, useState } from 'react'
import { ChefHat, Check } from 'lucide-react'
import { ORDER_ID, TABLE } from '../../../data/table.js'
import { prefersReducedMotion } from '../../../lib/motion.js'
import { ORDER_TOTAL_S, WAIT_START_S, clock } from './gameData.js'

/**
 * "Your food is ready in mm:ss" — sits on top of the game room so the games read
 * as something to do while the kitchen cooks. Ticks only while on screen; with
 * reduced motion it steps once a minute and shows whole minutes.
 */
export default function WaitBar({ running }) {
  const [left, setLeft] = useState(WAIT_START_S)
  const ready = left <= 0
  const reduce = prefersReducedMotion()

  useEffect(() => {
    if (!running || ready) return
    const step = reduce ? 60 : 1
    const t = setInterval(() => setLeft((s) => Math.max(0, s - step)), step * 1000)
    return () => clearInterval(t)
  }, [running, ready, reduce])

  const pct = Math.min(100, ((ORDER_TOTAL_S - left) / ORDER_TOTAL_S) * 100)
  const time = reduce ? `${Math.ceil(left / 60)} min` : clock(left)

  if (ready) {
    return (
      <div role="status" className="mx-3 mt-3 flex items-center gap-3 rounded-2xl bg-basil-50 p-3 ring-1 ring-basil-200">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-basil-600 text-white">
          <Check className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-extrabold text-ink-900">Your food is ready</p>
          <p className="text-[11px] font-semibold text-basil-700">On its way to {TABLE.label}. Scores are saved.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-3 mt-3 rounded-2xl bg-saffron-50 p-3 ring-1 ring-saffron-200">
      <div className="flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-saffron-300 text-ink-900">
          <ChefHat className="size-5" aria-hidden="true" />
        </span>
        <p className="min-w-0 flex-1 leading-tight">
          <span className="block text-[11px] font-semibold text-ink-700">Your food is ready in</span>
          <span role="timer" className="mono block text-xl font-bold text-ink-900">
            {time}
          </span>
        </p>
        <span className="flex shrink-0 flex-col items-end gap-1">
          <span className="chip bg-white px-2.5 py-0.5 text-[11px] text-saffron-700 ring-1 ring-saffron-200">
            <span className="size-1.5 rounded-full bg-saffron-500 motion-safe:animate-pulse" aria-hidden="true" />
            Cooking
          </span>
          <span className="mono text-[10px] font-semibold text-ink-500">{ORDER_ID}</span>
        </span>
      </div>
      <div
        className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-saffron-100"
        role="progressbar"
        aria-label="Order progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct)}
      >
        <div className="h-full rounded-full bg-saffron-400 transition-[width] duration-1000 ease-linear" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
