import { Check, ChefHat, ChevronRight, Timer, UtensilsCrossed } from 'lucide-react'
import { useStore } from '../../store/store.js'
import { mmss, orderRemainingMs, orderStage } from '../../store/selectors.js'
import { ORDER_STAGE } from '../../ui/status.js'
import { useNow } from '../../ui/hooks.js'
import { useGuest } from '../guestContext.js'

/**
 * The food countdown that stays on top of the game screen (inside the sticky
 * header). Follows this table session's newest unserved order.
 */
export default function WaitStrip() {
  const { sessionId, setTab } = useGuest()
  const now = useNow()
  const settings = useStore((s) => s.settings)
  const orders = useStore((s) => s.orders)

  const mine = Object.values(orders).filter((o) => o.sessionId === sessionId)
  const waiting = mine.filter((o) => !o.servedAt).sort((a, b) => b.placedAt - a.placedAt)
  const order = waiting[0]
  const stage = order ? orderStage(order) : null

  const go = (tab) => (e) => {
    e.preventDefault()
    setTab(tab)
  }

  let body
  if (!order) {
    const served = mine.length > 0
    body = (
      <div className="flex items-center gap-2.5 rounded-2xl bg-paper-2 px-3 py-2 ring-1 ring-line">
        <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-white text-ink-700 ring-1 ring-line">
          {served ? <UtensilsCrossed className="size-4" aria-hidden="true" /> : <Timer className="size-4" aria-hidden="true" />}
        </span>
        <p className="min-w-0 flex-1 text-sm leading-tight font-bold text-ink-900">
          {served ? 'All your food is served' : 'Order something to start the clock'}
        </p>
        <a href="#menu" onClick={go('menu')} className="inline-flex shrink-0 items-center gap-1 rounded-full bg-ink-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-ink-700">
          {served ? 'Order more' : 'Menu'}
          <ChevronRight className="size-3.5" aria-hidden="true" />
        </a>
      </div>
    )
  } else if (stage === 'ready') {
    body = (
      <div className="flex items-center gap-2.5 rounded-2xl bg-basil-50 px-3 py-2 ring-1 ring-basil-200">
        <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-basil-600 text-white">
          <Check className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-sm font-bold text-ink-900">Ready — coming to your table</p>
          <p className="truncate text-[11px] font-semibold text-basil-700">
            Order {order.id}
            {waiting.length > 1 ? ` · ${waiting.length - 1} more on the way` : ' · your game scores are saved'}
          </p>
        </div>
        <TrackLink onClick={go('order')} tone="basil" />
      </div>
    )
  } else {
    const remaining = orderRemainingMs(order, settings, now)
    const total = order.etaMin * 60_000
    const pct = Math.min(100, Math.max(0, (1 - remaining / total) * 100))
    body = (
      <div className="overflow-hidden rounded-2xl bg-saffron-50 ring-1 ring-saffron-200">
        <div className="flex items-center gap-2.5 px-3 py-2">
          <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-saffron-300 text-ink-900">
            <ChefHat className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="text-sm font-bold text-ink-900">
              {/* The countdown only starts once staff send the order (see orderEtaAt). */}
              {!order.dispatchedAt ? (
                <>
                  Food ready in about <span className="mono text-base">{order.etaMin} min</span>
                </>
              ) : remaining > 0 ? (
                <>
                  Food ready in{' '}
                  <span role="timer" className="mono text-base">
                    {mmss(remaining)}
                  </span>
                </>
              ) : (
                'Any minute now'
              )}
            </p>
            <p className="truncate text-[11px] font-semibold text-saffron-700">
              Order {order.id} · {ORDER_STAGE[stage].label}
              {waiting.length > 1 ? ` · ${waiting.length - 1} more on the way` : ''}
            </p>
          </div>
          <TrackLink onClick={go('order')} tone="saffron" />
        </div>
        <div
          className="h-1 bg-saffron-100"
          role="progressbar"
          aria-label="Cooking progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pct)}
        >
          <div className="h-full rounded-r-full bg-saffron-400 transition-[width] duration-1000 ease-linear" style={{ width: `${pct}%` }} />
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 pb-3">
      {body}
      {/* Announces once when the food turns ready (not every tick). */}
      <p className="sr-only" aria-live="polite">
        {stage === 'ready' ? `Order ${order.id} is ready and coming to your table.` : ''}
      </p>
    </div>
  )
}

function TrackLink({ onClick, tone }) {
  return (
    <a
      href="#order"
      onClick={onClick}
      className={`inline-flex shrink-0 items-center gap-0.5 rounded-full bg-white py-1 pr-1.5 pl-2.5 text-[11px] font-bold ring-1 hover:bg-paper-2 ${
        tone === 'basil' ? 'text-basil-700 ring-basil-200' : 'text-saffron-700 ring-saffron-200'
      }`}
    >
      Track
      <ChevronRight className="size-3.5" aria-hidden="true" />
    </a>
  )
}
