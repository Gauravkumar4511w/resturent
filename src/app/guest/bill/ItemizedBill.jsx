import { useId } from 'react'
import { ChevronDown, CookingPot } from 'lucide-react'
import { formatINR } from '../../../data/menu.js'
import { TAX_RATE, fmtTime, itemCount, orderStage } from '../../store/selectors.js'
import { CARD, CARD_TITLE, COLLAPSED_LINES, MINI_LABEL } from './billCopy.js'
import GuestAvatar, { SharedAvatar } from './GuestAvatar.jsx'
import { lineTotal } from './split.js'

/**
 * Every line of every order at the table, with who ordered it, then subtotal,
 * GST and total. Collapsed to the first few lines so the split and payment
 * controls stay close.
 */
export default function ItemizedBill({ bill, guestsById, expanded, onToggle }) {
  const uid = useId()
  const listId = `${uid}-lines`
  // Rows drive the collapse; counts shown to guests are by quantity, like the order card ("2× Paneer Tikka" = 2 items).
  const rows = bill.lines.length
  const total = itemCount(bill.lines)
  const limit = expanded ? Infinity : COLLAPSED_LINES

  // Keep order groups, but only as many lines as the collapsed view allows.
  let shown = 0
  const groups = []
  for (const o of bill.orders) {
    if (shown >= limit) break
    const lines = bill.lines.filter((l) => l.orderId === o.id).slice(0, limit - shown)
    shown += lines.length
    groups.push({ order: o, lines })
  }

  const cookingItems = bill.orders.filter((o) => orderStage(o) !== 'served').reduce((n, o) => n + itemCount(o.items), 0)

  return (
    <section aria-labelledby={`${uid}-title`} className={CARD}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 id={`${uid}-title`} className={CARD_TITLE}>
          Itemized bill
        </h2>
        <p className="shrink-0 text-xs font-semibold text-ink-500">
          {total} {total === 1 ? 'item' : 'items'} · {bill.orders.length} {bill.orders.length === 1 ? 'order' : 'orders'}
        </p>
      </div>
      {cookingItems > 0 && (
        <p className="mt-2 flex items-start gap-2 rounded-2xl bg-saffron-50 px-3 py-2 text-xs leading-snug text-ink-700 ring-1 ring-saffron-100">
          <CookingPot className="mt-px size-4 shrink-0 text-saffron-700" aria-hidden="true" />
          <span>
            {cookingItems === 1 ? '1 dish is' : `${cookingItems} dishes are`} still on the way. You can pay now or after you eat.
          </span>
        </p>
      )}

      <ul id={listId} className="mt-1">
        {groups.map(({ order, lines }) => (
          <li key={order.id} className="mt-3">
            <p className={MINI_LABEL}>
              Order {order.id} · {fmtTime(order.placedAt)}
            </p>
            <ul className="mt-1 divide-y divide-line">
              {lines.map((l) => (
                <LineRow key={l.lineId} line={l} guest={guestsById[l.guestId]} />
              ))}
            </ul>
          </li>
        ))}
      </ul>

      {rows > COLLAPSED_LINES && (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={onToggle}
          className="mt-1 inline-flex cursor-pointer items-center gap-1 rounded-md py-1 text-[13px] font-bold text-ocean-700 underline-offset-2 hover:underline"
        >
          {expanded ? 'Show fewer items' : `Show all ${total} items`}
          <ChevronDown className={`size-4 transition-transform ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      )}

      <dl className="mt-3 space-y-1.5 border-t border-line-strong pt-3 text-sm text-ink-700">
        <Row label="Subtotal" value={formatINR(bill.subtotal)} />
        <Row label={`GST ${Math.round(TAX_RATE * 100)}%`} value={formatINR(bill.tax)} />
        <div className="flex items-baseline justify-between gap-3 pt-1 text-base font-extrabold text-ink-900">
          <dt>Total</dt>
          <dd className="mono">{formatINR(bill.total)}</dd>
        </div>
        {(bill.paid > 0 || bill.pending > 0) && (
          <div className="space-y-1.5 border-t border-dashed border-line-strong pt-2">
            {bill.paid > 0 && <Row label="Paid" value={`−${formatINR(bill.paid)}`} valueClass="text-basil-700" />}
            {bill.pending > 0 && <Row label="Waiting for staff to confirm" value={`−${formatINR(bill.pending)}`} valueClass="text-saffron-700" />}
            <div className="flex items-baseline justify-between gap-3 font-extrabold text-ink-900">
              <dt>Left to pay</dt>
              <dd className="mono">{formatINR(bill.remaining)}</dd>
            </div>
          </div>
        )}
      </dl>
    </section>
  )
}

function Row({ label, value, valueClass = '' }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt>{label}</dt>
      <dd className={`mono ${valueClass}`}>{value}</dd>
    </div>
  )
}

function LineRow({ line, guest }) {
  const details = []
  if (line.portion === 'Half') details.push('Half')
  if (line.spice) details.push(`${line.spice} spice`)
  if (line.combo) details.push(line.combo)
  if (line.reward) details.push(line.reward)
  if (line.qty > 1 && line.unit > 0) details.push(`${formatINR(line.unit)} each`)
  const free = line.unit === 0

  return (
    <li className="flex gap-3 py-2.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-paper-2 text-lg" aria-hidden="true">
        {line.emoji}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-baseline justify-between gap-3">
          <span className="min-w-0 text-sm leading-snug font-bold text-ink-900">
            <span className="mono font-semibold text-ink-500">{line.qty}×</span> {line.name}
          </span>
          <span className={`mono shrink-0 text-sm font-bold ${free ? 'text-basil-700' : 'text-ink-900'}`}>
            {free ? 'Free' : formatINR(lineTotal(line))}
          </span>
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-snug text-ink-500">
          {details.length > 0 && <span>{details.join(' · ')}</span>}
          {guest ? (
            <span className="inline-flex items-center gap-1 font-semibold text-ink-700">
              <GuestAvatar guest={guest} size="xs" />
              <span className="sr-only">Ordered by </span>
              {guest.isMe ? 'You' : guest.name}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 font-semibold text-ink-700">
              <SharedAvatar size="xs" />
              Shared
            </span>
          )}
        </p>
      </div>
    </li>
  )
}
