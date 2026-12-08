import { ArrowRight, BellRing, Clock, Users } from 'lucide-react'
import { formatINR } from '../../data/menu.js'
import { fmtTime, itemCount, METHOD_LABEL, mmss, orderStage, REQUEST_TYPES } from '../store/selectors.js'
import Sheet from '../ui/Sheet.jsx'
import StatusPill from '../ui/StatusPill.jsx'
import { ITEM_STATUS, ORDER_STAGE, PAYMENT_STATUS, REQUEST_STATUS, TABLE_STATUS } from '../ui/status.js'
import { fmtSeated } from './metrics.js'

/** Read-only detail for one table on the floor map: guests, requests, orders and bill. */
export default function TableSheet({ table, now, onClose }) {
  const t = table
  const meta = t ? TABLE_STATUS[t.status] : null
  const guests = t?.session?.guests ?? []
  return (
    <Sheet
      open={Boolean(t)}
      onClose={onClose}
      size="lg"
      title={t ? `Table ${t.id.slice(1)}` : ''}
      subtitle={t ? (t.session ? `${meta.label} · ${guests.length} guests at ${t.seats} seats · seated ${fmtSeated(now - t.session.openedAt)}` : `Free · ${t.seats} seats`) : ''}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-ink-500">Staff act on tables from the staff console.</p>
          <a href="/app/staff" className="btn-ink !py-2 text-xs">
            Open staff console <ArrowRight className="size-3.5" aria-hidden="true" />
          </a>
        </div>
      }
    >
      {t && !t.session && <p className="text-sm text-ink-700">Nobody is seated here. The table opens as soon as a guest scans its QR code.</p>}
      {t?.session && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill meta={meta}>
              <span className={`size-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
              {meta.label}
            </StatusPill>
            <span className="chip chip-neutral">
              <Clock className="size-3.5" aria-hidden="true" />
              Opened {fmtTime(t.session.openedAt)}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-paper-2 px-3 py-1 text-xs font-semibold text-ink-700 ring-1 ring-line">
              <Users className="size-3.5 shrink-0" aria-hidden="true" />
              {guests.map((g) => g.name).join(', ')}
            </span>
          </div>

          {t.help.length > 0 && (
            <section aria-labelledby="ts-help">
              <h3 id="ts-help" className="text-sm font-bold text-ink-900">
                Guest requests
              </h3>
              <ul className="mt-2 space-y-2">
                {t.help.map((q) => (
                  <li key={q.id} className="flex items-center gap-3 rounded-2xl bg-tomato-50 px-3 py-2 ring-1 ring-tomato-200">
                    <BellRing className="size-4 text-tomato-700" aria-hidden="true" />
                    <span className="text-sm font-bold text-ink-900">{REQUEST_TYPES[q.type]?.label ?? q.type}</span>
                    <span className="text-xs text-ink-700">from {q.guestName}</span>
                    <StatusPill meta={REQUEST_STATUS[q.status]} className="ml-auto">
                      {q.status === 'ack' && q.ackBy ? `${q.ackBy} on the way` : REQUEST_STATUS[q.status].label}
                    </StatusPill>
                    <span className="font-mono text-xs text-ink-900">{mmss(now - q.at)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="ts-orders">
            <h3 id="ts-orders" className="text-sm font-bold text-ink-900">
              Orders ({t.orders.length})
            </h3>
            {t.orders.length === 0 && <p className="mt-1 text-sm text-ink-500">Nothing ordered yet.</p>}
            <ul className="mt-2 space-y-3">
              {t.orders.map((o) => {
                const stage = orderStage(o)
                return (
                  <li key={o.id} className="well p-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-ink-900">{o.id}</span>
                      <StatusPill meta={ORDER_STAGE[stage]} />
                      <span className="text-xs text-ink-500">
                        {o.guestName} · {itemCount(o.items)} items · placed {fmtTime(o.placedAt)}
                      </span>
                      <span className="ml-auto font-mono text-sm text-ink-900">{formatINR(o.subtotal)}</span>
                    </div>
                    <ul className="mt-2 divide-y divide-line">
                      {o.items.map((i) => (
                        <li key={i.lineId} className="flex flex-wrap items-center gap-x-2 gap-y-1 py-1.5 text-sm">
                          <span aria-hidden="true">{i.emoji}</span>
                          <span className="font-mono text-ink-900">{i.qty}×</span>
                          <span className="min-w-0 font-semibold text-ink-900">{i.name}</span>
                          <span className="text-xs text-ink-500">
                            {[i.portion === 'Half' ? 'Half' : null, i.spice, i.station].filter(Boolean).join(' · ')}
                          </span>
                          <StatusPill meta={ITEM_STATUS[i.status]} className="ml-auto" />
                        </li>
                      ))}
                    </ul>
                  </li>
                )
              })}
            </ul>
          </section>

          {t.bill && t.bill.total > 0 && (
            <section aria-labelledby="ts-bill">
              <h3 id="ts-bill" className="text-sm font-bold text-ink-900">
                Bill
              </h3>
              <dl className="well mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 p-3 text-sm sm:grid-cols-4">
                <BillFigure label="Total incl. GST" value={t.bill.total} strong />
                <BillFigure label="Paid" value={t.bill.paid} />
                <BillFigure label="Waiting to confirm" value={t.bill.pending} />
                <BillFigure label="Still owed" value={t.bill.remaining} strong={t.bill.remaining > 0} />
              </dl>
              {t.bill.payments.length > 0 && (
                <ul className="mt-2 space-y-1.5">
                  {t.bill.payments.map((p) => (
                    <li key={p.id} className="flex flex-wrap items-center gap-2 text-xs text-ink-700">
                      <span className="font-semibold text-ink-900">{p.guestName}</span>
                      <span>{METHOD_LABEL[p.method] ?? p.method}</span>
                      <span className="text-ink-500">{fmtTime(p.at)}</span>
                      <StatusPill meta={PAYMENT_STATUS[p.status]} />
                      <span className="ml-auto font-mono text-ink-900">
                        {formatINR(p.amount)}
                        {p.tip > 0 && <span className="text-ink-500"> + {formatINR(p.tip)} tip</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>
      )}
    </Sheet>
  )
}

function BillFigure({ label, value, strong }) {
  return (
    <div>
      <dt className="text-xs text-ink-500">{label}</dt>
      <dd className={`font-mono ${strong ? 'font-bold text-ink-900' : 'text-ink-700'}`}>{formatINR(value)}</dd>
    </div>
  )
}
