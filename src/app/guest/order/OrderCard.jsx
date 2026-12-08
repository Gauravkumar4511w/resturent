import { useId } from 'react'
import { ChevronDown, StickyNote } from 'lucide-react'
import { fmtTime, orderStage } from '../../store/selectors.js'
import { formatINR } from '../../../data/menu.js'
import StatusPill from '../../ui/StatusPill.jsx'
import { ORDER_STAGE } from '../../ui/status.js'
import { CountdownPanel, ItemList, MiniCountdown, StageStepper, Timeline } from './OrderParts.jsx'
import { STAGE_INDEX, STAGE_THEME, guestName, itemTotal, orderAmount, readyQty, stageMessage } from './orderModel.js'

/**
 * One order at the table. Open: countdown, stage bar, message, items, times.
 * Closed: a one-line summary with a mini progress bar. The header is an
 * accordion button (h2 > button[aria-expanded]).
 */
export default function OrderCard({ order, session, meId, settings, open, onToggle }) {
  const bodyId = useId()
  const stage = orderStage(order)
  const theme = STAGE_THEME[stage]
  const idx = STAGE_INDEX[stage]
  const by = guestName(session, order.guestId, meId) ?? order.guestName ?? 'Guest'
  const count = itemTotal(order.items)
  const msg = stageMessage(order)
  const readyCount = readyQty(order)
  const emojis = [...new Set(order.items.map((i) => i.emoji))].slice(0, 3)

  return (
    <article className="card overflow-hidden">
      <h2 className="text-base">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={bodyId}
          className="flex w-full cursor-pointer items-center gap-3 px-4 py-3.5 text-left hover:bg-paper-2/50"
        >
          <span className="flex shrink-0 -space-x-2" aria-hidden="true">
            {emojis.map((e) => (
              <span key={e} className="grid size-7 place-items-center rounded-full bg-paper-2 text-sm ring-2 ring-white">
                {e}
              </span>
            ))}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="mono text-sm font-bold whitespace-nowrap text-ink-900">Order {order.id}</span>
              <StatusPill meta={ORDER_STAGE[stage]} />
            </span>
            <span className="mt-0.5 block truncate text-[11px] font-semibold text-ink-500">
              {by} · {fmtTime(order.placedAt)} · <span className="mono">{count}</span> item{count === 1 ? '' : 's'}
            </span>
            {!open && stage !== 'served' && (
              <span className="mt-1.5 flex items-center gap-2" aria-hidden="true">
                <span className="flex flex-1 gap-1">
                  {[0, 1, 2, 3].map((i) => (
                    <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= idx ? theme.fill : 'bg-paper-2'}`} />
                  ))}
                </span>
              </span>
            )}
          </span>
          <span className="flex shrink-0 flex-col items-end gap-1">
            {!open && <MiniCountdown order={order} settings={settings} />}
            <ChevronDown className={`size-4 text-ink-500 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
          </span>
        </button>
      </h2>

      <div id={bodyId} hidden={!open} className="space-y-4 border-t border-line px-4 pt-4 pb-4">
        {open && (
          <>
            {stage !== 'served' && <CountdownPanel order={order} settings={settings} />}
            <StageStepper order={order} settings={settings} />

            {stage === 'ready' ? (
              <div key="ready" className="flex animate-pop-in items-start gap-3 rounded-2xl bg-basil-600 p-3.5 text-white shadow-soft">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/15 text-lg" aria-hidden="true">
                  🛎️
                </span>
                <span>
                  <span className="block text-sm font-extrabold">{msg.title}</span>
                  <span className="mt-0.5 block text-xs leading-snug">{msg.text}</span>
                </span>
              </div>
            ) : (
              <div key={`${stage}-${!!order.dispatchedAt}`} className="animate-pop-in rounded-2xl bg-paper-2/60 p-3.5 ring-1 ring-line">
                <p className="text-sm font-extrabold text-ink-900">{msg.title}</p>
                <p className="mt-0.5 text-xs leading-snug text-ink-700">{msg.text}</p>
              </div>
            )}

            <div>
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-xs font-extrabold tracking-wider text-ink-900 uppercase">Items</h3>
                <p className="mono text-[11px] font-semibold text-ink-500">
                  {stage === 'served' ? 'All served' : `${readyCount}/${count} ready`}
                </p>
              </div>
              <ItemList order={order} session={session} meId={meId} />
            </div>

            {order.note && (
              <p className="flex items-start gap-2 rounded-2xl bg-saffron-50 px-3 py-2.5 text-xs text-ink-700 ring-1 ring-saffron-100">
                <StickyNote className="mt-0.5 size-3.5 shrink-0 text-saffron-700" aria-hidden="true" />
                <span>
                  <span className="font-bold text-ink-900">Note for the kitchen: </span>
                  {order.note}
                </span>
              </p>
            )}

            <div>
              <h3 className="mb-2 text-xs font-extrabold tracking-wider text-ink-900 uppercase">Times</h3>
              <Timeline order={order} />
            </div>

            <p className="flex items-center justify-between border-t border-line pt-3 text-sm">
              <span className="font-semibold text-ink-500">Order total (before GST)</span>
              <span className="mono font-bold text-ink-900">{formatINR(orderAmount(order))}</span>
            </p>
          </>
        )}
      </div>
    </article>
  )
}
