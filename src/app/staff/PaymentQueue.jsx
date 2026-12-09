import { BadgeCheck, BrushCleaning, Wallet } from 'lucide-react'
import { formatINR } from '../../data/menu.js'
import { fmtTime, sessionBill } from '../store/selectors.js'
import { PayIcon, TableTag, Wait } from './bits.jsx'
import QueuePanel from './QueuePanel.jsx'
import { confirmPaid } from './staffActions.js'
import { useStaff } from './staffContext.js'
import { AGE_LIMITS, ageOf, BTN, CONFIRM_LABEL, isFresh, payLabel, realMs, tableName } from './staffData.js'

/** S6: cash / bank transfers to confirm, and paid tables to clear. */
export default function PaymentQueue({ payments, paidTables, partPaid }) {
  const count = payments.length + paidTables.length
  return (
    <QueuePanel
      id="q-payments"
      title="Payments & tables"
      Icon={Wallet}
      tint="bg-ocean-100 text-ocean-700"
      countCls="bg-ocean-600 text-white"
      count={count}
      hint="Confirm cash and bank transfers, then clear tables that have paid."
      empty="Nothing to settle. Cash and transfers to confirm, and paid tables to clear, show up here."
      footer={partPaid.length > 0 && <StillPaying tables={partPaid} />}
    >
      {payments.map((p) => (
        <PendingPayment key={p.id} p={p} />
      ))}
      {paidTables.map((t) => (
        <PaidTable key={t.id} t={t} />
      ))}
    </QueuePanel>
  )
}

/** Compact "total · paid · waiting · owed" line for a table bill. */
export function BillStrip({ bill }) {
  const cells = [
    { label: 'Total', value: bill.total, cls: 'text-ink-900' },
    { label: 'Paid', value: bill.paid, cls: 'text-basil-700' },
    { label: 'To confirm', value: bill.pending, cls: 'text-saffron-700' },
    { label: 'Still owed', value: bill.remaining, cls: bill.remaining > 0 ? 'text-tomato-700' : 'text-ink-500' },
  ]
  return (
    <dl className="grid grid-cols-2 gap-x-3 gap-y-1 rounded-xl bg-paper-2/70 px-3 py-2 ring-1 ring-line sm:grid-cols-4">
      {cells.map((c) => (
        <div key={c.label} className="min-w-0">
          <dt className="text-[10px] font-bold tracking-wider text-ink-500 uppercase">{c.label}</dt>
          <dd className={`mono text-sm font-bold ${c.cls}`}>{formatINR(c.value)}</dd>
        </div>
      ))}
    </dl>
  )
}

function PendingPayment({ p }) {
  const { s, by, now } = useStaff()
  const bill = sessionBill(s, p.sessionId)
  const collect = p.amount + p.tip
  const waitMs = realMs(p.at, now)
  const fresh = isFresh(p.at, now)
  return (
    <li className={`relative animate-pop-in px-4 py-3.5 ${fresh ? 'bg-ocean-50' : 'bg-white'}`}>
      {fresh && <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-ocean-500" />}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <TableTag table={p.table} />
        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-2xl bg-saffron-100 text-saffron-700">
          <PayIcon method={p.method} className="size-5" />
        </span>
        <div className="min-w-0 flex-1 basis-44">
          <h3 className="text-sm font-bold text-ink-900">
            {payLabel(p.method)} from {p.guestName || 'Guest'}
          </h3>
          <p className="text-xs text-ink-500">
            {p.method === 'cash' ? 'Collect' : 'Check the bank app for'} <strong className="mono font-bold text-ink-900">{formatINR(collect)}</strong>
            {p.tip > 0 && ` (bill ${formatINR(p.amount)} + tip ${formatINR(p.tip)})`}
          </p>
        </div>
        <Wait label="Waiting" ms={waitMs} tone={ageOf(waitMs, ...AGE_LIMITS.payment)} />
      </div>
      <div className="mt-2.5">
        <BillStrip bill={bill} />
      </div>
      <div className="mt-2.5 flex justify-end">
        <button type="button" onClick={() => confirmPaid(p, by, 'q-payments-h')} className={`${BTN.basil} ${BTN.sm}`}>
          <BadgeCheck className="size-4" aria-hidden="true" />
          {CONFIRM_LABEL[p.method] ?? 'Confirm payment'}
          <span className="sr-only">
            : {p.guestName || 'Guest'}, {tableName(p.table)}, {formatINR(collect)}
          </span>
        </button>
      </div>
    </li>
  )
}

function PaidTable({ t }) {
  const { askClear, now } = useStaff()
  const guests = t.session.guests.length
  return (
    <li className="animate-pop-in px-4 py-3.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <TableTag table={t.id} />
        <div className="min-w-0 flex-1 basis-44">
          <h3 className="text-sm font-bold text-ink-900">
            Paid in full · <span className="mono">{formatINR(t.bill.total)}</span>
          </h3>
          <p className="text-xs text-ink-500">
            Settled {fmtTime(t.session.paidAt ?? now)}
            {t.bill.tips > 0 && ` · tips ${formatINR(t.bill.tips)}`} · {guests} {guests === 1 ? 'guest' : 'guests'}
          </p>
        </div>
        <button type="button" onClick={() => askClear(t.id)} aria-haspopup="dialog" className={`${BTN.secondary} ${BTN.sm}`}>
          <BrushCleaning className="size-4" aria-hidden="true" />
          Clear table
          <span className="sr-only"> {t.id}</span>
        </button>
      </div>
    </li>
  )
}

function StillPaying({ tables }) {
  return (
    <div className="border-t border-line bg-paper-2/60 px-4 py-3">
      <p className="text-[11px] font-bold tracking-wider text-ink-500 uppercase">Still paying at the table</p>
      <ul className="mt-1.5 flex flex-wrap gap-1.5">
        {tables.map((t) => (
          <li key={t.id} className="chip bg-white text-ink-700 ring-1 ring-line">
            <span className="mono font-bold text-ink-900">{t.id}</span> {formatINR(t.bill.remaining)} owed
          </li>
        ))}
      </ul>
    </div>
  )
}
