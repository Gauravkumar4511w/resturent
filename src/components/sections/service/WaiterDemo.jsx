import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../../../lib/motion.js'
import { TryHint } from '../../ui.jsx'
import StaffTablet from './StaffTablet.jsx'
import WaiterPhone from './WaiterPhone.jsx'
import { AUTO_ACK_DELAY, FIRST_REQUEST_OFFSET_MS, SEEN_DELAY } from './waiter.js'

/**
 * Guest phone + staff tablet, sharing one request queue.
 * Each request goes sent → seen (lands on the tablet) → onway (acknowledged) → done.
 * Request times are kept in ms on a demo clock that starts at 9:41 pm.
 */
export default function WaiterDemo() {
  const [requests, setRequests] = useState([])
  const timers = useRef(new Map())
  const epoch = useRef(null)
  const nextId = useRef(1)

  useEffect(() => {
    const map = timers.current
    return () => {
      map.forEach((t) => clearTimeout(t))
      map.clear()
    }
  }, [])

  const later = (key, ms, fn) => {
    clearTimeout(timers.current.get(key))
    timers.current.set(
      key,
      setTimeout(() => {
        timers.current.delete(key)
        fn()
      }, ms),
    )
  }
  const cancel = (key) => {
    clearTimeout(timers.current.get(key))
    timers.current.delete(key)
  }
  const clockNow = () => Date.now() - epoch.current

  function acknowledge(id, auto = false) {
    cancel(`${id}:ack`)
    const at = clockNow()
    setRequests((rs) =>
      rs.map((r) => (r.id === id && r.status === 'seen' ? { ...r, status: 'onway', auto, t: { ...r.t, onway: at } } : r)),
    )
  }

  function complete(id) {
    cancel(`${id}:ack`)
    const at = clockNow()
    setRequests((rs) =>
      rs.map((r) => (r.id === id && r.status === 'onway' ? { ...r, status: 'done', t: { ...r.t, done: at } } : r)),
    )
  }

  function send(type) {
    if (requests.some((r) => r.type === type && r.status !== 'done')) return
    const now = Date.now()
    if (epoch.current === null) epoch.current = now - FIRST_REQUEST_OFFSET_MS
    const id = nextId.current++
    const at = now - epoch.current

    // Reduced motion: no timers. The request lands straight away and waits for a tap on the tablet.
    if (prefersReducedMotion()) {
      setRequests((rs) => [...rs, { id, type, status: 'seen', sentAt: now, t: { sent: at, seen: at } }])
      return
    }
    setRequests((rs) => [...rs, { id, type, status: 'sent', sentAt: now, t: { sent: at } }])
    later(`${id}:seen`, SEEN_DELAY, () => {
      const seenAt = clockNow()
      setRequests((rs) =>
        rs.map((r) => (r.id === id && r.status === 'sent' ? { ...r, status: 'seen', t: { ...r.t, seen: seenAt } } : r)),
      )
      later(`${id}:ack`, AUTO_ACK_DELAY, () => acknowledge(id, true))
    })
  }

  return (
    <div className="mx-auto max-w-6xl">
      <TryHint className="justify-center text-center">Tap a request on the phone, then handle it on the staff tablet</TryHint>
      <div className="mt-8 grid items-start gap-10 md:grid-cols-[minmax(0,330px)_minmax(0,1fr)] md:items-center lg:gap-14">
        <WaiterPhone requests={requests} onSend={send} />
        <StaffTablet requests={requests} onAcknowledge={acknowledge} onDone={complete} />
      </div>
    </div>
  )
}
