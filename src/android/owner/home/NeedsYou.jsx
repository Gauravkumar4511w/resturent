// "Needs you now": new orders, guest requests, cash / bank payments and ready food — each with
// its one action, right on the dashboard.
import { useState } from 'react'
import { Card, EmptyState, Tile } from '../../ui/kit.jsx'
import { navigate } from '../../ui/nav.js'
import { toast } from '../../ui/toast.js'
import { dispatchOrder, serveOrder } from '../../store/actions.js'
import { ago, formatINR, itemCount } from '../../store/selectors.js'
import { Act, ConfirmPayment, RequestAction } from '../ui.jsx'
import { methodLabel, plural, requestMeta, tableLabel } from '../lib/owner.js'

const KIND = {
  request: { tint: 'tomato' },
  order: { tint: 'saffron', emoji: '🧾' },
  payment: { tint: 'basil', emoji: '💵' },
  ready: { tint: 'ocean', emoji: '🛎️' },
}

function describe(item, now) {
  const { kind, data } = item
  if (kind === 'request') {
    const m = requestMeta(data.type)
    const status = data.status === 'ack' ? `Seen by ${data.ackBy}` : 'Waiting'
    return { emoji: m.emoji, title: `${tableLabel(item.table)} · ${m.label}`, sub: `${data.guestName} · ${ago(data.at, now)} · ${status}` }
  }
  if (kind === 'order') return { emoji: KIND.order.emoji, title: `${tableLabel(item.table)} · New order ${data.id}`, sub: `${data.guestName} · ${plural(itemCount(data.items), 'item')} · ${ago(data.placedAt, now)}` }
  if (kind === 'payment') {
    const tip = data.tip ? ` + ${formatINR(data.tip)} tip` : ''
    return { emoji: data.method === 'bank' ? '🏦' : KIND.payment.emoji, title: `${tableLabel(item.table)} · ${methodLabel(data.method)} ${formatINR(data.amount)}`, sub: `${data.guestName}${tip} · ${ago(data.at, now)}` }
  }
  return { emoji: KIND.ready.emoji, title: `${tableLabel(item.table)} · ${data.id} is ready`, sub: `${plural(itemCount(data.items), 'item')} · ready ${ago(item.at, now)}` }
}

function Action({ item, by }) {
  if (item.kind === 'request') return <RequestAction q={item.data} by={by} />
  if (item.kind === 'payment') return <ConfirmPayment p={item.data} by={by} />
  if (item.kind === 'order')
    return (
      <Act
        onClick={() => {
          dispatchOrder(item.id, by)
          toast(`${item.id} sent to the kitchen`, { tone: 'success' })
        }}
      >
        Send to kitchen
      </Act>
    )
  return (
    <Act
      variant="ink"
      onClick={() => {
        serveOrder(item.id, by)
        toast(`${item.id} served at ${tableLabel(item.table)}`, { tone: 'success' })
      }}
    >
      Mark served
    </Act>
  )
}

const LIMIT = 6

export default function NeedsYou({ items, now, by }) {
  const [all, setAll] = useState(false)
  if (!items.length)
    return (
      <Card className="py-1">
        <EmptyState emoji="🎉" title="All caught up" body="New orders, guest requests and payments to confirm will show up here." className="py-6" />
      </Card>
    )
  const shown = all ? items : items.slice(0, LIMIT)
  return (
    <Card className="overflow-hidden">
      <ul aria-label="Needs you now" className="divide-y divide-line/70">
        {shown.map((item) => {
          const d = describe(item, now)
          return (
            <li key={item.key} className="flex flex-wrap items-center gap-x-2 gap-y-1 py-2.5 pr-3 pl-2">
              <button type="button" onClick={() => navigate(`/o/tables/${item.table}`)} className="flex min-h-11 min-w-0 flex-1 basis-44 cursor-pointer items-center gap-3 rounded-2xl px-2 py-1 text-left transition hover:bg-canvas-2" aria-label={`${d.title}. ${d.sub}. Open table`}>
                <Tile tint={KIND[item.kind].tint} emoji={d.emoji} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14.5px] font-bold text-ink-900">{d.title}</span>
                  <span className="mt-0.5 block truncate text-[12.5px] text-ink-500">{d.sub}</span>
                </span>
              </button>
              <div className="ml-auto">
                <Action item={item} by={by} />
              </div>
            </li>
          )
        })}
      </ul>
      {items.length > LIMIT && (
        <button type="button" onClick={() => setAll((v) => !v)} className="min-h-11 w-full cursor-pointer border-t border-line/70 text-[14px] font-bold text-tomato-700 hover:bg-tomato-50" aria-expanded={all}>
          {all ? 'Show less' : `Show all ${items.length}`}
        </button>
      )}
    </Card>
  )
}
