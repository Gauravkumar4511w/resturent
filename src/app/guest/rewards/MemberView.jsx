import { useEffect, useId, useRef, useState } from 'react'
import { ArrowRight, Clock, Coins, Gift, LogOut, ReceiptText } from 'lucide-react'
import { useStore } from '../../store/store.js'
import { redeemReward } from '../../store/actions.js'
import { sessionBill } from '../../store/selectors.js'
import { formatINR } from '../../../data/menu.js'
import { prefersReducedMotion, useCountUp, usePop } from '../../../lib/motion.js'
import { toast } from '../../ui/toast.js'
import { useGuest } from '../guestContext.js'
import Burst from './Burst.jsx'
import { History, LadderProgress, RewardRow } from './RewardParts.jsx'
import { EARN_RULE, REWARDS, fmtPoints, pointsFor, rewardCartLine, rewardDish } from './rewardsModel.js'

/** Logged-in rewards view: balance, tonight's points, ladder, history. */
export default function MemberView({ member, focusHeading, onLogout }) {
  const { sessionId, table, cart, addToCart, setTab } = useGuest()
  const payments = useStore((s) => s.payments)
  const bill = useStore((s) => sessionBill(s, sessionId))
  const headingId = useId()
  const headingRef = useRef(null)
  const [reduced] = useState(prefersReducedMotion)
  const [live, setLive] = useState('')

  const points = member.points
  const shown = useCountUp(points, 900)
  const popRef = usePop(points)

  useEffect(() => {
    if (focusHeading) headingRef.current?.focus()
  }, [focusHeading])

  // Celebrate points that arrive from a payment (possibly confirmed in another tab).
  const prevPoints = useRef(points)
  const [gain, setGain] = useState(null) // { delta, key }
  useEffect(() => {
    const before = prevPoints.current
    prevPoints.current = points
    if (points > before) {
      const delta = points - before
      setGain((g) => ({ delta, key: (g?.key ?? 0) + 1 }))
      setLive(`${fmtPoints(delta)} points added. Your balance is ${fmtPoints(points)} points.`)
    }
  }, [points])
  useEffect(() => {
    if (!gain) return
    const t = setTimeout(() => setGain(null), 4500)
    return () => clearTimeout(t)
  }, [gain])

  // Tonight at this table.
  const paidRef = (h) => /^Paid (P\d+)$/.exec(h.reason)?.[1]
  const earnedTonight = member.history
    .filter((h) => h.delta > 0 && payments[paidRef(h)]?.sessionId === sessionId)
    .reduce((sum, h) => sum + h.delta, 0)
  const pendingPts = bill.payments
    .filter((p) => p.memberId === member.id && p.status === 'pending')
    .reduce((sum, p) => sum + pointsFor(p.amount), 0)
  const estimate = pointsFor(bill.remaining)

  function redeem(reward) {
    if (!rewardDish(reward)) return
    const ok = redeemReward(member.id, { points: reward.points, label: reward.label })
    if (!ok) {
      toast('Not enough points for that yet.', { tone: 'warning' })
      return
    }
    addToCart(rewardCartLine(reward, member.id))
    toast(`${reward.label} is in your order. Place it from the cart.`, { tone: 'success' })
    setTab('menu')
  }

  return (
    <div className="space-y-4">
      {/* Member card */}
      <section aria-labelledby={headingId} className="card relative p-2.5">
        <div className="relative overflow-hidden rounded-[1.35rem] bg-saffron-100 p-5">
          <div className="dot-grid absolute inset-0" aria-hidden="true" />
          <div className="absolute -right-12 -bottom-20 size-56 rounded-full bg-saffron-200/80" aria-hidden="true" />
          <div className="absolute -right-4 -bottom-8 size-28 rounded-full bg-saffron-300/50" aria-hidden="true" />
          <div className="relative">
            <p className="eyebrow text-saffron-700">
              <Gift className="size-4" aria-hidden="true" />
              Spice Route Rewards
            </p>
            <h2 ref={headingRef} id={headingId} tabIndex={-1} className="mt-3 truncate text-base font-extrabold text-ink-900 outline-none">
              {member.name}
              <span className="sr-only">, rewards balance</span>
            </h2>
            <p className="mono text-xs font-semibold text-ink-700">{member.phone}</p>
            <p className="mt-4 text-xs font-bold text-ink-700">Your points</p>
            <p className="mt-1 flex items-baseline gap-2">
              <span ref={popRef} className="mono inline-block origin-left text-5xl leading-none font-bold tracking-tight text-ink-900">
                {fmtPoints(shown)}
              </span>
              <span className="text-sm font-bold text-ink-700">pts</span>
              {gain && (
                <span key={gain.key} className="mono animate-pop-in rounded-full bg-basil-600 px-2 py-0.5 text-xs font-bold text-white">
                  +{fmtPoints(gain.delta)}
                </span>
              )}
            </p>
            <p className="mt-4 inline-flex max-w-full items-start gap-1.5 rounded-2xl bg-white/80 px-3 py-1.5 text-xs leading-snug font-bold text-saffron-700 ring-1 ring-saffron-200">
              <Coins className="mt-px size-3.5 shrink-0" aria-hidden="true" />
              {EARN_RULE}
            </p>
          </div>
          {gain && !reduced && (
            <span className="pointer-events-none absolute top-[58%] left-24" aria-hidden="true">
              <Burst key={gain.key} />
            </span>
          )}
        </div>
        <div className="px-2.5 pt-5 pb-2.5">
          <LadderProgress points={points} shown={shown} />
        </div>
      </section>

      {/* Tonight */}
      <section aria-labelledby={`${headingId}-tonight`} className="card p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id={`${headingId}-tonight`} className="text-base font-extrabold text-ink-900">
              Tonight at Table {table.slice(1)}
            </h2>
            <p className="text-xs text-ink-500">Points land on this number when you pay on the Bill tab.</p>
          </div>
          {earnedTonight > 0 && (
            <span className="mono shrink-0 rounded-full bg-basil-50 px-2.5 py-1 text-xs font-bold text-basil-700 ring-1 ring-basil-200">
              +{fmtPoints(earnedTonight)} earned
            </span>
          )}
        </div>

        {bill.total > 0 ? (
          <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="well px-2 py-2.5">
              <dt className="text-[10px] font-bold tracking-wider text-ink-500 uppercase">Table bill</dt>
              <dd className="mono mt-0.5 text-sm font-bold text-ink-900">{formatINR(bill.total)}</dd>
            </div>
            <div className="well px-2 py-2.5">
              <dt className="text-[10px] font-bold tracking-wider text-ink-500 uppercase">To pay</dt>
              <dd className="mono mt-0.5 text-sm font-bold text-ink-900">{formatINR(bill.remaining)}</dd>
            </div>
            <div className="rounded-2xl bg-saffron-50 px-2 py-2.5 ring-1 ring-saffron-200">
              <dt className="text-[10px] font-bold tracking-wider text-saffron-700 uppercase">You’d earn</dt>
              <dd className="mono mt-0.5 text-sm font-bold text-ink-900">+{fmtPoints(estimate)}</dd>
            </div>
          </dl>
        ) : (
          <p className="well mt-3 px-3 py-3 text-xs text-ink-700">Nothing ordered yet. Order from the menu, then pay here to earn points.</p>
        )}

        <p className="mt-3 text-xs leading-relaxed text-ink-700">
          {bill.total > 0 && bill.remaining > 0
            ? `Pay the rest of the bill from this phone and you earn about ${fmtPoints(estimate)} points. Paying a share earns points on your share.`
            : bill.total > 0
              ? 'The table bill is covered. Points for payments made from this phone are already counted.'
              : 'Card, Apple Pay and Google Pay add points straight away.'}{' '}
          Cash and bank transfers count once staff confirm them.
        </p>

        {pendingPts > 0 && (
          <p className="mt-2 flex items-center gap-2 rounded-2xl bg-saffron-50 px-3 py-2 text-xs font-semibold text-ink-700 ring-1 ring-saffron-200">
            <Clock className="size-3.5 shrink-0 text-saffron-700" aria-hidden="true" />
            <span>
              <span className="mono font-bold text-ink-900">+{fmtPoints(pendingPts)}</span> points arrive when staff confirm your payment.
            </span>
          </p>
        )}

        {bill.remaining > 0 && (
          <button type="button" onClick={() => setTab('bill')} className="btn-ink mt-3 w-full">
            <ReceiptText className="size-4" aria-hidden="true" />
            Go to the bill
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        )}
      </section>

      {/* Reward ladder */}
      <section aria-labelledby={`${headingId}-rewards`} className="card p-4">
        <h2 id={`${headingId}-rewards`} className="text-base font-extrabold text-ink-900">
          Rewards
        </h2>
        <p className="text-xs text-ink-500">Redeemed dishes go into your cart at ₹0. Remove one from the cart and the points come back.</p>
        <ol className="mt-3 space-y-2">
          {REWARDS.map((r) => (
            <RewardRow
              key={r.points}
              reward={r}
              points={points}
              inCart={cart.some((l) => l.kind === 'reward' && l.reward === r.label)}
              onRedeem={() => redeem(r)}
              onViewCart={() => setTab('menu')}
            />
          ))}
        </ol>
      </section>

      {/* History */}
      <section aria-labelledby={`${headingId}-history`} className="card p-4">
        <h2 id={`${headingId}-history`} className="text-base font-extrabold text-ink-900">
          Points history
        </h2>
        <History history={member.history} payments={payments} />
      </section>

      <div className="flex flex-col items-center gap-1.5 pt-1 pb-2">
        <button type="button" onClick={onLogout} className="btn-secondary px-5 py-2.5">
          <LogOut className="size-4" aria-hidden="true" />
          Log out of rewards
        </button>
        <p className="text-xs text-ink-500">Your points stay on your number.</p>
      </div>

      <p className="sr-only" aria-live="polite">
        {live}
      </p>
    </div>
  )
}
