// The table's itemised bill (every order, who ordered each line) and the table's payment status.
import { METHOD_LABEL, fmtTime, formatINR } from '../../store/selectors.js'
import { Avatar, Card, Pill } from '../../ui/kit.jsx'
import { cx, tintFor } from '../../ui/tints.js'
import { billLineMeta, tableStatus } from './split.js'

function Row({ label, value, strong = false, tone = '' }) {
  return (
    <div className={cx('flex items-baseline justify-between gap-3', strong ? 'text-[16px] font-extrabold' : 'text-[14px]', tone || (strong ? 'text-ink-900' : 'text-ink-700'))}>
      <span>{label}</span>
      <span className="font-gmono font-bold">{value}</span>
    </div>
  )
}

export function ItemisedBill({ s, bill, session, meId }) {
  const nameOf = (id, fallback) => (id === meId ? 'You' : session.guests.find((g) => g.id === id)?.name ?? fallback ?? 'Guest')
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-line/70 px-4 py-3">
        <h2 className="text-[16px] font-extrabold tracking-[-0.02em] text-ink-900">Itemised bill</h2>
        <span className="text-[12.5px] font-semibold text-ink-500">
          {bill.orders.length} {bill.orders.length === 1 ? 'order' : 'orders'}
        </span>
      </div>
      {bill.orders.map((o) => (
        <section key={o.id} aria-label={`Order ${o.id}`} className="border-b border-line/70 px-4 py-2.5">
          <p className="py-1 text-[12px] font-bold tracking-[0.04em] text-ink-500 uppercase">
            {o.id} · {fmtTime(o.placedAt)}
          </p>
          <ul>
            {o.items.map((it) => {
              const meta = billLineMeta(it)
              return (
                <li key={it.lineId} className="flex items-start gap-2.5 py-1.5">
                  <span className="text-[18px] leading-6" aria-hidden="true">
                    {it.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14.5px] leading-6 font-semibold text-ink-900">
                      {it.qty > 1 && <span className="font-gmono">{it.qty}× </span>}
                      {it.name}
                    </p>
                    <p className="text-[12px] leading-snug text-ink-500">
                      <span className={it.guestId === meId ? 'font-bold text-tomato-700' : 'font-semibold text-ink-700'}>{nameOf(it.guestId, o.guestName)}</span>
                      {meta && ` · ${meta}`}
                    </p>
                  </div>
                  <span className="font-gmono text-[14px] leading-6 font-bold text-ink-900">{it.unit ? formatINR(it.unit * it.qty) : 'Free'}</span>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
      <div className="space-y-1.5 bg-canvas-2/60 px-4 py-3.5">
        <Row label="Subtotal" value={formatINR(bill.subtotal)} />
        <Row label={`GST (${Math.round((s.restaurant.taxRate ?? 0.05) * 100)}%)`} value={formatINR(bill.tax)} />
        <Row label="Total" value={formatINR(bill.total)} strong />
        {bill.paid > 0 && <Row label="Already paid" value={`− ${formatINR(bill.paid)}`} tone="text-basil-700" />}
        {bill.pending > 0 && <Row label="Waiting for staff to confirm" value={`− ${formatINR(bill.pending)}`} tone="text-saffron-700" />}
        <div className="mt-1 border-t border-line-strong pt-2">
          <Row label={bill.remaining > 0 ? 'Still to pay' : 'Nothing left to pay'} value={formatINR(bill.remaining)} strong />
        </div>
      </div>
    </Card>
  )
}

export function TableStatus({ bill, session, meId }) {
  const st = tableStatus(bill, session.guests)
  const rows = st.rows.filter((r) => r.ordered > 0 || r.paid > 0 || r.pending > 0)
  return (
    <Card className="p-4">
      <h2 className="text-[16px] font-extrabold tracking-[-0.02em] text-ink-900">Table status</h2>
      <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-canvas-3" role="img" aria-label={`${Math.round(st.paidPct)}% paid, ${Math.round(st.pendingPct)}% waiting for staff`}>
        <span className="h-full bg-basil-500 transition-all duration-500" style={{ width: `${st.paidPct}%` }} />
        <span className="h-full bg-saffron-400 transition-all duration-500" style={{ width: `${st.pendingPct}%` }} />
      </div>
      <p className="mt-2 text-[13px] text-ink-700" aria-live="polite">
        <strong className="text-basil-700">{formatINR(bill.paid)} paid</strong>
        {bill.pending > 0 && <> · <strong className="text-saffron-700">{formatINR(bill.pending)} waiting</strong></>} · <strong className="text-ink-900">{formatINR(bill.remaining)} still owed</strong>
      </p>
      <ul className="mt-3 divide-y divide-line/70">
        {rows.map((r) => {
          const covered = r.paid + r.pending
          const status = r.pending > 0 ? { tint: 'saffron', text: `Waiting ${formatINR(r.pending)}` } : covered > 0 ? { tint: 'basil', text: `Paid ${formatINR(r.paid)}` } : { tint: 'neutral', text: 'Not paid yet' }
          return (
            <li key={r.id} className="flex items-center gap-3 py-2.5">
              <Avatar name={r.name} tint={tintFor(r.id)} size="sm" bot={r.bot} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14.5px] font-semibold text-ink-900">
                  {r.name}
                  {r.id === meId && <span className="text-tomato-700"> (you)</span>}
                  {r.left && <span className="font-normal text-ink-500"> · left</span>}
                </p>
                <p className="text-[12px] text-ink-500">{r.ordered > 0 ? `Ordered ${formatINR(r.ordered)} incl. GST` : 'No dishes of their own'}</p>
              </div>
              <Pill tint={status.tint}>{status.text}</Pill>
            </li>
          )
        })}
      </ul>
      {bill.payments.length > 0 && (
        <>
          <h3 className="mt-3 text-[12px] font-bold tracking-[0.06em] text-ink-500 uppercase">Payments</h3>
          <ul className="mt-1.5 space-y-1.5">
            {bill.payments.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-2xl bg-canvas-2/70 px-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold text-ink-900">
                    {p.guestId === meId ? 'You' : p.guestName} · {METHOD_LABEL[p.method] ?? p.method}
                  </p>
                  <p className="text-[12px] text-ink-500">
                    {fmtTime(p.at)}
                    {p.tip > 0 && ` · +${formatINR(p.tip)} tip`}
                  </p>
                </div>
                <span className="font-gmono text-[14px] font-bold text-ink-900">{formatINR(p.amount)}</span>
                <Pill tint={p.status === 'paid' ? 'basil' : 'saffron'}>{p.status === 'paid' ? 'Paid' : 'Waiting'}</Pill>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  )
}
