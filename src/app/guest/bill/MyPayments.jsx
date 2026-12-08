import { useId } from 'react'
import { CARD, CARD_TITLE } from './billCopy.js'
import PaymentResult from './PaymentResult.jsx'
import { payeeName } from './split.js'

/** Payments made from this phone (newest first), each with its live status and points. */
export default function MyPayments({ payments, meId, guestsById, reference, memberId, onJoinRewards, headingRef }) {
  const uid = useId()
  return (
    <section aria-labelledby={`${uid}-title`} className={CARD}>
      <h2 ref={headingRef} tabIndex={-1} id={`${uid}-title`} className={CARD_TITLE}>
        {payments.length > 1 ? 'Your payments' : 'Your payment'}
      </h2>
      <ul className="mt-3 divide-y divide-line">
        {payments.map((p, i) => (
          <li key={p.id} className="py-4 first:pt-0 last:pb-0">
            <PaymentResult
              payment={p}
              forName={p.guestId === meId ? null : payeeName(p, guestsById)}
              reference={reference}
              memberId={memberId}
              onJoinRewards={i === 0 ? onJoinRewards : undefined}
              showBalance={i === 0}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}
