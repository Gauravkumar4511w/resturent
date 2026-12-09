// Order cards for the New and Ready lanes, and the compact Served row.
import { Send, HandPlatter } from 'lucide-react'
import { Card, Button, Pill } from '../../ui/kit.jsx'
import { navigate } from '../../ui/nav.js'
import { toast } from '../../ui/toast.js'
import { dispatchOrder, serveOrder } from '../../store/actions.js'
import { ago, formatINR, fmtTime, itemCount, mmss, elapsedMs } from '../../store/selectors.js'
import { OrderLines } from '../ui.jsx'
import { plural, tableLabel, tableNo } from '../lib/owner.js'

function TableBadge({ table }) {
  return (
    <button type="button" onClick={() => navigate(`/o/tables/${table}`)} className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-2xl bg-ink-900 text-white shadow-[0_3px_0_#000] transition active:translate-y-0.5" aria-label={`Open ${tableLabel(table)}`}>
      <span className="text-[9px] leading-none font-bold tracking-[0.12em] text-white/70 uppercase">Table</span>
      <span className="-mt-1 font-gmono text-[19px] leading-none font-bold">{tableNo(table)}</span>
    </button>
  )
}

/** New order waiting for staff: everything the kitchen needs to know + Send to kitchen. */
export function NewOrderCard({ o, s, now, by }) {
  const waited = elapsedMs(o.placedAt, s.settings, now)
  return (
    <Card tint="saffron" className="p-4 animate-pop-in">
      <div className="flex items-center gap-3">
        <TableBadge table={o.table} />
        <div className="min-w-0 flex-1">
          <p className="text-[16px] font-extrabold tracking-[-0.02em] text-ink-900">
            {o.id} <span className="font-semibold text-ink-500">· {o.guestName}</span>
          </p>
          <p className="text-[12.5px] text-ink-500">
            {plural(itemCount(o.items), 'item')} · {formatINR(o.subtotal)} · placed {fmtTime(o.placedAt)}
          </p>
        </div>
        <Pill tint="tomato" className="font-gmono">
          {mmss(waited)}
        </Pill>
      </div>
      <OrderLines items={o.items} className="mt-3 rounded-2xl bg-white/80 px-3 py-2 ring-1 ring-line/70" />
      {o.note && <p className="mt-2 rounded-xl bg-white/80 px-3 py-2 text-[13px] text-ink-800 ring-1 ring-saffron-200">📝 {o.note}</p>}
      <Button
        block
        icon={Send}
        className="mt-3"
        onClick={() => {
          dispatchOrder(o.id, by)
          toast(`${o.id} sent to the kitchen`, { tone: 'success' })
        }}
      >
        Send to kitchen
      </Button>
    </Card>
  )
}

/** Food is up: hand it over. */
export function ReadyOrderCard({ o, now, by }) {
  const readyAt = Math.max(...o.items.map((i) => i.readyAt || 0))
  return (
    <Card tint="basil" className="p-4 animate-pop-in">
      <div className="flex items-center gap-3">
        <TableBadge table={o.table} />
        <div className="min-w-0 flex-1">
          <p className="text-[16px] font-extrabold tracking-[-0.02em] text-ink-900">
            {o.id} <span className="font-semibold text-ink-500">· {o.guestName}</span>
          </p>
          <p className="text-[12.5px] text-ink-500">Ready {readyAt ? ago(readyAt, now) : 'now'} · take it to the table</p>
        </div>
        <Pill tint="basil" dot>
          Ready
        </Pill>
      </div>
      <OrderLines items={o.items} className="mt-3 rounded-2xl bg-white/80 px-3 py-2 ring-1 ring-line/70" />
      <Button
        block
        variant="ink"
        icon={HandPlatter}
        className="mt-3"
        onClick={() => {
          serveOrder(o.id, by)
          toast(`${o.id} served at ${tableLabel(o.table)}`, { tone: 'success' })
        }}
      >
        Mark served
      </Button>
    </Card>
  )
}

/** One served order today (compact). */
export function ServedRow({ o }) {
  return (
    <li>
      <button type="button" onClick={() => navigate(`/o/tables/${o.table}`)} className="flex min-h-14 w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left transition hover:bg-canvas-2/70">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-canvas-2 font-gmono text-[14px] font-bold text-ink-800 ring-1 ring-line">{tableNo(o.table)}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14.5px] font-semibold text-ink-900">
            {o.id} · {o.items.map((i) => i.name).slice(0, 2).join(', ')}
            {o.items.length > 2 ? ` +${o.items.length - 2}` : ''}
          </span>
          <span className="block text-[12.5px] text-ink-500">
            {tableLabel(o.table)} · served {fmtTime(o.servedAt)}
          </span>
        </span>
        <span className="font-gmono text-[14px] font-bold text-ink-900">{formatINR(o.subtotal)}</span>
      </button>
    </li>
  )
}
