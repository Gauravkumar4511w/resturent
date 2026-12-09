import { useEffect, useRef, useState } from 'react'
import { Armchair, BadgeCheck, BrushCleaning, ExternalLink, HandPlatter, Info, Send, StickyNote, UserRound } from 'lucide-react'
import { formatINR } from '../../data/menu.js'
import { fmtTime, orderStage, tableView } from '../store/selectors.js'
import Sheet from '../ui/Sheet.jsx'
import StatusPill from '../ui/StatusPill.jsx'
import { ORDER_STAGE, PAYMENT_STATUS, TABLE_STATUS } from '../ui/status.js'
import { OrderLines, PayIcon } from './bits.jsx'
import { RequestRow } from './RequestQueue.jsx'
import { clearTable, confirmPaid, markServed, sendToKitchen } from './staffActions.js'
import { useStaff } from './staffContext.js'
import { BTN, CONFIRM_LABEL, payLabel, tableName } from './staffData.js'

const H3 = 'flex items-center gap-2 font-display text-base font-bold tracking-tight text-ink-900'

/** Table details (S3 drill-down): guests, requests, orders with stage, bill and actions. */
export default function TableSheet({ tableId, onClose }) {
  const { s } = useStaff()
  const t = tableId && s.tables[tableId] ? tableView(s, tableId) : null
  const guests = t?.session?.guests.length ?? 0
  const subtitle = !t
    ? undefined
    : t.session
      ? `${t.seats} seats · ${guests} ${guests === 1 ? 'guest' : 'guests'} · seated since ${fmtTime(t.session.openedAt)}`
      : `${t.seats} seats · free`
  return (
    <Sheet
      open={!!t}
      onClose={onClose}
      size="lg"
      title={t ? tableName(t.id) : 'Table'}
      subtitle={subtitle}
      footer={t?.session ? <ClearFooter key={t.session.id} t={t} onCleared={onClose} /> : null}
    >
      {t && (t.session ? <SessionDetail t={t} /> : <FreeTable t={t} />)}
    </Sheet>
  )
}

function GuestLink({ id }) {
  return (
    <a
      href={`/app/guest?table=${id}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 rounded-full px-1 text-xs font-bold text-tomato-700 underline-offset-2 hover:underline"
    >
      <ExternalLink className="size-3.5" aria-hidden="true" />
      Guest view of {id}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}

function FreeTable({ t }) {
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3 rounded-2xl bg-paper-2/70 p-4 ring-1 ring-line">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-white text-ink-700 ring-1 ring-line">
          <Armchair className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="font-bold text-ink-900">Nobody is seated here.</p>
          <p className="mt-0.5 text-sm text-ink-500">The table opens as soon as a guest scans the QR code on it. No app or login needed.</p>
        </div>
      </div>
      <GuestLink id={t.id} />
    </div>
  )
}

function SessionDetail({ t }) {
  const openHelp = t.help.filter((q) => q.status === 'open').length
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <StatusPill meta={TABLE_STATUS[t.status]} />
        {openHelp > 0 && <span className="chip bg-tomato-600 py-0.5 text-[11px] font-bold text-white">Help needed</span>}
        <span className="ml-auto">
          <GuestLink id={t.id} />
        </span>
      </div>

      <section aria-labelledby="sheet-guests-h">
        <h3 id="sheet-guests-h" className={H3}>
          Guests
        </h3>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {t.session.guests.map((g) => (
            <li key={g.id} className="chip chip-neutral">
              <UserRound className="size-3.5" aria-hidden="true" />
              {g.name}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="sheet-help-h">
        <h3 id="sheet-help-h" tabIndex={-1} className={H3}>
          Requests
        </h3>
        {t.help.length ? (
          <ul className="mt-2 divide-y divide-line overflow-hidden rounded-2xl ring-1 ring-line">
            {t.help.map((q) => (
              <RequestRow key={q.id} q={q} scope="sheet" doneFocusId="sheet-help-h" showTable={false} />
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-sm text-ink-500">No open requests from this table.</p>
        )}
      </section>

      <div className="grid gap-5 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section aria-labelledby="sheet-orders-h" className="min-w-0">
          <h3 id="sheet-orders-h" tabIndex={-1} className={H3}>
            Orders <span className="mono text-sm text-ink-500">{t.orders.length}</span>
          </h3>
          {t.orders.length ? (
            <ul className="mt-2 space-y-3">
              {t.orders.map((o) => (
                <SheetOrder key={o.id} o={o} />
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-sm text-ink-500">No orders yet. The guests are still choosing.</p>
          )}
        </section>
        <section aria-labelledby="sheet-bill-h" className="min-w-0">
          <h3 id="sheet-bill-h" tabIndex={-1} className={H3}>
            Bill
          </h3>
          <BillDetail t={t} />
        </section>
      </div>
    </div>
  )
}

function SheetOrder({ o }) {
  const { by } = useStaff()
  const stage = orderStage(o)
  return (
    <li className="rounded-2xl bg-white p-3 ring-1 ring-line">
      <div className="flex flex-wrap items-center gap-2">
        <h4 className="text-sm font-bold text-ink-900">
          Order <span className="mono">{o.id}</span>
        </h4>
        <StatusPill meta={ORDER_STAGE[stage]} />
        <span className="ml-auto text-xs text-ink-500">
          {fmtTime(o.placedAt)} · {o.guestName || 'Guest'}
        </span>
      </div>
      <div className="mt-2.5">
        <OrderLines order={o} showStatus={!!o.dispatchedAt && !o.servedAt} />
      </div>
      {o.note && (
        <p className="mt-2 flex items-start gap-2 rounded-xl bg-saffron-50 px-3 py-2 text-sm text-ink-800 ring-1 ring-saffron-200">
          <StickyNote className="mt-0.5 size-4 shrink-0 text-saffron-700" aria-hidden="true" />
          <span>
            <strong className="font-bold text-ink-900">Note:</strong> {o.note}
          </span>
        </p>
      )}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5">
        <span className="mono text-sm font-bold text-ink-900">{formatINR(o.subtotal)}</span>
        {!o.dispatchedAt && (
          <button type="button" onClick={() => sendToKitchen(o, by, 'sheet-orders-h')} className={`${BTN.primary} ${BTN.sm}`}>
            <Send className="size-3.5" aria-hidden="true" />
            Dispatch to kitchen
            <span className="sr-only">: order {o.id}</span>
          </button>
        )}
        {stage === 'ready' && (
          <button type="button" onClick={() => markServed(o, by, 'sheet-orders-h')} className={`${BTN.basil} ${BTN.sm}`}>
            <HandPlatter className="size-3.5" aria-hidden="true" />
            Mark served
            <span className="sr-only">: order {o.id}</span>
          </button>
        )}
      </div>
    </li>
  )
}

function Row({ label, value, cls = 'text-ink-700', strong = false }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className={strong ? 'font-bold text-ink-900' : 'text-ink-500'}>{label}</dt>
      <dd className={`mono ${strong ? 'font-bold' : 'font-semibold'} ${cls}`}>{formatINR(value)}</dd>
    </div>
  )
}

function BillDetail({ t }) {
  const { by } = useStaff()
  const b = t.bill
  return (
    <>
      <dl className="mt-2 space-y-1 rounded-2xl bg-paper-2/70 p-3 text-sm ring-1 ring-line">
        <Row label="Subtotal" value={b.subtotal} />
        <Row label="GST 5%" value={b.tax} />
        <Row label="Total" value={b.total} cls="text-ink-900" strong />
        <div className="my-1.5 border-t border-line-strong" aria-hidden="true" />
        <Row label="Paid" value={b.paid} cls="text-basil-700" />
        <Row label="Waiting for staff" value={b.pending} cls="text-saffron-700" />
        <Row label="Still owed" value={b.remaining} cls={b.remaining > 0 ? 'text-tomato-700' : 'text-ink-500'} strong />
        {b.tips > 0 && <Row label="Tips" value={b.tips} />}
      </dl>
      {b.payments.length > 0 && (
        <ul aria-label="Payments" className="mt-3 space-y-2">
          {b.payments.map((p) => (
            <li key={p.id} className="rounded-xl bg-white p-2.5 ring-1 ring-line">
              <div className="flex items-center gap-2 text-sm">
                <PayIcon method={p.method} className="size-4 shrink-0 text-ink-500" />
                <span className="min-w-0 flex-1 truncate">
                  <strong className="font-bold text-ink-900">{payLabel(p.method)}</strong> · {p.guestName || 'Guest'}
                </span>
                <span className="mono font-bold text-ink-900">{formatINR(p.amount + p.tip)}</span>
              </div>
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5">
                  <StatusPill meta={PAYMENT_STATUS[p.status]} />
                  {p.tip > 0 && <span className="text-[11px] text-ink-500">incl. {formatINR(p.tip)} tip</span>}
                </span>
                {p.status === 'pending' && (
                  <button type="button" onClick={() => confirmPaid(p, by, 'sheet-bill-h')} className={`${BTN.basil} ${BTN.xs}`}>
                    <BadgeCheck className="size-3.5" aria-hidden="true" />
                    {CONFIRM_LABEL[p.method] ?? 'Confirm payment'}
                    <span className="sr-only">
                      : {p.guestName || 'Guest'}, {formatINR(p.amount + p.tip)}
                    </span>
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

/** Sheet footer: clear (free) the table — only once it has paid, or if nothing was ordered. Two-step confirm. */
function ClearFooter({ t, onCleared }) {
  const { by } = useStaff()
  const [confirming, setConfirming] = useState(false)
  const toggled = useRef(false)
  const yesRef = useRef(null)
  const clearRef = useRef(null)

  useEffect(() => {
    if (!toggled.current) return
    const el = confirming ? yesRef.current : clearRef.current
    el?.focus()
  }, [confirming])

  const toggle = (v) => {
    toggled.current = true
    setConfirming(v)
  }

  const paid = t.session.status === 'paid'
  const empty = t.bill.total === 0
  const unserved = t.orders.filter((o) => !o.servedAt).length

  if (!paid && !empty) {
    const left = t.bill.remaining + t.bill.pending
    return (
      <p className="flex items-start gap-2 text-sm text-ink-500">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        You can clear this table once the bill is settled ({formatINR(left)} still to pay or confirm).
      </p>
    )
  }

  if (!confirming) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-500">{paid ? 'Paid in full. Clear the table when the guests have left.' : 'Nothing was ordered at this table.'}</p>
        <button ref={clearRef} type="button" onClick={() => toggle(true)} className={`${BTN.secondary} ${BTN.md}`}>
          <BrushCleaning className="size-4" aria-hidden="true" />
          Clear table
        </button>
      </div>
    )
  }

  return (
    <div role="group" aria-labelledby="clear-confirm-q" className="flex flex-wrap items-center justify-between gap-3">
      <p id="clear-confirm-q" className="min-w-0 flex-1 basis-60 text-sm font-semibold text-ink-900">
        Clear {tableName(t.id)}? It becomes free for the next guests and any open requests close.
        {unserved > 0 && (
          <span className="mt-0.5 block font-bold text-tomato-700">
            {unserved} {unserved === 1 ? 'order has' : 'orders have'} not been served yet.
          </span>
        )}
      </p>
      <div className="flex gap-2">
        <button type="button" onClick={() => toggle(false)} className={`${BTN.secondary} ${BTN.md}`}>
          Cancel
        </button>
        <button
          ref={yesRef}
          type="button"
          onClick={() => {
            clearTable(t.id, by, 'floor-h')
            onCleared()
          }}
          className={`${BTN.primary} ${BTN.md}`}
        >
          Yes, clear {t.id}
        </button>
      </div>
    </div>
  )
}
