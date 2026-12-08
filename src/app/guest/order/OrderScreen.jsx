import { useEffect, useMemo, useRef, useState } from 'react'
import { Gamepad2, Plus, UtensilsCrossed } from 'lucide-react'
import { useStore } from '../../store/store.js'
import { orderStage } from '../../store/selectors.js'
import GuestHeader from '../GuestHeader.jsx'
import { useGuest } from '../guestContext.js'
import OrderCard from './OrderCard.jsx'
import WifiCard from './WifiCard.jsx'
import QuickRequestRow from '../service/QuickRequestRow.jsx'
import { splitOrders, stageAnnouncement } from './orderModel.js'

/** Live tracking for every order at this table, plus the guest WiFi card. */
export default function OrderScreen() {
  const { sessionId, session, me, setTab } = useGuest()
  const orders = useStore((s) => s.orders)
  const settings = useStore((s) => s.settings)
  const list = useMemo(() => Object.values(orders).filter((o) => o.sessionId === sessionId), [orders, sessionId])
  const { active, served } = splitOrders(list)
  const newestActiveId = active[0]?.id ?? null

  // Cards the guest opened or closed by hand; otherwise only the newest active order is open.
  const [toggled, setToggled] = useState({})
  const isOpen = (o) => toggled[o.id] ?? o.id === newestActiveId
  const toggle = (o) => setToggled((t) => ({ ...t, [o.id]: !isOpen(o) }))

  // Announce stage changes politely — once per change, never on the countdown tick.
  const stages = useMemo(() => Object.fromEntries(list.map((o) => [o.id, orderStage(o)])), [list])
  const prevStages = useRef(null)
  const [announcement, setAnnouncement] = useState('')
  useEffect(() => {
    const before = prevStages.current
    prevStages.current = stages
    if (!before) return
    const changed = list.filter((o) => before[o.id] !== stages[o.id])
    if (changed.length) setAnnouncement(changed.map(stageAnnouncement).join(' '))
  }, [stages, list])

  const cooking = active.filter((o) => orderStage(o) !== 'ready').length
  const readyNow = active.length - cooking
  let subtitle = 'Nothing ordered yet'
  if (list.length) {
    const parts = [`${list.length} order${list.length === 1 ? '' : 's'} at this table`]
    if (readyNow) parts.push(`${readyNow} ready`)
    else if (cooking) parts.push(`${cooking} in progress`)
    else parts.push('all served')
    subtitle = parts.join(' · ')
  }

  const cardProps = (o) => ({ order: o, session, meId: me.guestId, settings, open: isOpen(o), onToggle: () => toggle(o) })

  // One keyed list so a card that moves from "active" to "earlier" keeps its DOM (and focus).
  const blocks = []
  active.forEach((o) => blocks.push(<OrderCard key={o.id} {...cardProps(o)} />))
  if (active.length) {
    blocks.push(
      <div key="shortcuts" className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => setTab('menu')} className="btn-secondary px-3">
          <Plus className="size-4" aria-hidden="true" />
          Order more
        </button>
        <button
          type="button"
          onClick={() => setTab('play')}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-plum-600 px-3 py-3 text-sm font-bold text-white transition hover:bg-plum-700 active:scale-[0.98]"
        >
          <Gamepad2 className="size-4" aria-hidden="true" />
          Play while you wait
        </button>
      </div>,
    )
  } else if (served.length) {
    blocks.push(
      <div key="all-served" className="card flex items-center gap-3 p-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-plum-50 text-xl" aria-hidden="true">
          😋
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-extrabold text-ink-900">Everything is at your table</p>
          <p className="text-xs text-ink-500">Room for dessert or another round?</p>
        </div>
        <button type="button" onClick={() => setTab('menu')} className="btn-ink shrink-0 px-4 py-2 text-xs">
          Order more
        </button>
      </div>,
    )
  } else {
    blocks.push(<EmptyState key="empty" onBrowse={() => setTab('menu')} />)
  }
  blocks.push(<QuickRequestRow key="requests" />)
  blocks.push(<WifiCard key="wifi" />)
  if (served.length) {
    blocks.push(
      <p key="earlier" className="eyebrow pt-2 text-ink-700">
        Earlier orders
      </p>,
    )
    served.forEach((o) => blocks.push(<OrderCard key={o.id} {...cardProps(o)} />))
  }

  return (
    <>
      <GuestHeader title="Your order" subtitle={subtitle} />
      <div className="space-y-4 px-4 pt-4">{blocks}</div>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </>
  )
}

function EmptyState({ onBrowse }) {
  return (
    <div className="card overflow-hidden">
      <div className="dot-grid relative grid place-items-center bg-saffron-50 px-6 pt-8 pb-6">
        <span className="grid size-16 animate-float place-items-center rounded-3xl bg-white text-3xl shadow-soft ring-1 ring-saffron-100" aria-hidden="true">
          🍽️
        </span>
      </div>
      <div className="px-5 pt-4 pb-5 text-center">
        <h2 className="h-card">Nothing ordered yet</h2>
        <p className="mx-auto mt-1.5 max-w-xs text-sm text-ink-500">
          Pick dishes from the menu. Your order shows up here with a live countdown from the kitchen.
        </p>
        <button type="button" onClick={onBrowse} className="btn-primary mt-4 w-full">
          <UtensilsCrossed className="size-4" aria-hidden="true" />
          Browse the menu
        </button>
      </div>
    </div>
  )
}
