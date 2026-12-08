import { useId, useState } from 'react'
import { ChevronDown, Lock, Minus, Plus, ShoppingBag } from 'lucide-react'
import { useNow } from '../../ui/hooks.js'
import { REWARDS, TOP_POINTS, fmtPoints, historyText, historyWhen, ladderPct, nextReward, rewardDish } from './rewardsModel.js'

/** Progress along the whole reward ladder, with a marker per reward. */
export function LadderProgress({ points, shown }) {
  const next = nextReward(points)
  const nextShown = nextReward(shown)
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-bold text-ink-900">{nextShown ? `Next: ${nextShown.label}` : 'Every reward unlocked'}</p>
        <p className="mono shrink-0 text-xs font-semibold text-ink-500">
          {fmtPoints(shown)} / {fmtPoints(nextShown ? nextShown.points : TOP_POINTS)}
        </p>
      </div>
      <div
        role="progressbar"
        aria-label="Points toward rewards"
        aria-valuemin={0}
        aria-valuemax={TOP_POINTS}
        aria-valuenow={Math.min(points, TOP_POINTS)}
        aria-valuetext={next ? `${fmtPoints(points)} points, ${fmtPoints(next.points - points)} to ${next.label}` : `${fmtPoints(points)} points, every reward unlocked`}
        className="relative mt-3 h-3 rounded-full bg-paper-2 ring-1 ring-line"
      >
        <div className="h-full rounded-full bg-linear-to-r from-saffron-400 to-tomato-500" style={{ width: ladderPct(shown) }} />
        {REWARDS.map((r, i) => (
          <span
            key={r.points}
            aria-hidden="true"
            className={`absolute top-1/2 size-4 -translate-y-1/2 rounded-full ring-[3px] ring-white transition-colors duration-300 ${
              i === REWARDS.length - 1 ? '-translate-x-full' : '-translate-x-1/2'
            } ${shown >= r.points ? 'bg-tomato-500' : 'bg-line-strong'}`}
            style={{ left: ladderPct(r.points) }}
          />
        ))}
      </div>
      <div className="relative mt-2 h-4" aria-hidden="true">
        {REWARDS.map((r, i) => (
          <span
            key={r.points}
            className={`mono absolute text-[10px] font-semibold text-ink-500 ${i === REWARDS.length - 1 ? '-translate-x-full' : '-translate-x-1/2'}`}
            style={{ left: ladderPct(r.points) }}
          >
            {fmtPoints(r.points)}
          </span>
        ))}
      </div>
      <p className="mt-2 text-sm text-ink-700">
        {next ? (
          <>
            <span className="mono font-bold text-ink-900">{fmtPoints(next.points - points)}</span> points to go for{' '}
            <span className="font-bold text-ink-900">{next.label}</span>
          </>
        ) : (
          'You can redeem any reward.'
        )}
      </p>
    </div>
  )
}

/** One reward: locked ("N to go"), ready to redeem, or already in the cart. */
export function RewardRow({ reward, points, inCart, onRedeem, onViewCart }) {
  const dish = rewardDish(reward)
  const unlocked = points >= reward.points
  const canRedeem = unlocked && !!dish
  const sub = inCart ? (
    <span className="text-basil-700">In your cart · place it with your next order</span>
  ) : (
    <>
      <span className="mono">{fmtPoints(reward.points)}</span> points{dish ? ` · ${dish.name}` : ''}
    </>
  )

  return (
    <li className={`flex items-center gap-3 rounded-2xl p-3 ring-1 transition-colors duration-500 ${canRedeem || inCart ? 'bg-basil-50 ring-basil-100' : 'bg-white ring-line'}`}>
      <span
        className={`grid size-11 shrink-0 place-items-center rounded-xl text-xl transition ${canRedeem || inCart ? 'bg-white shadow-soft' : 'bg-paper-2 opacity-60 grayscale'}`}
        aria-hidden="true"
      >
        {reward.emoji}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-ink-900">{reward.label}</p>
        <p className="text-xs font-semibold text-ink-500">{sub}</p>
      </div>
      {inCart ? (
        <button
          type="button"
          onClick={onViewCart}
          className="chip shrink-0 cursor-pointer bg-white py-1.5 font-bold text-basil-700 ring-1 ring-basil-200 hover:bg-basil-100"
        >
          <ShoppingBag className="size-3.5" aria-hidden="true" />
          View<span className="sr-only"> cart with {reward.label}</span>
        </button>
      ) : canRedeem ? (
        <button
          type="button"
          onClick={onRedeem}
          className="chip shrink-0 animate-pop-in cursor-pointer bg-basil-600 py-1.5 font-bold text-white shadow-soft hover:bg-basil-700"
        >
          Redeem<span className="sr-only"> {reward.label} for {fmtPoints(reward.points)} points</span>
        </button>
      ) : unlocked ? null : (
        <span className="chip chip-neutral shrink-0">
          <Lock className="size-3" aria-hidden="true" />
          <span className="mono">{fmtPoints(reward.points - points)}</span> to go
        </span>
      )}
    </li>
  )
}

/** Points history, newest first (first 5, then "Show all"). */
export function History({ history, payments }) {
  const now = useNow(60_000)
  const listId = useId()
  const [all, setAll] = useState(false)
  const rows = [...history].reverse()
  const shown = all ? rows : rows.slice(0, 5)
  return (
    <div>
      <ul id={listId} className="divide-y divide-line">
        {shown.map((h, i) => {
          const plus = h.delta >= 0
          return (
            <li key={`${h.at}-${i}`} className="flex items-center gap-3 py-2.5">
              <span className={`grid size-8 shrink-0 place-items-center rounded-full ${plus ? 'bg-basil-50 text-basil-700' : 'bg-tomato-50 text-tomato-700'}`}>
                {plus ? <Plus className="size-4" aria-hidden="true" /> : <Minus className="size-4" aria-hidden="true" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-bold text-ink-900">{historyText(h, payments)}</span>
                <span className="block text-[11px] font-semibold text-ink-500">{historyWhen(h.at, now)}</span>
              </span>
              <span className={`mono shrink-0 text-sm font-bold ${plus ? 'text-basil-700' : 'text-tomato-700'}`}>
                {plus ? '+' : '−'}
                {fmtPoints(Math.abs(h.delta))}
                <span className="sr-only"> points</span>
              </span>
            </li>
          )
        })}
      </ul>
      {rows.length > 5 && (
        <button
          type="button"
          onClick={() => setAll((v) => !v)}
          aria-expanded={all}
          aria-controls={listId}
          className="mt-1 inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-xs font-bold text-ink-700 hover:bg-paper-2"
        >
          {all ? 'Show fewer' : `Show all ${rows.length}`}
          <ChevronDown className={`size-3.5 transition-transform ${all ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
