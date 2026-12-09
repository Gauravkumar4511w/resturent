import { Check, ChefHat } from 'lucide-react'
import { ORDER_ID, TABLE } from '../../../data/table.js'
import { ORDER_TOTAL_S, clock, spokenLeft } from './gameData.js'

/**
 * "Food ready in mm:ss" on top of the game room, so the games read as something
 * to do while the kitchen cooks. `left` is seconds to go (ticked by the room).
 * With reduced motion the room steps it once a minute and it shows whole minutes.
 * A persistent live region says when the food is ready.
 */
export default function WaitBar({ left, reduce }) {
  const ready = left <= 0
  const pct = Math.min(100, ((ORDER_TOTAL_S - left) / ORDER_TOTAL_S) * 100)
  const time = reduce ? `${Math.ceil(left / 60)} min` : clock(left)

  return (
    <div className="mx-3 mt-3">
      <p className="sr-only" aria-live="polite">
        {ready ? `Your food is ready and on its way to ${TABLE.label}. Your game scores are saved.` : ''}
      </p>
      {ready ? (
        <div className="flex items-center gap-3 rounded-2xl bg-basil-50 p-3 ring-1 ring-basil-200 motion-safe:animate-pop-in">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-linear-to-b from-basil-500 to-basil-700 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_3px_0_#134a2a]">
            <Check className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-ink-900">Your food is ready!</p>
            <p className="text-[11px] leading-snug font-semibold text-basil-700">
              On its way to {TABLE.label}. Scores are saved, finish your round.
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-saffron-50 p-3 ring-1 ring-saffron-200">
          <div className="flex items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-linear-to-b from-saffron-300 to-saffron-400 text-ink-900 shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_3px_0_var(--color-saffron-500)]">
              <ChefHat className="size-5" aria-hidden="true" />
            </span>
            <p className="min-w-0 flex-1 leading-tight">
              <span className="block text-[11px] font-semibold text-ink-700">Your food is ready in</span>
              <span role="timer" aria-label={reduce ? `${Math.ceil(left / 60)} minutes` : spokenLeft(left)} className="gmono block text-xl font-bold text-ink-900">
                {time}
              </span>
            </p>
            <span className="flex shrink-0 flex-col items-end gap-1">
              <span className="pill bg-white px-2.5 py-0.5 text-[11px] text-saffron-700 ring-1 ring-saffron-200">
                <span className="size-1.5 rounded-full bg-saffron-500 motion-safe:animate-pulse" aria-hidden="true" />
                Cooking
              </span>
              <span className="gmono text-[10px] font-semibold text-ink-700">{ORDER_ID}</span>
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
      )}
    </div>
  )
}
