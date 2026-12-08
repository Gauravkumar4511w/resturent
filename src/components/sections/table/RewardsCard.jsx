// Loyalty demo: balance, tonight's earnings, progress along the reward
// ladder, and Redeem buttons that appear as each reward unlocks.
// Redeeming spends the reward's points; a redeemed reward stays marked
// "Added to your next order" even once the balance drops below it.

import { useState } from 'react'
import { Check, Coins, Gift, Lock, RotateCcw, Sparkles } from 'lucide-react'
import { prefersReducedMotion, useCountUp, usePop } from '../../../lib/motion.js'
import { formatINR } from '../../../data/menu.js'
import { ORDER_ID, ORDER_SUBTOTAL, TABLE } from '../../../data/table.js'
import Burst from './Burst.jsx'
import { EARN_RULE, REWARDS, START_BALANCE, TONIGHT_POINTS, TOP_POINTS, fmtPoints, newlyUnlocked, nextRewardFor } from './loyalty.js'

const pct = (points) => `${Math.min(100, (points / TOP_POINTS) * 100)}%`

function RewardRow({ reward, shown, redeemed, onRedeem }) {
  // A redeemed reward keeps its "Added" state; the rest follow the (animated) balance.
  const unlocked = redeemed || shown >= reward.points
  return (
    <li
      className={`flex items-center gap-3 rounded-2xl p-3 ring-1 transition-colors duration-500 ${
        unlocked ? 'bg-basil-50 ring-basil-100' : 'bg-white ring-line'
      }`}
    >
      <span
        className={`grid size-11 shrink-0 place-items-center rounded-xl text-xl transition ${
          unlocked ? 'bg-white shadow-soft' : 'bg-paper-2 opacity-60 grayscale'
        }`}
        aria-hidden="true"
      >
        {reward.emoji}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-ink-900">{reward.label}</p>
        <p className={`text-xs font-semibold ${redeemed ? 'text-basil-700' : 'text-ink-500'}`}>
          {redeemed ? (
            'Added to your next order'
          ) : (
            <>
              <span className="mono">{fmtPoints(reward.points)}</span> points
            </>
          )}
        </p>
      </div>
      {unlocked ? (
        <button
          type="button"
          onClick={redeemed ? undefined : onRedeem}
          aria-disabled={redeemed || undefined}
          className={`chip shrink-0 animate-pop-in py-1.5 font-bold transition ${
            redeemed
              ? 'cursor-default bg-white text-basil-700 ring-1 ring-basil-200'
              : 'cursor-pointer bg-basil-600 text-white shadow-soft hover:bg-basil-700'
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
        <span className="chip chip-neutral shrink-0">
          <Lock className="size-3" aria-hidden="true" />
          <span className="mono">{fmtPoints(reward.points - shown)}</span> to go
        </span>
      )}
    </li>
  )
}

export default function RewardsCard() {
  const [balance, setBalance] = useState(START_BALANCE)
  const [redeemed, setRedeemed] = useState({})
  const [burstKey, setBurstKey] = useState(0)
  const [message, setMessage] = useState('')
  const [reduced] = useState(prefersReducedMotion)

  const [added, setAdded] = useState(false)

  const shown = useCountUp(balance, 1100)
  const popRef = usePop(burstKey)
  const next = nextRewardFor(shown, redeemed)
  const nextExact = nextRewardFor(balance, redeemed)

  function addMeal() {
    if (added) return
    const after = START_BALANCE + TONIGHT_POINTS
    const unlocked = newlyUnlocked(START_BALANCE, after)
    setBalance(after)
    setAdded(true)
    setBurstKey((k) => k + 1)
    setMessage(
      `${TONIGHT_POINTS} points added. New balance ${fmtPoints(after)} points.` +
        (unlocked.length ? ` Unlocked: ${unlocked.map((r) => r.label).join(', ')}.` : ''),
    )
  }

  function redeem(reward) {
    if (redeemed[reward.points] || balance < reward.points) return
    const after = balance - reward.points
    setBalance(after)
    setRedeemed((r) => ({ ...r, [reward.points]: true }))
    setMessage(
      `${reward.label} added to your next order. ${fmtPoints(reward.points)} points used, ${fmtPoints(after)} points left.`,
    )
  }

  function replay() {
    setBalance(START_BALANCE)
    setAdded(false)
    setRedeemed({})
    setMessage(`Demo reset. Balance back to ${fmtPoints(START_BALANCE)} points.`)
  }

  return (
    <div className="relative mx-auto w-full max-w-[460px]">
      <div className="card p-2.5 sm:p-3">
        {/* Member panel */}
        <div className="relative overflow-hidden rounded-[1.35rem] bg-saffron-100 p-5 sm:p-6">
          <div className="dot-grid absolute inset-0" aria-hidden="true" />
          <div className="absolute -right-12 -bottom-20 size-56 rounded-full bg-saffron-200/80" aria-hidden="true" />
          <div className="absolute -right-4 -bottom-8 size-28 rounded-full bg-saffron-300/50" aria-hidden="true" />
          <div className="relative">
            <p className="eyebrow text-saffron-700">
              <Gift className="size-4" aria-hidden="true" />
              Spice Route Rewards
            </p>
            <p className="mt-6 text-xs font-bold text-ink-700">Your points</p>
            <p className="mt-1 flex items-baseline gap-2">
              <span ref={popRef} className="mono inline-block origin-left text-5xl leading-none font-bold tracking-tight text-ink-900">
                {fmtPoints(shown)}
              </span>
              <span className="text-sm font-bold text-ink-700">pts</span>
            </p>
            <p className="mt-4 text-xs font-semibold text-ink-700">Linked to your phone number. No card to carry.</p>
          </div>
        </div>

        <div className="px-2.5 pt-6 pb-2.5 sm:px-3">
          {/* Progress along the reward ladder */}
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm font-bold text-ink-900">{next ? `Next: ${next.label}` : 'Every reward unlocked'}</p>
            <p className="mono shrink-0 text-xs font-semibold text-ink-500">
              {fmtPoints(shown)} / {fmtPoints(next ? next.points : TOP_POINTS)}
            </p>
          </div>
          <div
            role="progressbar"
            aria-label="Points toward rewards"
            aria-valuemin={0}
            aria-valuemax={TOP_POINTS}
            aria-valuenow={balance}
            aria-valuetext={
              nextExact
                ? `${fmtPoints(balance)} points, ${fmtPoints(nextExact.points - balance)} to ${nextExact.label}`
                : `${fmtPoints(balance)} points, every reward unlocked`
            }
            className="relative mt-3 h-3 rounded-full bg-paper-2 ring-1 ring-line"
          >
            <div className="h-full rounded-full bg-linear-to-r from-saffron-400 to-tomato-500" style={{ width: pct(shown) }} />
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
                className={`mono absolute text-[10px] font-semibold text-ink-500 ${i === REWARDS.length - 1 ? '-translate-x-full' : '-translate-x-1/2'}`}
                style={{ left: pct(r.points) }}
              >
                {fmtPoints(r.points)}
              </span>
            ))}
          </div>
          <p className="mt-2 text-sm text-ink-700">
            {next ? (
              <>
                <span className="mono font-bold text-ink-900">{fmtPoints(next.points - shown)}</span> points to go for{' '}
                <span className="font-bold text-ink-900">{next.label}</span>
              </>
            ) : (
              'You have unlocked every reward.'
            )}
          </p>

          {/* Tonight's meal */}
          <div className="well mt-6 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-bold text-ink-900">Tonight’s meal</p>
                <p className="text-xs text-ink-500">
                  Order {ORDER_ID} · {TABLE.label}
                </p>
              </div>
              <p className="mono shrink-0 text-lg font-bold text-saffron-700">
                +{TONIGHT_POINTS}
                <span className="ml-1 text-xs">pts</span>
              </p>
            </div>
            <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-700">
              <span className="chip bg-white px-2.5 font-bold text-saffron-700 ring-1 ring-saffron-200">
                <Coins className="size-3.5" aria-hidden="true" />
                {EARN_RULE}
              </span>
              <span className="mono">
                {formatINR(ORDER_SUBTOTAL)} → {TONIGHT_POINTS} pts
              </span>
            </p>
            {added ? (
              <button
                type="button"
                aria-disabled="true"
                className="mt-4 inline-flex w-full cursor-default items-center justify-center gap-2 rounded-full bg-basil-50 px-6 py-3 text-sm font-bold text-basil-700 ring-1 ring-basil-200"
              >
                <Check className="size-4" strokeWidth={3} aria-hidden="true" />
                Added to your points
              </button>
            ) : (
              <button type="button" onClick={addMeal} className="btn-primary mt-4 w-full">
                <Sparkles className="size-4" aria-hidden="true" />
                Add tonight’s meal
              </button>
            )}
          </div>

          {/* Reward ladder */}
          <div className="mt-6 flex items-center justify-between gap-3">
            <h3 className="text-xs font-extrabold tracking-wider text-ink-900 uppercase">Rewards</h3>
            <button
              type="button"
              onClick={added ? replay : undefined}
              aria-disabled={!added || undefined}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2 py-1 text-xs font-bold text-ink-700 transition hover:bg-paper-2 aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Replay
            </button>
          </div>
          <ol className="mt-3 space-y-2">
            {REWARDS.map((r) => (
              <RewardRow key={r.points} reward={r} shown={shown} redeemed={!!redeemed[r.points]} onRedeem={() => redeem(r)} />
            ))}
          </ol>

          <p className="sr-only" aria-live="polite">
            {message}
          </p>
        </div>
      </div>

      {/* Rubber stamp + confetti when tonight's points land */}
      {added && (
        <div className="pointer-events-none absolute -top-4 -right-1 sm:-right-5" aria-hidden="true">
          <div className="grid size-[88px] rotate-[-12deg] animate-pop-in place-items-center rounded-full bg-white/90 shadow-soft ring-2 ring-tomato-600">
            <div className="grid size-[76px] place-items-center rounded-full border border-dashed border-tomato-600 text-center">
              <span>
                <span className="mono block text-xl leading-none font-bold text-tomato-700">+{TONIGHT_POINTS}</span>
                <span className="mt-1 block text-[9px] font-extrabold tracking-[0.18em] text-tomato-700 uppercase">Tonight</span>
              </span>
            </div>
          </div>
          {!reduced && burstKey > 0 && <Burst key={burstKey} />}
        </div>
      )}
    </div>
  )
}
