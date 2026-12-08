import { Check, Gift, Layers, Play, Sparkles, StickyNote } from 'lucide-react'
import { bumpStation, startItems } from '../store/actions.js'
import { fmtTime, mmss } from '../store/selectors.js'
import StatusPill from '../ui/StatusPill.jsx'
import { ITEM_STATUS } from '../ui/status.js'
import { toast } from '../ui/toast.js'
import { AGE, FRESH_MS, OTHER_STATUS_TEXT, PROGRESS_STYLE, SPICE, itemProgress, otherStations, showPortion, tableLabel, ticketAge } from './kitchen.js'
import { orderReady, stationDone, toggleItem } from './kitchenActions.js'

/**
 * One station ticket: an order's dishes for this station, with a live timer,
 * aging band, per-dish progress, Start and Bump.
 */
export default function Ticket({ ticket, station, settings, now, nodeRef, onArrow }) {
  const { order, items } = ticket
  const age = ticketAge(ticket, settings, now)
  const A = AGE[age.level]
  const fresh = now - order.dispatchedAt < FRESH_MS
  const queued = items.some((i) => i.status === 'queued')
  const readyCount = items.filter((i) => i.status === 'ready').length
  const table = tableLabel(order.table)
  const where = `${station} for ${order.id}, ${table}`
  const titleId = `ticket-${station}-${order.id.replace('#', '')}`
  const others = otherStations(order, station)

  const announceDone = () => {
    if (orderReady(order.id)) toast(`${order.id} is ready. ${table} now sees “Ready” on their phones.`, { tone: 'success' })
    else toast(`${station} done for ${order.id} · ${table}`, { tone: 'success' })
  }

  const onBump = () => {
    if (bumpStation(order.id, station) === false) return
    announceDone()
  }

  const onToggle = (item) => {
    const wasReady = item.status === 'ready'
    if (toggleItem(order.id, item) === false) return
    if (!wasReady && stationDone(order.id, station)) announceDone()
  }

  const onKeyDown = (e) => {
    if (e.target !== e.currentTarget) return
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault()
      onArrow(order.id, 1)
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault()
      onArrow(order.id, -1)
    }
  }

  return (
    <article
      ref={nodeRef}
      tabIndex={0}
      data-zone="active"
      data-order={order.id}
      aria-labelledby={titleId}
      onKeyDown={onKeyDown}
      className={`flex h-full min-w-0 flex-col overflow-hidden rounded-2xl bg-white shadow-soft transition-shadow duration-700 focus-visible:ring-4 focus-visible:ring-ink-900 focus-visible:outline-none ${
        fresh ? 'animate-pop-in ring-4 ring-ocean-500 motion-reduce:animate-none' : `ring-2 ${A.ring}`
      }`}
    >
      <header className={`flex items-start gap-3 px-4 pt-3 pb-3 ${A.band} ${A.ink}`}>
        <div className="min-w-0 flex-1">
          <h3 id={titleId} className={`flex flex-wrap items-baseline gap-x-2 leading-tight ${A.ink}`}>
            <span className="font-display text-2xl font-bold tracking-tight">{table}</span>
            <span className="mono text-base font-bold">{order.id}</span>
            <span className="sr-only">, {station} ticket</span>
          </h3>
          <p className="mt-1 truncate text-sm font-semibold">
            {order.guestName || 'Guest'} · sent {fmtTime(order.dispatchedAt)}
          </p>
          <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs font-bold">
            <span>
              {readyCount} of {items.length} ready
            </span>
            {fresh && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-extrabold tracking-wide text-ocean-700 uppercase">
                <Sparkles className="size-3" aria-hidden="true" />
                New
              </span>
            )}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[10px] leading-none font-extrabold tracking-wider uppercase">Since sent</p>
          <p className="mono mt-1 text-3xl leading-none font-bold">{mmss(age.elapsed)}</p>
          <p className={`mt-1.5 inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-xs font-extrabold ${A.pill}`}>
            <A.Icon className={`size-3.5 ${age.level === 'late' ? 'motion-safe:animate-wiggle' : ''}`} aria-hidden="true" />
            {A.label}
          </p>
          <p className="mt-1 text-xs font-bold">
            <span className="mono">{age.detail}</span> · {age.expectedMin} min cook
          </p>
        </div>
      </header>

      {order.note && (
        <p className="mx-3 mt-3 flex items-start gap-2 rounded-xl bg-saffron-100 px-3 py-2 text-sm font-bold text-ink-900 ring-1 ring-saffron-300">
          <StickyNote className="mt-0.5 size-4 shrink-0 text-saffron-700" aria-hidden="true" />
          <span className="min-w-0">
            <span className="text-saffron-700">Note: </span>
            {order.note}
          </span>
        </p>
      )}

      <ul className="grid gap-2 px-3 pt-3" aria-label={`${station} dishes for ${table}`}>
        {items.map((it) => (
          <li key={it.lineId}>
            <ItemButton item={it} settings={settings} now={now} onToggle={onToggle} />
          </li>
        ))}
      </ul>

      {others.length > 0 && (
        <p className="px-4 pt-2.5 text-xs font-semibold text-ink-500">
          Same order:{' '}
          {others.map((o, i) => (
            <span key={o.station}>
              {i > 0 && ' · '}
              {o.station} <span className={`font-bold ${OTHER_STATUS_TEXT[o.status]}`}>{o.status}</span>
            </span>
          ))}
        </p>
      )}

      <div className="mt-auto flex gap-2 p-3">
        {queued && (
          <button
            type="button"
            onClick={() => startItems(order.id, station)}
            aria-label={`Start ${where}`}
            className="inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-ink-900 px-4 text-base font-bold text-white transition hover:bg-ink-700 active:scale-[0.98]"
          >
            <Play className="size-4" aria-hidden="true" />
            Start
          </button>
        )}
        <button
          type="button"
          data-primary
          onClick={onBump}
          aria-label={`Bump ${where}`}
          className="inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-basil-600 px-4 text-base font-bold text-white transition hover:bg-basil-700 active:scale-[0.98]"
        >
          <Check className="size-5" strokeWidth={3} aria-hidden="true" />
          Bump
        </button>
      </div>
    </article>
  )
}

/** A dish on the ticket. Tap (or Enter / Space) toggles ready. */
function ItemButton({ item, settings, now, onToggle }) {
  const p = itemProgress(item, settings, now)
  const ps = PROGRESS_STYLE[p.tone]
  const ready = item.status === 'ready'
  const spice = item.spice ? SPICE[item.spice] : null
  const portion = showPortion(item)
  const meta = ITEM_STATUS[item.status] ?? ITEM_STATUS.queued
  return (
    <button
      type="button"
      onClick={() => onToggle(item)}
      className={`block w-full cursor-pointer rounded-xl px-3 py-2.5 text-left ring-1 transition active:scale-[0.99] ${
        ready ? 'bg-basil-50 ring-basil-200 hover:bg-basil-100' : item.status === 'cooking' ? 'bg-white ring-line-strong hover:bg-paper-2' : 'bg-paper-2/70 ring-line hover:bg-paper-2'
      }`}
    >
      <span className="flex items-start gap-3">
        <span className={`mono min-w-[2.4ch] pt-0.5 text-2xl leading-none font-bold ${ready ? 'text-ink-500' : 'text-ink-900'}`}>
          {item.qty}
          <span className="text-base">×</span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-start gap-2">
            <span aria-hidden="true" className="text-xl leading-tight">
              {item.emoji}
            </span>
            <span className={`text-lg leading-snug font-bold ${ready ? 'text-ink-500 line-through decoration-basil-600 decoration-2' : 'text-ink-900'}`}>{item.name}</span>
          </span>
          {(portion || spice || item.combo || item.reward) && (
            <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {portion && (
                <span
                  className={`rounded-md px-2 py-0.5 text-xs font-extrabold tracking-wide uppercase ${
                    item.portion === 'Half' ? 'bg-ink-900 text-white' : 'bg-white text-ink-700 ring-1 ring-line-strong'
                  }`}
                >
                  {item.portion}
                  <span className="sr-only"> portion</span>
                </span>
              )}
              {spice && (
                <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-extrabold uppercase ${spice.cls}`}>
                  <span aria-hidden="true" className="tracking-[-0.15em] normal-case">
                    {'🌶️'.repeat(spice.heat)}
                  </span>
                  <span className="ml-0.5">{item.spice}</span>
                  <span className="sr-only"> spice</span>
                </span>
              )}
              {item.combo && (
                <span className="inline-flex items-center gap-1 rounded-md bg-plum-50 px-2 py-0.5 text-xs font-bold text-plum-700 ring-1 ring-plum-200">
                  <Layers className="size-3" aria-hidden="true" />
                  Combo: {item.combo}
                </span>
              )}
              {item.reward && (
                <span className="inline-flex items-center gap-1 rounded-md bg-basil-50 px-2 py-0.5 text-xs font-bold text-basil-700 ring-1 ring-basil-200">
                  <Gift className="size-3" aria-hidden="true" />
                  Reward: {item.reward}
                </span>
              )}
            </span>
          )}
        </span>
        <StatusPill meta={meta} className="mt-0.5 shrink-0">
          {ready && <Check className="size-3" strokeWidth={3} aria-hidden="true" />}
          {meta.label}
        </StatusPill>
      </span>
      <span className="mt-2.5 flex items-center gap-2.5">
        <span aria-hidden="true" className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-line">
          <span className={`block h-full rounded-full transition-[width] duration-1000 ease-linear ${ps.bar}`} style={{ width: `${p.pct}%` }} />
        </span>
        <span className={`mono shrink-0 text-xs font-bold ${ps.text}`}>{p.text}</span>
      </span>
      <span className="sr-only">{ready ? '. Press to put it back to cooking.' : '. Press to mark ready.'}</span>
    </button>
  )
}
