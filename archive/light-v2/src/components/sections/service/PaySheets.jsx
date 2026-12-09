import { ArrowLeft, Check, CheckCheck, Copy, LoaderCircle, RotateCcw } from 'lucide-react'
import { useRef } from 'react'
import { formatINR } from '../../../data/menu.js'
import { ORDER_ID } from '../../../data/table.js'
import { METHOD_INFO, METHOD_LABEL, REFERENCE, TRANSFER_DETAILS } from './bill.js'
import ShareList from './ShareList.jsx'
import { MINI_LABEL, PILL_OUTLINE } from './styles.js'

const TITLE = 'font-display text-lg leading-tight font-bold text-ink-900'

/** Bank transfer: fictional account details + the EMB-1040 reference, then "I've sent it". */
export function TransferSheet({ amount, copied, onCopy, onBack, onConfirm, titleRef, titleId }) {
  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className="inline-flex cursor-pointer items-center gap-1 rounded-full text-[12px] font-bold text-ink-700 hover:text-ink-900"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        Other ways to pay
      </button>
      <h3 ref={titleRef} id={titleId} tabIndex={-1} className={`mt-3 ${TITLE}`}>
        Bank transfer
      </h3>
      <p className="mt-1 text-[12px] leading-relaxed text-ink-700">
        Send <span className="mono font-bold text-ink-900">{formatINR(amount)}</span> to this account. Add the reference so
        the restaurant can match it.
      </p>
      <dl className="well mt-3 divide-y divide-line px-3.5 text-[12px]">
        {TRANSFER_DETAILS.map((d) => (
          <div key={d.label} className="flex items-center justify-between gap-3 py-2">
            <dt className="text-ink-500">{d.label}</dt>
            <dd className="mono text-right font-semibold text-ink-900">{d.value}</dd>
          </div>
        ))}
        <div className="flex items-center justify-between gap-3 py-2">
          <dt className="text-ink-500">Amount</dt>
          <dd className="mono font-bold text-ink-900">{formatINR(amount)}</dd>
        </div>
        <div className="flex items-center justify-between gap-3 py-2">
          <dt className="text-ink-500">Reference</dt>
          <dd className="flex items-center gap-2">
            <span className="mono font-bold text-tomato-700">{REFERENCE}</span>
            <button
              type="button"
              onClick={onCopy}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-ink-900 ring-1 ring-line-strong transition hover:bg-paper-2"
            >
              {copied ? <Check className="size-3" aria-hidden="true" /> : <Copy className="size-3" aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy'}
              <span className="sr-only"> reference</span>
            </button>
          </dd>
        </div>
      </dl>
      <button type="button" onClick={onConfirm} className="btn-primary mt-4 w-full">
        I’ve sent the transfer
      </button>
      <p className="mt-2 text-center text-[11px] leading-snug text-ink-500">Demo details only. Don’t send real money.</p>
    </div>
  )
}

/** Short "working on it" state between tapping Pay and the confirmation. */
export function ProcessingSheet({ method, amount, titleRef, titleId }) {
  return (
    <div className="flex flex-col items-center py-8 text-center">
      <LoaderCircle className="size-9 animate-spin text-ocean-600 motion-reduce:animate-none" aria-hidden="true" />
      <h3 ref={titleRef} id={titleId} tabIndex={-1} className={`mt-4 ${TITLE}`}>
        {METHOD_INFO[method].working}
      </h3>
      <p className="mono mt-1 text-[12px] text-ink-500">
        {formatINR(amount)} · {METHOD_LABEL[method]}
      </p>
    </div>
  )
}

/** Confirmation + method follow-up, then the table's progress until everyone has paid. */
export function DoneSheet({ method, amount, bill, paid, settled, onSimulate, onReset, titleRef, titleId }) {
  const info = METHOD_INFO[method]
  const statusRef = useRef(null)
  const paidShares = bill.shares.filter((s) => paid[s.guest.id])
  const paidAmount = paidShares.reduce((sum, s) => sum + s.amount, 0)
  const unpaid = bill.shares.filter((s) => !paid[s.guest.id])
  const pct = Math.round((paidAmount / bill.total) * 100)

  // The button the visitor pressed disappears, so move focus to the table status first.
  const simulate = (id) => {
    statusRef.current?.focus({ preventScroll: true })
    onSimulate(id)
  }

  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-basil-100 text-basil-700">
          <Check className="size-6" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 ref={titleRef} id={titleId} tabIndex={-1} className={TITLE}>
            {info.title}
          </h3>
          <p className="mono text-[12px] text-ink-500">
            {formatINR(amount)} · {METHOD_LABEL[method]} · {ORDER_ID}
          </p>
        </div>
      </div>

      <div
        className={`mt-4 rounded-2xl p-3.5 ring-1 ${
          method === 'cash' ? 'bg-saffron-50 ring-saffron-200' : 'bg-basil-50 ring-basil-100'
        }`}
      >
        <p className="text-[13px] font-bold text-ink-900">{info.follow}</p>
        <p className="mt-0.5 text-[12px] leading-snug text-ink-700">{info.detail}</p>
      </div>

      <div className="mt-5">
        <div className="flex items-baseline justify-between gap-2">
          <p ref={statusRef} tabIndex={-1} className={MINI_LABEL}>
            Table 5 · {paidShares.length} of {bill.shares.length} paid
          </p>
          <p className="mono text-[11px] font-bold text-ink-700">
            {formatINR(paidAmount)} / {formatINR(bill.total)}
          </p>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-paper-2 ring-1 ring-line" aria-hidden="true">
          <div className="h-full rounded-full bg-basil-500 transition-[width] duration-700" style={{ width: `${pct}%` }} />
        </div>
        <ShareList shares={bill.shares} paid={paid} className="mt-1" />
      </div>

      {settled ? (
        <div className="mt-3 flex items-start gap-3 rounded-2xl bg-basil-600 p-3.5 text-white">
          <CheckCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="text-[13px] font-bold">Table 5 is settled</p>
            <p className="mt-0.5 text-[12px] leading-snug">
              {formatINR(bill.total)} paid at the table. Nobody waited for the card machine.
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-3 rounded-2xl border border-dashed border-line-strong p-3">
          <p className="text-[12px] leading-snug font-semibold text-ink-700">
            The others pay from their own phones. Try it:
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {unpaid.map((s) => (
              <button key={s.guest.id} type="button" className={PILL_OUTLINE} onClick={() => simulate(s.guest.id)}>
                {s.guest.name} pays <span className="mono">{formatINR(s.amount)}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={onReset}
        className="mx-auto mt-4 flex cursor-pointer items-center gap-1.5 rounded-full px-2 py-1 text-[12px] font-bold text-ink-700 hover:text-ink-900"
      >
        <RotateCcw className="size-3.5" aria-hidden="true" />
        Start over
      </button>
    </div>
  )
}
