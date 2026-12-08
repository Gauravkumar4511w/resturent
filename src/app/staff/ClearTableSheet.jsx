import { BrushCleaning } from 'lucide-react'
import { formatINR } from '../../data/menu.js'
import { fmtTime, tableView } from '../store/selectors.js'
import Sheet from '../ui/Sheet.jsx'
import { clearTable } from './staffActions.js'
import { useStaff } from './staffContext.js'
import { BTN, tableName } from './staffData.js'

/** Confirmation before freeing a table from the Payments queue (S6). */
export default function ClearTableSheet({ target, onClose }) {
  const { s, by } = useStaff()
  const tableId = target?.table
  const t = tableId && s.tables[tableId] ? tableView(s, tableId) : null
  // Only for the visit it was asked about, and only while it is still settled (live status):
  // if the table was cleared meanwhile, or ordered more after paying (session back to 'open'),
  // this closes instead of offering to clear a table that owes money.
  const open = !!t?.session && t.session.id === target.sessionId && (t.session.status === 'paid' || t.bill.total === 0)
  const unserved = t?.orders.filter((o) => !o.servedAt).length ?? 0
  const owed = t?.bill ? t.bill.remaining + t.bill.pending : 0
  const guests = t?.session?.guests.length ?? 0

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={t ? `Clear ${tableName(t.id)}?` : 'Clear table'}
      subtitle={t?.session ? `${guests} ${guests === 1 ? 'guest' : 'guests'} · seated since ${fmtTime(t.session.openedAt)}` : undefined}
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" onClick={onClose} className={`${BTN.secondary} ${BTN.md}`}>
            Keep it
          </button>
          <button
            type="button"
            onClick={() => {
              clearTable(tableId, by, 'q-payments-h')
              onClose()
            }}
            className={`${BTN.primary} ${BTN.md}`}
          >
            <BrushCleaning className="size-4" aria-hidden="true" />
            Clear {tableId}
          </button>
        </div>
      }
    >
      {t?.session && (
        <div className="space-y-3 text-sm">
          <dl className="grid grid-cols-2 gap-2">
            <div className="rounded-2xl bg-basil-50 px-3 py-2 ring-1 ring-basil-200">
              <dt className="text-[11px] font-bold tracking-wider text-basil-700 uppercase">Paid</dt>
              <dd className="mono text-lg font-bold text-ink-900">{formatINR(t.bill.paid)}</dd>
            </div>
            <div className="rounded-2xl bg-paper-2/70 px-3 py-2 ring-1 ring-line">
              <dt className="text-[11px] font-bold tracking-wider text-ink-500 uppercase">Tips</dt>
              <dd className="mono text-lg font-bold text-ink-900">{formatINR(t.bill.tips)}</dd>
            </div>
          </dl>
          <p className="text-ink-700">
            Clearing ends this table&rsquo;s visit and marks it free for the next guests. Any open requests at the table are closed. Do it once the guests have left.
          </p>
          {owed > 0 && <p className="rounded-xl bg-tomato-50 px-3 py-2 font-bold text-tomato-700 ring-1 ring-tomato-200">{formatINR(owed)} is not settled yet.</p>}
          {unserved > 0 && (
            <p className="rounded-xl bg-saffron-50 px-3 py-2 font-bold text-saffron-700 ring-1 ring-saffron-200">
              {unserved} {unserved === 1 ? 'order has' : 'orders have'} not been served yet.
            </p>
          )}
        </div>
      )}
    </Sheet>
  )
}
