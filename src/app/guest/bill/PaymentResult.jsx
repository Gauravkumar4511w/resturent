import { CircleCheck, Gift, Hourglass } from 'lucide-react'
import { formatINR } from '../../../data/menu.js'
import { useStore } from '../../store/store.js'
import { METHOD_LABEL, fmtTime } from '../../store/selectors.js'
import StatusPill from '../../ui/StatusPill.jsx'
import { PAYMENT_STATUS } from '../../ui/status.js'
import { COLLECTOR, isManual } from './billCopy.js'
import { pointsFor } from './split.js'

/**
 * One payment made from this phone, read live from the store: "Paid" straight
 * away for card / Apple Pay / Google Pay; "Waiting for staff to confirm" for
 * cash and bank transfers until staff confirm it in the staff console.
 * Shows the Rewards points it earns (or a nudge to join).
 */
export default function PaymentResult({ payment, forName, reference, memberId, onJoinRewards, headingRef, headingId, showBalance = true }) {
  const member = useStore((s) => (payment.memberId ? s.loyalty.members[payment.memberId] : null))
  const paid = payment.status === 'paid'
  const total = payment.amount + payment.tip
  const method = METHOD_LABEL[payment.method] ?? payment.method
  const manual = isManual(payment.method)
  const points = pointsFor(payment.amount)

  let note
  if (!paid && payment.method === 'cash') {
    note = (
      <>
        <span className="font-bold text-ink-900">{COLLECTOR} is on the way to collect {formatINR(total)}.</span> Have it ready at the
        table. He’ll bring change if you need it.
      </>
    )
  } else if (!paid) {
    note = (
      <>
        <span className="font-bold text-ink-900">Staff will confirm when the transfer arrives.</span> Use reference{' '}
        <span className="mono font-bold text-tomato-700">{reference}</span> so they can match it.
      </>
    )
  } else if (manual) {
    note = (
      <>
        <span className="font-bold text-ink-900">Staff confirmed your {payment.method === 'cash' ? 'cash' : 'transfer'}</span>
        {payment.confirmedAt ? ` at ${fmtTime(payment.confirmedAt)}` : ''}. You’re all set.
      </>
    )
  } else {
    note = (
      <>
        <span className="font-bold text-ink-900">Paid from your phone.</span> No card machine, nothing to sign.
      </>
    )
  }

  return (
    <div>
      <div className="flex items-start gap-3">
        <span
          className={`grid size-11 shrink-0 place-items-center rounded-2xl ${paid ? 'bg-basil-100 text-basil-700' : 'bg-saffron-100 text-saffron-700'}`}
          aria-hidden="true"
        >
          {paid ? <CircleCheck className="size-6" /> : <Hourglass className="size-5" />}
        </span>
        <div className="min-w-0 flex-1" role="status" aria-live="polite" aria-atomic="true">
          <p ref={headingRef} id={headingId} tabIndex={headingRef ? -1 : undefined} className="font-display text-lg leading-tight font-bold text-ink-900">
            {paid ? `Paid ${formatINR(total)}` : 'Waiting for staff to confirm'}
          </p>
          <p className="mt-0.5 text-xs leading-snug text-ink-500">
            {method} · {fmtTime(payment.at)}
            {forName ? ` · for ${forName}` : ''}
          </p>
        </div>
        <StatusPill meta={PAYMENT_STATUS[payment.status] ?? PAYMENT_STATUS.pending} />
      </div>

      <dl className="mt-3 grid grid-cols-3 gap-2 rounded-2xl bg-paper-2/70 p-2.5 text-center ring-1 ring-line">
        <div className="min-w-0">
          <dt className="text-[11px] text-ink-500">Bill share</dt>
          <dd className="mono text-sm font-bold text-ink-900">{formatINR(payment.amount)}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[11px] text-ink-500">Tip</dt>
          <dd className="mono text-sm font-bold text-ink-900">{formatINR(payment.tip)}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[11px] text-ink-500">Total</dt>
          <dd className="mono text-sm font-bold text-ink-900">{formatINR(total)}</dd>
        </div>
      </dl>

      <p
        className={`mt-3 rounded-2xl px-3 py-2.5 text-[13px] leading-snug text-ink-700 ring-1 ${
          paid ? 'bg-basil-50 ring-basil-100' : 'bg-saffron-50 ring-saffron-200'
        }`}
      >
        {note}
      </p>

      {points > 0 && payment.memberId && (
        <p className={`mt-2.5 flex items-start gap-2 text-[13px] leading-snug font-semibold ${paid ? 'text-basil-700' : 'text-ink-700'}`}>
          <Gift className="mt-px size-4 shrink-0" aria-hidden="true" />
          <span>
            {paid
              ? `+${points} Rewards points earned${member && showBalance ? ` · balance ${member.points.toLocaleString('en-IN')}` : ''}`
              : `${points} Rewards points arrive once staff confirm.`}
          </span>
        </p>
      )}
      {points > 0 && !payment.memberId && !memberId && onJoinRewards && (
        <div className="mt-2.5 flex items-start gap-2 rounded-2xl bg-plum-50 px-3 py-2.5 text-[13px] leading-snug text-ink-700 ring-1 ring-plum-100">
          <Gift className="mt-px size-4 shrink-0 text-plum-700" aria-hidden="true" />
          <p className="min-w-0">
            <button type="button" onClick={onJoinRewards} className="cursor-pointer rounded-md font-bold text-plum-700 underline underline-offset-2">
              Join rewards to earn {points} points
            </button>{' '}
            on a bill like this. It takes a phone number, nothing else.
          </p>
        </div>
      )}
    </div>
  )
}
