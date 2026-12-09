// The result of this phone's latest payment: paid (with points), or waiting for staff (cash / bank
// transfer) — which flips to paid live when the owner or the autopilot confirms it.
import { Check, Hourglass } from 'lucide-react'
import { METHOD_LABEL, fmtTime, formatINR } from '../../store/selectors.js'
import { Card } from '../../ui/kit.jsx'
import { pointsFor } from './split.js'

export default function PaymentStatus({ payment: p, fresh, freshPoints, reference }) {
  const total = p.amount + p.tip
  const method = METHOD_LABEL[p.method] ?? p.method
  if (p.status === 'pending') {
    return (
      <Card tint="saffron" className="p-5" role="status" aria-live="polite">
        <div className="flex items-center gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white text-saffron-700 shadow-clay ring-1 ring-saffron-200">
            <Hourglass className="size-7 animate-pulse" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[19px] leading-tight font-extrabold tracking-[-0.02em] text-ink-900">Waiting for staff to confirm</p>
            <p className="mt-0.5 font-gmono text-[15px] font-bold text-ink-800">
              {formatINR(total)} · {method}
            </p>
          </div>
        </div>
        <p className="mt-3 text-[13.5px] leading-snug text-ink-700">
          {p.method === 'cash' ? 'Hand the cash to your waiter.' : `Send the transfer with the reference ${reference}.`} This screen updates by itself the moment they confirm.
        </p>
      </Card>
    )
  }
  const points = fresh && freshPoints != null ? freshPoints : p.memberId ? pointsFor(p.amount) : 0
  return (
    <Card tint="basil" className="p-5 text-center" role="status" aria-live="polite">
      <span className={`mx-auto grid size-16 place-items-center rounded-full bg-basil-600 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_4px_0_#134a2a] ${fresh ? 'animate-pop-in' : ''}`}>
        <Check className="size-9" strokeWidth={3} aria-hidden="true" />
      </span>
      <p className="mt-3 text-[22px] font-extrabold tracking-[-0.03em] text-ink-900">
        Paid <em className="accent text-basil-700">{formatINR(total)}</em>
      </p>
      <p className="mt-0.5 text-[13.5px] text-ink-700">
        {method} · {fmtTime(p.confirmedAt ?? p.at)}
        {p.tip > 0 && ` · includes ${formatINR(p.tip)} tip`}
      </p>
      {points > 0 && <p className="mx-auto mt-3 w-fit rounded-full bg-white px-3.5 py-1.5 text-[13.5px] font-bold text-basil-700 ring-1 ring-basil-200">+{points} reward points earned 🎉</p>}
    </Card>
  )
}
