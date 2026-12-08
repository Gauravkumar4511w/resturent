import { Banknote, CreditCard, Landmark, Smartphone, TriangleAlert, Wallet } from 'lucide-react'
import StatusPill from '../ui/StatusPill.jsx'
import { ITEM_STATUS } from '../ui/status.js'
import { useStaff } from './staffContext.js'
import { AGE_TEXT, fmtWait, guestName, itemTags, tableName } from './staffData.js'

/** Dark table badge ("T7") that opens the table details sheet. */
export function TableTag({ table, size = 'md' }) {
  const { openTable } = useStaff()
  return (
    <button
      type="button"
      onClick={() => openTable(table)}
      aria-haspopup="dialog"
      aria-label={`${table}: open ${tableName(table)} details`}
      className={`mono inline-flex shrink-0 items-center justify-center rounded-xl bg-ink-900 font-bold text-white transition hover:bg-ink-700 active:scale-[0.97] ${
        size === 'lg' ? 'h-11 min-w-12 px-2.5 text-base' : 'h-9 min-w-11 px-2 text-sm'
      }`}
    >
      {table}
    </button>
  )
}

/** Ticking wait ("Waiting 3:20") colored by age; a late wait also gets an icon + hidden text. */
export function Wait({ label, ms, tone = 'ok', className = '' }) {
  return (
    <span className={`mono inline-flex items-center gap-1 text-xs font-bold whitespace-nowrap ${AGE_TEXT[tone]} ${className}`}>
      {tone === 'late' && <TriangleAlert className="size-3.5" aria-hidden="true" />}
      {label} {fmtWait(ms)}
      {tone === 'late' && <span className="sr-only">, waiting long</span>}
    </span>
  )
}

/** Small option chips for an order line. */
export function ItemTags({ item }) {
  const tags = itemTags(item)
  if (!tags.length) return null
  return (
    <span className="mt-1 flex flex-wrap gap-1">
      {tags.map((t) => (
        <span key={t.key} className={`rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ${t.cls}`}>
          {t.label}
        </span>
      ))}
    </span>
  )
}

/** Full item list of an order: qty, dish, who ordered it, options; optionally each item's kitchen status. */
export function OrderLines({ order, showStatus = false }) {
  const { s } = useStaff()
  return (
    <ul className="space-y-2">
      {order.items.map((it) => {
        const who = guestName(s, order.sessionId, it.guestId)
        return (
          <li key={it.lineId} className="flex items-start gap-2.5 text-sm">
            <span className="mono w-8 shrink-0 pt-px text-right font-bold text-ink-900">{it.qty}×</span>
            <span aria-hidden="true" className="w-5 shrink-0 text-center">
              {it.emoji}
            </span>
            <span className="min-w-0 flex-1">
              <span className="font-semibold text-ink-900">{it.name}</span>
              {who && <span className="text-xs text-ink-500"> · for {who}</span>}
              <ItemTags item={it} />
            </span>
            {showStatus && <StatusPill meta={ITEM_STATUS[it.status] ?? ITEM_STATUS.queued} />}
          </li>
        )
      })}
    </ul>
  )
}

/** Icon for a payment method (decorative). */
export function PayIcon({ method, className = 'size-4' }) {
  if (method === 'cash') return <Banknote className={className} aria-hidden="true" />
  if (method === 'bank') return <Landmark className={className} aria-hidden="true" />
  if (method === 'card') return <CreditCard className={className} aria-hidden="true" />
  if (method === 'apple' || method === 'google') return <Smartphone className={className} aria-hidden="true" />
  return <Wallet className={className} aria-hidden="true" />
}
