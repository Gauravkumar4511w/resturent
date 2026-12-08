import { useId } from 'react'
import { CheckCheck, Hourglass } from 'lucide-react'
import { formatINR } from '../../../data/menu.js'
import { METHOD_LABEL, fmtTime } from '../../store/selectors.js'
import StatusPill from '../../ui/StatusPill.jsx'
import { PAYMENT_STATUS } from '../../ui/status.js'
import { CARD, CARD_TITLE, MINI_LABEL } from './billCopy.js'
import GuestAvatar from './GuestAvatar.jsx'
import MethodMark from './MethodMark.jsx'
import { initials, payeeName } from './split.js'

/**
 * What the whole table has paid and still owes: progress bar, "₹paid of ₹total ·
 * N of M guests paid", and every payment with its method and live status.
 */
export default function TableStatus({ bill, progress, guestsById, table, meId, myIds }) {
  const uid = useId()
  const n = table.slice(1)
  const valueText = `${formatINR(bill.paid)} of ${formatINR(bill.total)} paid${bill.pending ? `, ${formatINR(bill.pending)} waiting for staff` : ''}`

  return (
    <section aria-labelledby={`${uid}-title`} className={CARD}>
      <h2 id={`${uid}-title`} className={CARD_TITLE}>
        Table {n} status
      </h2>
      <p className="mt-1 text-sm leading-snug text-ink-700" aria-live="polite" aria-atomic="true">
        <span className="mono font-bold text-ink-900">{formatINR(bill.paid)}</span> of{' '}
        <span className="mono font-bold text-ink-900">{formatINR(bill.total)}</span> paid · {progress.paidPeople} of {progress.people}{' '}
        {progress.people === 1 ? 'guest' : 'guests'} paid
      </p>

      <div
        role="progressbar"
        aria-label="Bill paid so far"
        aria-valuemin={0}
        aria-valuemax={bill.total}
        aria-valuenow={bill.paid}
        aria-valuetext={valueText}
        className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-paper-2 ring-1 ring-line"
      >
        <div className="h-full bg-basil-500 transition-[width] duration-700" style={{ width: `${progress.paidPct}%` }} />
        <div className="h-full bg-saffron-400 transition-[width] duration-700" style={{ width: `${progress.pendingPct}%` }} />
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-700" aria-label="Breakdown">
        <li className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-basil-500" aria-hidden="true" />
          Paid <span className="mono font-bold text-ink-900">{formatINR(bill.paid)}</span>
        </li>
        {bill.pending > 0 && (
          <li className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-saffron-400" aria-hidden="true" />
            Waiting for staff <span className="mono font-bold text-ink-900">{formatINR(bill.pending)}</span>
          </li>
        )}
        <li className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-paper-2 ring-1 ring-line-strong" aria-hidden="true" />
          Left <span className="mono font-bold text-ink-900">{formatINR(bill.remaining)}</span>
        </li>
      </ul>

      {bill.remaining === 0 && bill.pending > 0 && (
        <p className="mt-3 flex items-start gap-2 rounded-2xl bg-saffron-50 px-3 py-2.5 text-[13px] leading-snug text-ink-700 ring-1 ring-saffron-200">
          <Hourglass className="mt-px size-4 shrink-0 text-saffron-700" aria-hidden="true" />
          <span>
            Everything is covered. Staff still need to confirm <span className="mono font-bold text-ink-900">{formatINR(bill.pending)}</span>{' '}
            in cash or transfers, then Table {n} is settled.
          </span>
        </p>
      )}

      {bill.payments.length > 0 ? (
        <>
          <h3 className={`mt-4 ${MINI_LABEL}`}>Payments</h3>
          <ul className="mt-1 divide-y divide-line">
            {bill.payments.map((p) => (
              <PaymentRow key={p.id} payment={p} guestsById={guestsById} meId={meId} mine={myIds.includes(p.id)} />
            ))}
          </ul>
          {bill.tips > 0 && (
            <p className="mt-2 text-xs text-ink-500">
              Tips so far <span className="mono font-bold text-ink-700">{formatINR(bill.tips)}</span>, on top of the bill.
            </p>
          )}
        </>
      ) : (
        <p className="mt-3 text-[13px] text-ink-500">No payments yet. Everyone can pay their part from their own phone.</p>
      )}
    </section>
  )
}

function PaymentRow({ payment: p, guestsById, meId, mine }) {
  const payee = payeeName(p, guestsById)
  let who = p.guestName
  if (p.guestId === meId) who = 'You'
  else if (mine) who = `You, for ${payee}`
  const avatar = guestsById[p.guestId] ?? { initials: initials(payee), tint: 'ocean' }
  return (
    <li className="flex items-center gap-3 py-2.5">
      <GuestAvatar guest={avatar} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="text-sm leading-tight font-bold break-words text-ink-900">{who}</p>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-500">
          <MethodMark id={p.method} size="sm" />
          {METHOD_LABEL[p.method] ?? p.method} · {fmtTime(p.at)}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="mono text-sm font-bold text-ink-900">{formatINR(p.amount)}</p>
        {p.tip > 0 && <p className="mono text-[11px] text-ink-500">+{formatINR(p.tip)} tip</p>}
        <StatusPill meta={PAYMENT_STATUS[p.status] ?? PAYMENT_STATUS.pending} className="mt-1" />
      </div>
    </li>
  )
}

/** Big green "Table 5 is settled" banner once the session is paid in full. */
export function SettledBanner({ bill, table }) {
  return (
    <div className="flex items-start gap-3 rounded-3xl bg-basil-600 p-4 text-white shadow-soft">
      <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-white/15" aria-hidden="true">
        <CheckCheck className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="font-display text-xl leading-tight font-bold">Table {table.slice(1)} is settled</p>
        <p className="mt-1 text-sm leading-snug">
          {formatINR(bill.total)} paid at the table{bill.tips > 0 ? `, plus ${formatINR(bill.tips)} in tips` : ''}. Thanks for eating
          with us. Staff will clear the table when you leave.
        </p>
      </div>
    </div>
  )
}
