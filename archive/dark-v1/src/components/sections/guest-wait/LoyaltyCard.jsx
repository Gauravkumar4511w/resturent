import { Gift, Sparkles } from 'lucide-react'
import { useCountUp, usePop } from './motion.js'

const REWARDS = [
  { at: 1000, name: 'a free Masala Chai' },
  { at: 1500, name: 'a free Mango Lassi' },
  { at: 2000, name: '₹200 off your bill' },
  { at: 3000, name: 'a chef’s tasting for two' },
]

function rewardWindow(balance) {
  const next = REWARDS.find((r) => r.at > balance) ?? null
  const reached = REWARDS.filter((r) => r.at <= balance)
  const prevAt = reached.at(-1)?.at ?? 0
  return { next, prevAt, last: reached.at(-1) ?? null }
}

/** Loyalty balance, points earned this visit, progress to the next reward. */
export default function LoyaltyCard({ balance, visit, ledger, bump, className = '' }) {
  const shown = useCountUp(balance)
  const balanceRef = usePop(bump?.key)
  const { next, prevAt, last } = rewardWindow(balance)
  const pct = next ? Math.min(100, Math.round(((balance - prevAt) / (next.at - prevAt)) * 100)) : 100
  const justUnlocked = bump && last && balance - bump.n < last.at

  return (
    <article className={`card-dark relative flex h-full flex-col overflow-hidden p-6 ring-ember-500/20 ${className}`}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-20 size-56 rounded-full bg-ember-500/20 blur-3xl"
      />
      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-ember-500/15 text-ember-400 ring-1 ring-ember-500/30">
          <Gift className="size-5" aria-hidden="true" />
        </span>
        <span className="chip chip-ember">Spice Route Rewards</span>
      </div>

      <h3 className="h-card relative mt-5 text-cream-50">Points for every visit</h3>

      <div className="relative mt-4 flex flex-wrap items-end gap-x-2 gap-y-1">
        <p
          ref={balanceRef}
          className="mono origin-left text-5xl leading-none font-semibold text-cream-50 lg:text-4xl xl:text-5xl"
        >
          <span className="sr-only">Balance: </span>
          {shown.toLocaleString('en-IN')}
        </p>
        <span className="pb-0.5 text-sm font-semibold text-cream-200/60">pts</span>
      </div>
      <div className="relative mt-2 flex min-h-7 flex-wrap items-center gap-x-3 gap-y-1.5">
        <p className="text-sm text-cream-200/70">
          <span className="mono font-semibold text-ember-300">+{visit.toLocaleString('en-IN')}</span> this visit
        </p>
        {bump && (
          <span key={bump.key} className="chip animate-slide-in bg-ember-500 text-char-950" aria-hidden="true">
            <Sparkles className="size-3" /> +{bump.n}
          </span>
        )}
      </div>

      <div className="relative mt-5">
        <div className="flex items-baseline justify-between gap-3 text-xs">
          <span className="min-w-0 text-cream-200/70">
            {next ? (
              <>
                <span className="mono font-semibold text-cream-50">{(next.at - balance).toLocaleString('en-IN')}</span> pts
                to {next.name}
              </>
            ) : (
              'Top reward unlocked'
            )}
          </span>
          {next && <span className="mono shrink-0 text-cream-200/50">{next.at.toLocaleString('en-IN')}</span>}
        </div>
        <div
          role="progressbar"
          aria-label={next ? `Progress to ${next.name}` : 'Rewards progress'}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10"
        >
          <div
            className="h-full rounded-full bg-linear-to-r from-ember-600 to-ember-400 transition-[width] duration-700 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>
        {justUnlocked && (
          <p key={`u-${bump.key}`} className="chip mt-3 animate-slide-in bg-herb-500/15 text-herb-400 ring-1 ring-herb-500/30">
            Unlocked: {last.name}
          </p>
        )}
      </div>

      <ul className="relative mt-5 space-y-2 border-t border-white/[0.06] pt-4 text-sm" aria-label="Recent points">
        {ledger.slice(0, 3).map((e) => (
          <li key={e.id} className="flex items-center justify-between gap-3">
            <span className="truncate text-cream-200/75">{e.label}</span>
            <span className="mono shrink-0 font-semibold text-ember-300">+{e.pts}</span>
          </li>
        ))}
      </ul>
      <p className="relative mt-auto pt-4 text-[11px] leading-snug text-cream-200/50">
        1 pt per ₹10 ordered · +25 for paying in-app · +10 per correct trivia answer · one Dessert Wheel spin per visit
      </p>
      <p className="sr-only" aria-live="polite">
        {bump ? `Earned ${bump.n} points: ${bump.label}. New balance ${balance.toLocaleString('en-IN')} points.` : ''}
      </p>
    </article>
  )
}
