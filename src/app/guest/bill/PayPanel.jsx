import { useId } from 'react'
import { Gift, Lock } from 'lucide-react'
import { formatINR } from '../../../data/menu.js'
import { CARD, CARD_TITLE, METHOD_INFO, METHOD_OPTIONS, MINI_LABEL, TIP_OPTIONS } from './billCopy.js'
import ChoiceGroup from './ChoiceGroup.jsx'
import MethodMark from './MethodMark.jsx'
import { pointsFor, tipFor } from './split.js'

const LEGEND = `${MINI_LABEL} mb-2`

/**
 * Tip presets (in rupees for this share), the five payment methods, and the
 * pay button for this phone's share. Points preview for rewards members,
 * a "join rewards" nudge for everyone else.
 */
export default function PayPanel({ bill, mine, mode, tipPct, onTip, method, onMethod, memberId, onJoinRewards, onPay, payRef }) {
  const uid = useId()
  const amount = mine?.amount ?? 0
  const tip = tipFor(amount, tipPct, bill)
  const due = amount + tip
  const points = pointsFor(amount)
  const covered = !!mine?.covered

  return (
    <section aria-labelledby={`${uid}-title`} className={CARD}>
      <h2 id={`${uid}-title`} className={CARD_TITLE}>
        Tip and pay
      </h2>

      <ChoiceGroup
        className="mt-3"
        legend="Tip for the staff"
        legendClassName={LEGEND}
        hint="Worked out on the food, before GST. All of it goes to the team."
        name={`${uid}-tip`}
        value={tipPct}
        onChange={onTip}
        options={TIP_OPTIONS}
        listClassName="grid grid-cols-5 gap-1.5"
        optionClass={(on) =>
          `flex flex-col items-center rounded-xl px-0.5 py-2 ${on ? 'bg-ocean-50 ring-2 ring-ocean-600' : 'bg-white ring-1 ring-line-strong hover:bg-paper-2'}`
        }
        renderOption={(o) => (
          <>
            <span className="text-[13px] leading-tight font-extrabold whitespace-nowrap text-ink-900">{o.label}</span>
            <span className="mono text-[11px] text-ink-500">{formatINR(tipFor(amount, o.value, bill))}</span>
          </>
        )}
      />

      <ChoiceGroup
        className="mt-5"
        legend="Pay with"
        legendClassName={LEGEND}
        name={`${uid}-method`}
        value={method}
        onChange={onMethod}
        options={METHOD_OPTIONS}
        listClassName="space-y-1.5"
        optionClass={(on) =>
          `flex items-center gap-3 rounded-2xl p-2 pr-3 ${on ? 'bg-ocean-50 ring-2 ring-ocean-600' : 'bg-white ring-1 ring-line-strong hover:bg-paper-2'}`
        }
        renderOption={(o, on) => (
          <>
            <MethodMark id={o.value} />
            <span className="min-w-0 flex-1">
              <span className="block text-sm leading-tight font-bold text-ink-900">{o.label}</span>
              <span className="block text-xs leading-snug text-ink-500">{METHOD_INFO[o.value].sub}</span>
            </span>
            <span aria-hidden="true" className={`grid size-4 shrink-0 place-items-center rounded-full ring-2 ${on ? 'ring-ocean-600' : 'ring-ink-500'}`}>
              {on && <span className="size-2 rounded-full bg-ocean-600" />}
            </span>
          </>
        )}
      />

      <div className="mt-5 rounded-2xl bg-paper-2/70 p-3.5 ring-1 ring-line">
        {amount > 0 ? (
          <>
            <dl className="space-y-1 text-sm text-ink-700">
              <div className="flex items-baseline justify-between gap-3">
                <dt>{mode === 'full' ? 'Everything still owed' : 'Your share'} (incl. GST)</dt>
                <dd className="mono">{formatINR(amount)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt>Tip{tipPct > 0 ? ` ${tipPct}%` : ''}</dt>
                <dd className="mono">{formatINR(tip)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 border-t border-line-strong pt-1.5 text-base font-extrabold text-ink-900">
                <dt>You pay</dt>
                <dd className="mono">{formatINR(due)}</dd>
              </div>
            </dl>
            <button ref={payRef} type="button" onClick={onPay} className="btn-primary mt-3 w-full px-4">
              {METHOD_INFO[method].cta(formatINR(due))}
            </button>
            {points > 0 &&
              (memberId ? (
                <p className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-xs font-semibold text-basil-700">
                  <Gift className="size-3.5 shrink-0" aria-hidden="true" />
                  You’ll earn {points} Rewards points with this payment.
                </p>
              ) : (
                <p className="mt-2.5 flex flex-wrap items-center justify-center gap-x-1.5 text-center text-xs text-ink-700">
                  <Gift className="size-3.5 shrink-0 text-plum-700" aria-hidden="true" />
                  <button type="button" onClick={onJoinRewards} className="cursor-pointer rounded-md text-xs font-bold text-ocean-700 underline underline-offset-2 hover:text-ocean-600">
                    Join rewards to earn {points} points
                  </button>
                  <span>on this payment.</span>
                </p>
              ))}
          </>
        ) : (
          <p className="text-sm leading-snug text-ink-700">
            {covered ? (
              <>
                <span className="font-bold text-ink-900">Your share is paid.</span> To cover what’s left, choose “Pay all” above, or
                pay for someone in the list.
              </>
            ) : (
              <>
                <span className="font-bold text-ink-900">Nothing for you to pay in this split.</span> Choose “Pay all” to cover the
                table.
              </>
            )}
          </p>
        )}
        <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[11px] leading-snug font-semibold text-ink-500">
          <Lock className="size-3 shrink-0" aria-hidden="true" />
          Demo payments. No real money moves and no card details are collected.
        </p>
      </div>
    </section>
  )
}
