import { useEffect, useRef, useState } from 'react'
import { Zap, X } from 'lucide-react'
import { useLive, EVENTS } from '../lib/liveBus.js'
import { formatINR } from '../data/menu.js'

/*
 * Floating "socket log": every time a demo on the page emits an event,
 * a toast shows it travelling to the other screens. Makes the
 * cross-screen sync visible while visitors click around.
 */

const DESCRIBE = {
  [EVENTS.ORDER_PLACED]: (d) => ({ to: 'Staff console', text: `${d.table} placed ${itemQty(d.items)} items · ${formatINR(d.total ?? 0)}` }),
  [EVENTS.ORDER_DISPATCHED]: (d) => ({ to: 'Kitchen display', text: `${d.table} ${d.id ?? ''} dispatched to stations` }),
  [EVENTS.ORDER_STAGE]: (d) => ({ to: 'Guest phone', text: `${d.table} is now ${d.stage}` }),
  [EVENTS.HELP_REQUEST]: (d) => ({ to: 'Table map', text: `HELP · ${d.table} needs ${d.type}` }),
  [EVENTS.HELP_RESOLVED]: (d) => ({ to: 'Guest phone', text: `${d.table} ${d.type ?? 'request'} handled` }),
  [EVENTS.PAYMENT_DONE]: (d) => ({ to: 'Manager view', text: `${d.table} paid ${formatINR(d.amount ?? 0)} by ${d.method}` }),
  [EVENTS.RATING_SUBMITTED]: (d) => ({ to: 'Manager view', text: `${d.table} rated ${d.stars}★` }),
}

let seq = 0

const itemQty = (items = []) => items.reduce((n, i) => n + (Number(i?.qty) || 1), 0)

export default function LiveEventTicker() {
  const [items, setItems] = useState([])
  const [muted, setMuted] = useState(false)
  const timers = useRef(new Set())

  useEffect(() => {
    const set = timers.current
    return () => set.forEach(clearTimeout)
  }, [])

  useLive('*', ({ type, detail }) => {
    if (muted) return
    const describe = DESCRIBE[type]
    if (!describe) return
    const id = ++seq
    const { to, text } = describe(detail)
    setItems((list) => [...list.slice(-2), { id, type, to, text }])
    const t = setTimeout(() => {
      setItems((list) => list.filter((i) => i.id !== id))
      timers.current.delete(t)
    }, 4500)
    timers.current.add(t)
  })

  return (
    <div
      className="pointer-events-none fixed right-3 bottom-3 left-3 z-40 flex flex-col items-end gap-2 sm:left-auto sm:w-[340px]"
      aria-hidden={items.length ? undefined : true}
    >
      {items.map((i) => (
        <div
          key={i.id}
          className="flex w-full animate-slide-in items-start gap-3 rounded-2xl bg-char-850/95 p-3 shadow-2xl ring-1 ring-ember-500/30 backdrop-blur"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-ember-500 text-char-950">
            <Zap className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 font-mono text-[10px] tracking-wider text-ember-300 uppercase">
              <span className="truncate">socket.emit('{i.type}')</span>
              <span className="text-cream-300/40">→ {i.to}</span>
            </p>
            <p className="mt-0.5 truncate text-sm font-semibold text-cream-50">{i.text}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setMuted(true)
              setItems([])
            }}
            className="pointer-events-auto -m-1 grid size-7 shrink-0 place-items-center rounded-full text-cream-300/50 hover:bg-white/5 hover:text-cream-50"
            aria-label="Hide live sync notifications"
            title="Hide live sync notifications"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  )
}
