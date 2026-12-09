// The guest's rewards card: balance, progress along the reward ladder, the
// "earn" action for tonight's meal and the rewards themselves. Unlocked
// rewards extrude out of the card toward you (CSS 3D, inside the parent
// <Tilt>). Pure view — state lives in Loyalty.

import { Check, Coins, Gift, Lock, RotateCcw, Sparkles } from 'lucide-react'
import { formatINR } from '../../../data/menu.js'
import { ORDER_ID, ORDER_SUBTOTAL, TABLE } from '../../../data/table.js'
import { EARN_RULE, MEAL_POINTS, REWARDS, TOP_POINTS, canEarn, fmtPoints, nextRewardFor } from './loyalty.js'

const pct = (points) => `${Math.min(100, (points / TOP_POINTS) * 100)}%`

function RewardRow({ reward, shown, redeemed, onRedeem }) {
  // A redeemed reward keeps its "Added" state; the rest follow the (animated) balance.
  const unlocked = redeemed || shown >= reward.points
  return (
    <li
      className={`flex items-center gap-3 rounded-2xl p-2.5 pr-3 ring-1 transition-[transform,background-color,box-shadow] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${
        unlocked ? 'bg-basil-50 shadow-float ring-basil-200' : 'bg-white ring-line'
      }`}
      style={{ transform: `translateZ(${unlocked ? 28 : 0}px)` }}
    >
      <span
        className={`grid size-10 shrink-0 place-items-center rounded-xl text-xl transition ${
          unlocked ? 'bg-white shadow-clay' : 'bg-canvas-2 opacity-60 grayscale'
        }`}
        aria-hidden="true"
      >
        {reward.emoji}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm leading-tight font-bold text-ink-900">{reward.label}</p>
        <p className={`mt-0.5 text-xs font-semibold ${redeemed ? 'text-basil-700' : 'text-ink-500'}`}>
          {redeemed ? (
            'Added to your next order'
          ) : (
            <>
              <span className="gmono">{fmtPoints(reward.points)}</span> points
            </>
          )}
        </p>
      </div>
      {unlocked ? (
        <button
          type="button"
          onClick={redeemed ? undefined : onRedeem}
          aria-disabled={redeemed || undefined}
          className={`pill shrink-0 animate-pop-in py-1.5 font-bold transition ${
            redeemed
              ? 'cursor-default bg-white text-basil-700 ring-1 ring-basil-200'
              : 'cursor-pointer bg-basil-600 text-white shadow-[0_3px_0_#164f2e] hover:bg-basil-700 active:translate-y-0.5 active:shadow-none'
          }`}
        >
          {redeemed ? (
            <>
              <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
              Added
            </>
          ) : (
            'Redeem'
          )}
          <span className="sr-only"> {reward.label}</span>
        </button>
      ) : (
        <span className="pill shrink-0 bg-canvas-2 px-2.5 text-ink-700 ring-1 ring-line">
          <Lock className="size-3" aria-hidden="true" />
          <span className="gmono">{fmtPoints(reward.points - shown)}</span> to go
        </span>
      )}
    </li>
  )
}

export default function RewardsCard({ balance, shown, meals, redeemed, popRef, onEarn, onRedeem, onReset }) {
  const next = nextRewardFor(shown, redeemed)
  const nextExact = nextRewardFor(balance, redeemed)
  const maxed = !canEarn(balance, redeemed)
  const allRedeemed = REWARDS.every((r) => redeemed[r.points])
  const changed = meals > 0 || Object.keys(redeemed).length > 0

  return (
    <div className="clay relative w-full p-2.5 transform-3d">
      {/* Member panel */}
      <div className="relative overflow-hidden rounded-[1.4rem] bg-linear-to-br from-saffron-200 via-saffron-100 to-saffron-50 p-5">
        <div className="absolute -right-10 -bottom-16 size-44 rounded-full bg-saffron-300/50" aria-hidden="true" />
        <div className="absolute -right-2 -bottom-6 size-20 rounded-full bg-saffron-400/30" aria-hidden="true" />
        <div className="relative">
          <p className="flex items-center gap-2 font-gmono text-[11px] font-semibold tracking-[0.14em] text-saffron-700 uppercase">
            <Gift className="size-3.5" aria-hidden="true" />
            Spice Route Rewards
          </p>
          <p className="mt-4 text-xs font-bold text-ink-700">Your points</p>
          <p className="mt-1 flex items-baseline gap-2">
            <span ref={popRef} className="gmono inline-block origin-left text-[2.8rem] leading-none font-extrabold tracking-tight text-ink-900">
              {fmtPoints(shown)}
            </span>
            <span className="text-sm font-bold text-ink-700">pts</span>
          </p>
          <p className="mt-3 text-xs font-semibold text-ink-700">Linked to your phone number. No card to carry.</p>
        </div>
      </div>

      <div className="px-2 pt-5 pb-2 transform-3d sm:px-2.5">
        {/* Progress along the reward ladder */}
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-sm font-bold text-ink-900">{next ? `Next: ${next.label}` : 'Every reward unlocked'}</p>
          <p className="gmono shrink-0 text-xs font-semibold text-ink-500">
            {fmtPoints(shown)} / {fmtPoints(next ? next.points : TOP_POINTS)}
          </p>
        </div>
        <div
          role="progressbar"
          aria-label="Points toward rewards"
          aria-valuemin={0}
          aria-valuemax={TOP_POINTS}
          aria-valuenow={Math.min(balance, TOP_POINTS)}
          aria-valuetext={
            nextExact
              ? `${fmtPoints(balance)} points, ${fmtPoints(nextExact.points - balance)} to ${nextExact.label}`
              : `${fmtPoints(balance)} points, every reward unlocked`
          }
          className="relative mt-3 h-3.5 rounded-full bg-canvas-2 shadow-[inset_0_1px_3px_rgb(29_25_21/0.14)] ring-1 ring-line"
        >
          <div
            className="relative h-full overflow-hidden rounded-full bg-linear-to-r from-saffron-400 to-tomato-500 shadow-[inset_0_-2px_0_rgb(0_0_0/0.12)]"
            style={{ width: pct(shown) }}
          >
            <span aria-hidden="true" className="absolute inset-x-1 top-0.5 h-1 rounded-full bg-white/40" />
          </div>
          {REWARDS.map((r, i) => (
            <span
              key={r.points}
              aria-hidden="true"
              className={`absolute top-1/2 size-4 -translate-y-1/2 rounded-full ring-[3px] ring-white transition-colors duration-300 ${
                i === REWARDS.length - 1 ? '-translate-x-full' : '-translate-x-1/2'
              } ${redeemed[r.points] ? 'bg-basil-500' : shown >= r.points ? 'bg-tomato-500' : 'bg-line-strong'}`}
              style={{ left: pct(r.points) }}
            />
          ))}
        </div>
        <div className="relative mt-2 h-4" aria-hidden="true">
          {REWARDS.map((r, i) => (
            <span
              key={r.points}
              className={`gmono absolute text-[10px] font-semibold text-ink-500 ${i === REWARDS.length - 1 ? '-translate-x-full' : '-translate-x-1/2'}`}
              style={{ left: pct(r.points) }}
            >
              {r.emoji} {fmtPoints(r.points)}
            </span>
          ))}
        </div>
        <p className="mt-2 text-sm text-ink-700">
          {next ? (
            <>
              <span className="gmono font-bold text-ink-900">{fmtPoints(next.points - shown)}</span> points to go for{' '}
              <span className="font-bold text-ink-900">{next.label}</span>
            </>
          ) : (
            'You have unlocked every reward.'
          )}
        </p>

        {/* Earn: tonight's meal (and, to see the whole ladder, more dinners like it) */}
        <div className="mt-5 rounded-2xl bg-canvas p-4 ring-1 ring-line">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-bold text-ink-900">{meals === 0 ? 'Tonight’s meal' : 'Another dinner like tonight’s'}</p>
              <p className="text-xs text-ink-500">
                Order {ORDER_ID} · {TABLE.label}
              </p>
            </div>
            <p className="gmono shrink-0 text-lg font-bold text-saffron-700">
              +{MEAL_POINTS}
              <span className="ml-1 text-xs">pts</span>
            </p>
          </div>
          <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-ink-700">
            <span className="pill bg-white px-2.5 font-bold text-saffron-700 ring-1 ring-saffron-200">
              <Coins className="size-3.5" aria-hidden="true" />
              {EARN_RULE}
            </span>
            <span className="gmono">
              {formatINR(ORDER_SUBTOTAL)} → {MEAL_POINTS} pts
            </span>
          </p>
          <button
            type="button"
            onClick={maxed ? undefined : onEarn}
            aria-disabled={maxed || undefined}
            className="btn-clay mt-4 mb-1 w-full aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
          >
            <Sparkles className="size-4" aria-hidden="true" />
            {maxed ? (allRedeemed ? 'Every reward redeemed' : 'Every reward unlocked') : meals === 0 ? 'Finish tonight’s meal' : 'Add another visit'}
          </button>
          {meals > 0 && (
            <p className="mt-2 text-center text-[11px] font-semibold text-ink-700">
              {meals === 1 ? 'Tonight’s points are in.' : `${meals} dinners counted.`} Points land when the bill is paid.
            </p>
          )}
        </div>

        {/* Reward ladder */}
        <div className="mt-5 flex items-center justify-between gap-3">
          <h3 className="text-xs font-extrabold tracking-wider text-ink-900 uppercase">Rewards</h3>
          <button
            type="button"
            onClick={changed ? onReset : undefined}
            aria-disabled={!changed || undefined}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold text-ink-700 ring-1 ring-line transition hover:bg-canvas-2 aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>
        <ol className="mt-3 space-y-2.5 transform-3d">
          {REWARDS.map((r) => (
            <RewardRow key={r.points} reward={r} shown={shown} redeemed={!!redeemed[r.points]} onRedeem={() => onRedeem(r)} />
          ))}
        </ol>
      </div>
    </div>
  )
}
