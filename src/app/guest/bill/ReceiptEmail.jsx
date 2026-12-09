import { formatINR } from '../../../data/menu.js'
import { METHOD_LABEL, TAX_RATE, fmtTime } from '../../store/selectors.js'
import { MINI_LABEL, RECEIPT_FROM } from './billCopy.js'
import { fmtDate, payeeName } from './split.js'

/**
 * The receipt email as it would arrive: itemized table bill, GST, tips,
 * every payment with its method, and the Rewards points from this phone.
 */
export default function ReceiptEmail({ receipt, snap, restaurant, table, guestsById, meId, isMine, memberPoints, articleRef }) {
  const tableLabel = `Table ${table.slice(1)}`
  const myTotal = snap.mine.reduce((s, p) => s + p.amount + p.tip, 0)
  const myTip = snap.mine.reduce((s, p) => s + p.tip, 0)

  return (
    <article ref={articleRef} tabIndex={-1} aria-label={`Receipt email sent to ${receipt.email}`} className="mt-4 rounded-3xl bg-paper p-4 ring-1 ring-line">
      <p className={MINI_LABEL}>Email preview</p>
      <h3 className="mt-2 font-display text-lg leading-tight font-bold text-ink-900">Your receipt from {restaurant}</h3>
      <div className="mt-3 flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-tomato-600 text-base text-white" aria-hidden="true">
          🍛
        </span>
        <div className="min-w-0 text-xs leading-snug">
          <p className="font-bold wrap-anywhere text-ink-900">
            {restaurant} &lt;{RECEIPT_FROM}&gt;
          </p>
          <p className="wrap-anywhere text-ink-500">
            to <span className="font-semibold text-ink-700">{receipt.email}</span>
          </p>
          <p className="text-ink-500">
            {fmtDate(receipt.at)} · {fmtTime(receipt.at)}
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-2xl bg-white p-3.5 ring-1 ring-line">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-display text-base font-bold text-ink-900">{restaurant}</p>
            <p className="text-xs text-ink-500">Receipt · Dine-in</p>
          </div>
          {snap.status === 'paid' && <span className="chip shrink-0 bg-basil-50 text-basil-700 ring-1 ring-basil-200">Paid</span>}
          {snap.status === 'waiting' && (
            <span className="chip max-w-[10rem] shrink-0 bg-saffron-50 text-right whitespace-normal text-saffron-700 ring-1 ring-saffron-200">
              Waiting for staff to confirm
            </span>
          )}
          {snap.status === 'part' && <span className="chip shrink-0 chip-neutral">Part paid</span>}
        </div>

        <dl className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-paper p-2.5 text-[11px] ring-1 ring-line">
          <div className="min-w-0">
            <dt className="text-ink-500">{snap.orders.length === 1 ? 'Order' : 'Orders'}</dt>
            <dd className="mono font-bold wrap-anywhere text-ink-900">{snap.orders.map((o) => o.id).join(', ')}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-ink-500">Table</dt>
            <dd className="font-bold text-ink-900">{tableLabel}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-ink-500">Date</dt>
            <dd className="font-bold text-ink-900">
              {fmtDate(receipt.at)}
              <span className="block font-semibold text-ink-500">{fmtTime(receipt.at)}</span>
            </dd>
          </div>
        </dl>

        <table className="mt-3 w-full text-[13px]">
          <caption className="sr-only">Items ordered</caption>
          <thead>
            <tr className="text-left font-mono text-[10px] tracking-wider text-ink-500 uppercase">
              <th scope="col" className="pb-1.5 font-semibold">
                Qty
              </th>
              <th scope="col" className="pb-1.5 font-semibold">
                Item
              </th>
              <th scope="col" className="pb-1.5 text-right font-semibold">
                Price
              </th>
            </tr>
          </thead>
          <tbody>
            {snap.lines.map((l) => {
              const who = guestsById[l.guestId]
              const extra = [l.portion === 'Half' ? 'Half' : null, l.spice ? `${l.spice} spice` : null, l.reward ?? l.combo ?? null].filter(Boolean)
              return (
                <tr key={l.lineId} className="border-t border-dashed border-line-strong align-top">
                  <td className="mono w-9 py-1.5 text-ink-700">{l.qty}×</td>
                  <td className="py-1.5 pr-2 text-ink-900">
                    {l.name}
                    <span className="block text-[11px] leading-snug text-ink-500">
                      {[...extra, who ? (who.id === meId ? 'You' : who.name) : 'Shared'].join(' · ')}
                    </span>
                  </td>
                  <td className="mono py-1.5 text-right font-semibold whitespace-nowrap text-ink-900">
                    {l.unit === 0 ? 'Free' : formatINR(l.unit * l.qty)}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        <dl className="mt-2 space-y-1 border-t border-line-strong pt-2.5 text-[13px] text-ink-700">
          <div className="flex justify-between gap-3">
            <dt>Subtotal</dt>
            <dd className="mono">{formatINR(snap.subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt>GST ({Math.round(TAX_RATE * 100)}%)</dt>
            <dd className="mono">{formatINR(snap.tax)}</dd>
          </div>
          <div className="flex justify-between gap-3 border-t border-line-strong pt-2 text-[15px] font-extrabold text-ink-900">
            <dt>Total</dt>
            <dd className="mono">{formatINR(snap.total)}</dd>
          </div>
          {snap.tips > 0 && (
            <div className="flex justify-between gap-3">
              <dt>Tips</dt>
              <dd className="mono">{formatINR(snap.tips)}</dd>
            </div>
          )}
        </dl>

        {snap.payments.length > 0 && (
          <div className="mt-3 rounded-xl bg-paper px-3 py-2.5 text-xs text-ink-700 ring-1 ring-line">
            <p className="font-bold text-ink-900">Payments at {tableLabel}</p>
            <ul className="mt-1.5 space-y-1">
              {snap.payments.map((p) => (
                <li key={p.id} className="flex justify-between gap-3">
                  <span className="min-w-0 wrap-anywhere">
                    {p.guestId === meId ? 'You' : isMine(p) ? `You, for ${payeeName(p, guestsById)}` : p.guestName} ·{' '}
                    {METHOD_LABEL[p.method] ?? p.method}
                    {p.status === 'pending' ? ' · waiting for staff' : ''}
                  </span>
                  <span className="mono shrink-0 text-ink-900">{formatINR(p.amount + p.tip)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 flex justify-between gap-3 border-t border-line pt-1.5 font-bold text-ink-900">
              <span>Paid, including tips</span>
              <span className="mono">{formatINR(snap.paidAll)}</span>
            </p>
            {snap.pendingAll > 0 && (
              <p className="mt-1 flex justify-between gap-3 font-semibold text-saffron-700">
                <span>Waiting for staff to confirm</span>
                <span className="mono">{formatINR(snap.pendingAll)}</span>
              </p>
            )}
          </div>
        )}

        {snap.mine.length > 0 && (
          <p className="mt-3 text-xs leading-snug text-ink-700">
            You paid <span className="mono font-bold text-ink-900">{formatINR(myTotal)}</span> from your phone
            {myTip > 0 ? (
              <>
                , including a <span className="mono font-bold text-ink-900">{formatINR(myTip)}</span> tip
              </>
            ) : null}
            .
            {snap.points > 0 && (
              <>
                {' '}
                Rewards: <span className="font-bold text-basil-700">+{snap.points} points</span>
                {snap.pointsPending ? ' once staff confirm' : ''}
                {memberPoints != null ? ` · balance ${memberPoints.toLocaleString('en-IN')}` : ''}.
              </>
            )}
          </p>
        )}
      </div>
      <p className="mt-3 text-xs text-ink-500">Thanks for eating with us. See you again soon.</p>
    </article>
  )
}
