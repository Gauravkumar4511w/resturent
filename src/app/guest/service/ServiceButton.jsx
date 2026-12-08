import { useEffect, useMemo, useRef, useState } from 'react'
import { BellRing, Check, CircleCheck, Ellipsis } from 'lucide-react'
import { useStore } from '../../store/store.js'
import { cancelRequest } from '../../store/actions.js'
import Sheet from '../../ui/Sheet.jsx'
import { toast } from '../../ui/toast.js'
import { useNow } from '../../ui/hooks.js'
import { useGuest } from '../guestContext.js'
import ServicePanel from './ServicePanel.jsx'
import { isOpen, onWayLine, openOfType, requestLabel, sessionRequests, statusMap } from './requests.js'
import { sendRequest } from './send.js'

/**
 * Waiter control docked in the sticky GuestHeader on every guest tab:
 *   [ Waiter | ... ]
 * Docked (not floating) so it never covers a dish's Add button or other controls.
 * The pill calls a waiter in ONE tap and then shows the live state
 * (Called -> On the way -> Done). The "More requests" button opens the sheet with
 * water, napkins, the bill, cutlery and the live list.
 * Toasts when staff see or finish a request (changes arrive from other tabs).
 */
export default function ServiceButton() {
  const { table, sessionId, me } = useGuest()
  const requests = useStore((s) => s.requests)
  const list = useMemo(() => sessionRequests(requests, sessionId), [requests, sessionId])
  const open = list.filter(isOpen)
  const waiting = open.some((q) => q.status === 'open')
  const waiter = openOfType(list, 'waiter')
  const [sheet, setSheet] = useState(false)
  const listHeadingRef = useRef(null)
  // The pill shows "Done" for a few seconds after staff finish the latest waiter call.
  const now = useNow(1000)
  const lastWaiter = list.find((q) => q.type === 'waiter')
  const waiterDone = !waiter && lastWaiter?.status === 'done' && !lastWaiter.cancelled && now - lastWaiter.doneAt < 5000

  // Spot staff updates (open → ack → done).
  const statuses = useMemo(() => statusMap(list), [list])
  const prev = useRef(null)
  useEffect(() => {
    const before = prev.current
    prev.current = statuses
    if (!before) return
    for (const q of list) {
      const was = before[q.id]
      if (!was || was === q.status) continue
      if (q.status === 'ack') toast(`Seen · ${onWayLine(q)}`, { tone: 'success' })
      else if (q.status === 'done' && !q.cancelled) toast(`${requestLabel(q.type)}: done`, { tone: 'success' })
    }
  }, [statuses, list])

  const send = (type) => sendRequest({ table, sessionId, type, guestName: me.name })

  function cancel(q) {
    cancelRequest(q.id)
    toast(`${requestLabel(q.type)} canceled`)
    // The Cancel button just disappeared; keep focus in the list.
    requestAnimationFrame(() => listHeadingRef.current?.focus())
  }

  // Pill look + text for the waiter's live state.
  let pillCls = 'bg-tomato-600 text-white hover:bg-tomato-700'
  let PillIcon = BellRing
  // Short visible text (the header is narrow); the accessible name adds the rest.
  let pillText = 'Waiter'
  let pillName = 'Call waiter'
  if (waiter?.status === 'open') {
    pillCls = 'bg-saffron-300 text-ink-900'
    pillText = 'Called'
    pillName = 'Waiter called. Staff can see it'
  } else if (waiter?.status === 'ack') {
    pillCls = 'bg-basil-600 text-white'
    PillIcon = Check
    pillText = 'On the way'
    pillName = `${waiter.ackBy ?? 'Staff'} is on the way`
  } else if (waiterDone) {
    pillCls = 'bg-basil-600 text-white'
    PillIcon = CircleCheck
    pillText = 'Done'
    pillName = 'Waiter call done'
  }

  const n = open.length
  return (
    <>
      <div className="flex shrink-0 items-stretch rounded-full shadow-soft">
        <button
          type="button"
          onClick={() => send('waiter')}
          title={pillName}
          className={`relative inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-l-full pr-2.5 pl-3 text-[12px] font-extrabold whitespace-nowrap transition active:scale-[0.97] ${pillCls}`}
        >
          {waiter?.status === 'open' && <span className="absolute inset-0 animate-pulse-ring rounded-l-full" aria-hidden="true" />}
          <PillIcon key={pillText} className={`size-4 shrink-0 ${waiter?.status === 'open' ? 'animate-wiggle' : 'animate-pop-in'}`} strokeWidth={2.5} aria-hidden="true" />
          <span aria-hidden="true">{pillText}</span>
          <span className="sr-only">{pillName}</span>
        </button>
        <button
          type="button"
          onClick={() => setSheet(true)}
          aria-label={n ? `More requests, ${n} open` : 'More requests'}
          aria-haspopup="dialog"
          className="relative grid h-9 w-9 cursor-pointer place-items-center rounded-r-full border-l border-white/25 bg-ink-900 text-white transition hover:bg-ink-700 active:scale-[0.97]"
        >
          <Ellipsis className="size-4" aria-hidden="true" />
          {n > 0 && (
            <span
              aria-hidden="true"
              className={`mono absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold ring-2 ring-white ${
                waiting ? 'bg-saffron-300 text-ink-900' : 'bg-basil-600 text-white'
              }`}
            >
              {n}
            </span>
          )}
        </button>
      </div>
      <Sheet open={sheet} onClose={() => setSheet(false)} title="More requests" subtitle={`Table ${table.slice(1)} · staff see these right away`}>
        <ServicePanel requests={list} onSend={send} onCancel={cancel} listHeadingRef={listHeadingRef} />
      </Sheet>
    </>
  )
}
