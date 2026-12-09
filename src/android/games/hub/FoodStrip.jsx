// "Your food" countdown — a strip on the Play home and a compact chip during a game.
import { ChefHat, ChevronRight } from 'lucide-react'
import { mmss, nextOrder, orderRemainingMs, orderStage, sessionOrders } from '../../store/selectors.js'
import { navigate } from '../../ui/nav.js'
import { cx } from '../../ui/tints.js'

const STAGE = {
  ordered: { label: 'Order received', emoji: '🧾' },
  cooking: { label: 'Cooking', emoji: '🍳' },
  ready: { label: 'Ready — on its way', emoji: '🛎️' },
}

/** { kind: 'none' | 'served' | 'waiting', order, stage, left } */
function foodStatus(s, sessionId, now) {
  if (!sessionId) return { kind: 'none' }
  const o = nextOrder(s, sessionId)
  if (!o) return { kind: sessionOrders(s, sessionId).length ? 'served' : 'none' }
  const stage = orderStage(o)
  return { kind: 'waiting', order: o, stage, left: orderRemainingMs(o, s.settings, now) }
}

export function FoodStrip({ s, session, now }) {
  const f = foodStatus(s, session?.id, now)
  if (f.kind === 'none') {
    return (
      <button type="button" onClick={() => navigate('/c/menu')} className="flex w-full cursor-pointer items-center gap-3 rounded-2xl bg-white px-4 py-3 text-left shadow-clay ring-1 ring-line/70 active:scale-[0.99]">
        <span className="text-2xl" aria-hidden="true">🍽️</span>
        <span className="min-w-0 flex-1">
          <span className="block text-[14.5px] font-bold text-ink-900">Order something first</span>
          <span className="block text-[12.5px] text-ink-500">Games fill the wait while the kitchen cooks.</span>
        </span>
        <ChevronRight className="size-5 text-ink-400" aria-hidden="true" />
      </button>
    )
  }
  if (f.kind === 'served') {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-basil-50 px-4 py-3 ring-1 ring-basil-200">
        <span className="text-2xl" aria-hidden="true">😋</span>
        <p className="text-[14px] font-bold text-basil-700">All your food is served — enjoy, and play on!</p>
      </div>
    )
  }
  const st = STAGE[f.stage] ?? STAGE.ordered
  return (
    <button type="button" onClick={() => navigate('/c/order')} className="flex w-full cursor-pointer items-center gap-3 rounded-2xl bg-linear-to-r from-saffron-50 to-[#fff3d6] px-4 py-3 text-left ring-1 ring-saffron-200 active:scale-[0.99]" aria-label={`Your food: ${st.label}${f.stage === 'ready' ? '' : `, about ${mmss(f.left)} left`}. Open order status`}>
      <span className="text-2xl" aria-hidden="true">{st.emoji}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-gmono text-[10.5px] font-semibold tracking-[0.12em] text-saffron-700 uppercase">Your food · {f.order.id}</span>
        <span className="block text-[14.5px] font-bold text-ink-900">{st.label}</span>
      </span>
      {f.stage !== 'ready' && <span className="font-gmono text-[22px] font-bold tracking-tight text-ink-900">{mmss(f.left)}</span>}
    </button>
  )
}

/** Compact chip for the game screen. */
export function FoodChip({ s, session, now, className = '' }) {
  const f = foodStatus(s, session?.id, now)
  if (f.kind !== 'waiting') return null
  const ready = f.stage === 'ready'
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-bold ring-1', ready ? 'bg-basil-50 text-basil-700 ring-basil-200' : 'bg-saffron-50 text-saffron-700 ring-saffron-200', className)}>
      <ChefHat className="size-3.5" aria-hidden="true" />
      {ready ? 'Food’s ready!' : `Food ${mmss(f.left)}`}
    </span>
  )
}
