import { ChefHat, HandPlatter, Inbox, Send, StickyNote } from 'lucide-react'
import { formatINR } from '../../data/menu.js'
import { fmtTime, itemCount, orderRemainingMs } from '../store/selectors.js'
import { OrderLines, TableTag, Wait } from './bits.jsx'
import QueuePanel from './QueuePanel.jsx'
import { markServed, sendAllToKitchen, sendToKitchen } from './staffActions.js'
import { useStaff } from './staffContext.js'
import { AGE_LIMITS, ageOf, BTN, isFresh, itemsSummary, kitchenProgress, orderReadyAt, realMs, tableName } from './staffData.js'

/* --------------------------------------------------------------- new orders */

/** S1 + S2: orders placed by guests, waiting for staff to check and dispatch. */
export function NewOrdersQueue({ orders }) {
  const { by } = useStaff()
  return (
    <QueuePanel
      id="q-orders"
      title="New orders"
      Icon={Inbox}
      tint="bg-saffron-100 text-saffron-700"
      countCls="bg-saffron-300 text-ink-900"
      count={orders.length}
      hint="Check each order, then send it to the kitchen display."
      empty="No orders waiting. They appear here the moment a guest places one."
      action={
        orders.length > 1 && (
          <button type="button" onClick={() => sendAllToKitchen(orders, by, 'q-orders-h')} className={`${BTN.ink} ${BTN.sm}`}>
            <Send className="size-3.5" aria-hidden="true" />
            Dispatch all {orders.length}
          </button>
        )
      }
    >
      {orders.map((o, i) => (
        <NewOrderCard key={o.id} order={o} newest={i === 0 && orders.length > 1} />
      ))}
    </QueuePanel>
  )
}

function NewOrderCard({ order, newest }) {
  const { by, now } = useStaff()
  const waitMs = realMs(order.placedAt, now)
  const fresh = isFresh(order.placedAt, now)
  const n = itemCount(order.items)
  const headId = `o-${order.id.replace('#', '')}-h`
  return (
    <li className={`relative animate-pop-in px-4 py-4 ${fresh || newest ? 'bg-saffron-50' : 'bg-white'}`}>
      {(fresh || newest) && <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-saffron-400" />}
      <article aria-labelledby={headId}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <TableTag table={order.table} size="lg" />
          <div className="min-w-0 flex-1">
            <h3 id={headId} className="flex flex-wrap items-center gap-x-2 text-sm font-bold text-ink-900">
              Order <span className="mono">{order.id}</span>
              {fresh ? (
                <span className="rounded-full bg-saffron-300 px-2 py-0.5 text-[10px] font-bold tracking-wide text-ink-900 uppercase">Just in</span>
              ) : (
                newest && <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold tracking-wide text-saffron-700 uppercase ring-1 ring-saffron-200">Newest</span>
              )}
            </h3>
            <p className="text-xs text-ink-500">
              {order.guestName || 'Guest'} · placed {fmtTime(order.placedAt)} · {n} {n === 1 ? 'item' : 'items'} · {formatINR(order.subtotal)}
            </p>
          </div>
          <Wait label="Waiting" ms={waitMs} tone={ageOf(waitMs, ...AGE_LIMITS.dispatch)} />
        </div>

        <div className="mt-3 rounded-2xl bg-white p-3 ring-1 ring-line">
          <OrderLines order={order} />
        </div>

        {order.note && (
          <p className="mt-2.5 flex items-start gap-2 rounded-xl bg-saffron-50 px-3 py-2 text-sm text-ink-800 ring-1 ring-saffron-200">
            <StickyNote className="mt-0.5 size-4 shrink-0 text-saffron-700" aria-hidden="true" />
            <span>
              <strong className="font-bold text-ink-900">Note:</strong> {order.note}
            </span>
          </p>
        )}

        <div className="mt-3 flex justify-end">
          <button type="button" onClick={() => sendToKitchen(order, by, 'q-orders-h')} className={`${BTN.primary} ${BTN.md}`}>
            <Send className="size-4" aria-hidden="true" />
            Dispatch to kitchen
            <span className="sr-only">
              : order {order.id}, {tableName(order.table)}
            </span>
          </button>
        </div>
      </article>
    </li>
  )
}

/* ------------------------------------------------------------ ready to serve */

/** S5: the kitchen has bumped every item — take it to the table. */
export function ReadyQueue({ orders }) {
  return (
    <QueuePanel
      id="q-ready"
      title="Ready to serve"
      Icon={HandPlatter}
      tint="bg-basil-100 text-basil-700"
      countCls="bg-basil-600 text-white"
      count={orders.length}
      hint="The kitchen has finished these. Take them out and mark them served."
      empty="Nothing waiting at the pass."
    >
      {orders.map((o) => (
        <ReadyCard key={o.id} order={o} />
      ))}
    </QueuePanel>
  )
}

function ReadyCard({ order }) {
  const { by, now } = useStaff()
  const waitMs = realMs(orderReadyAt(order) || now, now)
  const n = itemCount(order.items)
  return (
    <li className="animate-pop-in px-4 py-3.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <TableTag table={order.table} />
        <div className="min-w-0 flex-1 basis-48">
          <h3 className="text-sm font-bold text-ink-900">
            Order <span className="mono">{order.id}</span>
            <span className="font-semibold text-ink-500">
              {' '}
              · {n} {n === 1 ? 'item' : 'items'}
            </span>
          </h3>
          <p className="line-clamp-2 text-sm text-ink-700">{itemsSummary(order.items)}</p>
        </div>
        <Wait label="Ready" ms={waitMs} tone={ageOf(waitMs, ...AGE_LIMITS.serve)} />
        <button type="button" onClick={() => markServed(order, by, 'q-ready-h')} className={`${BTN.basil} ${BTN.sm}`}>
          <HandPlatter className="size-4" aria-hidden="true" />
          Mark served
          <span className="sr-only">
            : order {order.id}, {tableName(order.table)}
          </span>
        </button>
      </div>
    </li>
  )
}

/* ------------------------------------------------------------ in the kitchen */

/** Read-only: dispatched orders still cooking, with progress. */
export function KitchenQueue({ orders }) {
  return (
    <QueuePanel
      id="q-kitchen"
      title="In the kitchen"
      Icon={ChefHat}
      tint="bg-tomato-100 text-tomato-700"
      countCls="bg-ink-900 text-white"
      count={orders.length}
      hint="Sent orders the cooks are working on. Updates live from the kitchen display."
      empty="The kitchen has nothing on the go."
    >
      {orders.map((o) => (
        <KitchenCard key={o.id} order={o} />
      ))}
    </QueuePanel>
  )
}

function KitchenCard({ order }) {
  const { now, settings } = useStaff()
  const p = kitchenProgress(order)
  const pct = p.total ? Math.round((p.done / p.total) * 100) : 0
  const leftMs = orderRemainingMs(order, settings, now)
  const leftMin = Math.ceil(leftMs / 60_000)
  return (
    <li className="animate-pop-in px-4 py-3.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <TableTag table={order.table} />
        <div className="min-w-0 flex-1 basis-48">
          <h3 className="text-sm font-bold text-ink-900">
            Order <span className="mono">{order.id}</span>
            <span className="font-semibold text-ink-500">
              {' '}
              · {p.done} of {p.total} dishes ready
            </span>
          </h3>
          <p className="text-xs text-ink-500">
            {p.started ? 'Cooking' : 'Waiting for the kitchen to start'} · sent {fmtTime(order.dispatchedAt)}
          </p>
        </div>
        <span className={`mono text-xs font-bold whitespace-nowrap ${leftMs > 0 ? 'text-ink-700' : 'text-saffron-700'}`}>
          {leftMs > 0 ? `About ${leftMin} min left` : 'Due now'}
        </span>
      </div>
      <div aria-hidden="true" className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-paper-2 ring-1 ring-line">
        <div className="h-full rounded-full bg-basil-500 transition-[width] duration-500" style={{ width: `${pct}%` }} />
      </div>
      <ul aria-label={`Stations for ${order.id}`} className="mt-2 flex flex-wrap gap-1.5">
        {p.stations.map((st) => {
          const done = st.done === st.total
          return (
            <li
              key={st.station}
              className={`rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ${done ? 'bg-basil-50 text-basil-700 ring-basil-200' : 'bg-white text-ink-700 ring-line-strong'}`}
            >
              {st.station} {st.done}/{st.total}
              {done && <span className="sr-only"> ready</span>}
            </li>
          )
        })}
      </ul>
    </li>
  )
}
