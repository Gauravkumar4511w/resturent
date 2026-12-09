import { formatINR } from '../../../data/menu.js'
import { WindowFrame } from '../../ui.jsx'
import { RECEIPT } from './receipt.js'

/** Demo email inbox: list of emails + reading pane. Receipts carry the full itemized bill. */
export default function Inbox({ emails, selectedId, onSelect }) {
  const selected = emails.find((e) => e.id === selectedId) ?? emails[0]
  return (
    <WindowFrame
      title="Inbox"
      badge={<span className="chip chip-neutral">Demo inbox</span>}
      className="w-full"
      bodyClassName="@container"
    >
      <div className="grid @2xl:grid-cols-[230px_minmax(0,1fr)]">
        <ul aria-label="Emails" className="border-b border-line @2xl:border-r @2xl:border-b-0">
          {emails.map((e) => {
            const isSel = e.id === selected.id
            return (
              // Non-receipt mail only shows when there's room for a side list.
              <li key={e.id} className={`${e.kind === 'receipt' ? '' : 'hidden @2xl:block'} ${e.fresh ? 'animate-pop-in' : ''}`}>
                <button
                  type="button"
                  aria-current={isSel ? 'true' : undefined}
                  onClick={() => onSelect(e.id)}
                  className={`block w-full cursor-pointer border-b border-line px-4 py-3 text-left transition ${
                    isSel ? 'bg-plum-50' : 'bg-white hover:bg-paper'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {e.unread && <span className="size-2 shrink-0 rounded-full bg-tomato-500" aria-hidden="true" />}
                    <span className="min-w-0 flex-1 truncate text-[12px] font-bold text-ink-900">{e.from}</span>
                    {e.fresh && (
                      <span className="shrink-0 rounded-full bg-tomato-600 px-1.5 py-px text-[9px] font-bold text-white">New</span>
                    )}
                    <span className="mono shrink-0 text-[10px] text-ink-500">{e.time}</span>
                  </span>
                  <span className={`mt-0.5 block truncate text-[12px] ${e.unread ? 'font-bold text-ink-900' : 'font-semibold text-ink-700'}`}>
                    {e.subject}
                  </span>
                  <span className="block truncate text-[11px] text-ink-500">{e.preview}</span>
                  {e.unread && <span className="sr-only">(unread)</span>}
                </button>
              </li>
            )
          })}
        </ul>

        <div className="min-w-0 p-4 @md:p-6">
          {selected.kind === 'receipt' ? <ReceiptEmail key={selected.id} email={selected} /> : <PlainEmail key={selected.id} email={selected} />}
        </div>
      </div>
    </WindowFrame>
  )
}

function EmailHeader({ subject, from, to, time }) {
  return (
    <>
      <h3 className="font-display text-lg leading-tight font-bold text-ink-900 @md:text-xl">{subject}</h3>
      <div className="mt-3 flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-tomato-600 text-base text-white" aria-hidden="true">
          🍛
        </span>
        <div className="min-w-0 text-[12px] leading-snug">
          <p className="font-bold text-ink-900 wrap-anywhere">{from}</p>
          <p className="text-ink-500 wrap-anywhere">
            to <span className="font-semibold text-ink-700">{to}</span> · {time}
          </p>
        </div>
      </div>
    </>
  )
}

function ReceiptEmail({ email }) {
  return (
    <article className="animate-pop-in">
      <EmailHeader
        subject={RECEIPT.subject}
        from={`${RECEIPT.restaurant} <${RECEIPT.fromAddress}>`}
        to={email.to}
        time={email.time}
      />

      <div className="mt-5 max-w-md rounded-2xl bg-paper p-4 ring-1 ring-line @md:p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-display text-base font-bold text-ink-900">{RECEIPT.restaurant}</p>
            <p className="text-[11.5px] text-ink-500">Receipt · Dine-in</p>
          </div>
          <span className="chip bg-basil-50 text-basil-700 ring-1 ring-basil-200">Paid</span>
        </div>
        <dl className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-white p-2.5 text-[11px] ring-1 ring-line">
          <div className="min-w-0">
            <dt className="text-ink-500">Order</dt>
            <dd className="mono font-bold text-ink-900">{RECEIPT.orderId}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-ink-500">Table</dt>
            <dd className="font-bold text-ink-900">{RECEIPT.table}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-ink-500">Date</dt>
            <dd className="font-bold text-ink-900">
              {RECEIPT.date}
              <span className="block font-semibold text-ink-500">{RECEIPT.time}</span>
            </dd>
          </div>
        </dl>

        <table className="mt-4 w-full text-[12.5px]">
          <caption className="sr-only">Items ordered</caption>
          <thead>
            <tr className="text-left font-mono text-[10px] tracking-wider text-ink-500 uppercase">
              <th scope="col" className="pb-1.5 font-semibold">Qty</th>
              <th scope="col" className="pb-1.5 font-semibold">Item</th>
              <th scope="col" className="pb-1.5 text-right font-semibold">Price</th>
            </tr>
          </thead>
          <tbody>
            {RECEIPT.items.map((i) => (
              <tr key={i.id} className="border-t border-dashed border-line-strong align-top">
                <td className="mono w-9 py-1.5 text-ink-700">{i.qty}×</td>
                <td className="py-1.5 pr-2 text-ink-900">
                  {i.name}
                  {i.portion === 'Half' && <span className="text-ink-500"> (Half)</span>}
                  {i.qty > 1 && <span className="mono block text-[10.5px] text-ink-500">{formatINR(i.unit)} each</span>}
                </td>
                <td className="mono py-1.5 text-right font-semibold text-ink-900">{formatINR(i.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="mt-2 space-y-1 border-t border-line-strong pt-2.5 text-[12.5px] text-ink-700">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd className="mono">{formatINR(RECEIPT.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>GST ({RECEIPT.taxPct}%)</dt>
            <dd className="mono">{formatINR(RECEIPT.tax)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Tip ({RECEIPT.tipPct}%)</dt>
            <dd className="mono">{formatINR(RECEIPT.tip)}</dd>
          </div>
          <div className="flex justify-between border-t border-line-strong pt-2 text-[15px] font-extrabold text-ink-900">
            <dt>Total</dt>
            <dd className="mono">{formatINR(RECEIPT.total)}</dd>
          </div>
        </dl>
        <div className="mt-3 rounded-xl bg-white px-3 py-2.5 text-[12px] text-ink-700 ring-1 ring-line">
          <p>
            Paid at {RECEIPT.table} · <span className="font-bold text-ink-900">{RECEIPT.paymentSummary}</span>
          </p>
          <ul className="mt-1.5 space-y-0.5">
            {RECEIPT.payments.map((p) => (
              <li key={p.guest} className="flex justify-between gap-3">
                <span>
                  {p.guest} · {p.method}
                </span>
                <span className="mono text-ink-900">{formatINR(p.amount)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-3 text-[12px] text-ink-500">Thanks for eating with us. See you again soon.</p>
    </article>
  )
}

function PlainEmail({ email }) {
  return (
    <article className="animate-pop-in">
      <EmailHeader subject={email.subject} from={email.from} to={email.to} time={email.time} />
      <div className="mt-5 max-w-md space-y-3 text-[13px] leading-relaxed text-ink-700">
        {email.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
    </article>
  )
}
