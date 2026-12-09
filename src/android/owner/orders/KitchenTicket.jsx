// One kitchen ticket: aging band with a live timer (restaurant minutes), tap-to-bump items,
// Start cooking / Bump / Recall for the selected station (or the whole ticket).
import { Flame, Check, Undo2 } from 'lucide-react'
import { cx } from '../../ui/tints.js'
import { toast } from '../../ui/toast.js'
import { startItems, bumpItem, bumpStation, recallStation } from '../../store/actions.js'
import { elapsedMs, mmss } from '../../store/selectors.js'
import { OrderLines, Act } from '../ui.jsx'
import { AGE, ageLevel, wholeMinutes, tableLabel } from '../lib/owner.js'

export default function KitchenTicket({ ticket, station, s, now }) {
  const { order, items, done } = ticket
  const scope = station ?? null
  const since = order.dispatchedAt
  const elapsed = elapsedMs(since, s.settings, now)
  const level = done ? 'ok' : ageLevel(elapsed / 60_000)
  const age = AGE[level]
  const queued = items.some((i) => i.status === 'queued')
  const open = items.some((i) => i.status !== 'ready')
  const anyReady = items.some((i) => i.status === 'ready')
  const scopeName = scope ?? 'ticket'
  const others = station ? order.items.filter((i) => i.station !== station) : []

  return (
    <article aria-label={`${tableLabel(order.table)}, order ${order.id}`} className={cx('overflow-hidden rounded-3xl bg-white shadow-clay ring-2', done ? 'opacity-80 ring-basil-300' : age.ring)}>
      <div className={cx('flex items-center gap-2 px-4 py-2.5', done ? 'bg-basil-100 text-basil-700' : age.band)}>
        <p className="min-w-0 flex-1 truncate text-[15px] font-extrabold tracking-[-0.01em]">
          {tableLabel(order.table)} · {order.id}
        </p>
        <span className="text-[12px] font-bold">{done ? (station ? `${station} done` : 'All ready') : age.label}</span>
        <span className="rounded-full bg-white/90 px-2 py-0.5 font-gmono text-[13px] font-bold text-ink-900" aria-label={`${wholeMinutes(elapsed)} minutes since it reached the kitchen`}>
          {mmss(elapsed)}
        </span>
      </div>
      <div className="px-4 pt-2 pb-3">
        <p className="text-[12px] text-ink-500">
          {order.guestName}
          {order.note ? ` · 📝 ${order.note}` : ''}
          {open ? ' · tap a dish when it’s ready' : ''}
        </p>
        <OrderLines items={items} showStatus showStation={!station} onBump={(it) => bumpItem(order.id, it.lineId)} className="mt-1.5" />
        {others.length > 0 && (
          <p className="mt-2 text-[12px] text-ink-500">
            Same order elsewhere: {others.map((i) => `${i.qty}× ${i.name} (${i.station}, ${i.status === 'ready' ? 'ready' : i.status === 'cooking' ? 'cooking' : 'waiting'})`).join(' · ')}
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          {queued && (
            <Act
              variant="light"
              icon={Flame}
              onClick={() => {
                startItems(order.id, scope)
                toast(`Cooking ${order.id}${scope ? ` · ${scope}` : ''}`)
              }}
            >
              Start cooking
            </Act>
          )}
          {open && (
            <Act
              icon={Check}
              onClick={() => {
                bumpStation(order.id, scope)
                toast(scope ? `${scope} done for ${order.id}` : `${order.id} is ready`, { tone: 'success' })
              }}
            >
              {scope ? `Bump ${scope}` : 'Bump whole ticket'}
            </Act>
          )}
          {anyReady && (
            <Act
              variant="ghost"
              icon={Undo2}
              onClick={() => {
                recallStation(order.id, scope)
                toast(`Recalled ${order.id} ${scopeName === 'ticket' ? '' : `· ${scopeName}`}`.trim())
              }}
            >
              Recall
            </Act>
          )}
        </div>
      </div>
    </article>
  )
}
