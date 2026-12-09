import { RotateCcw } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../../../lib/motion.js'
import Flight from './Flight.jsx'
import GuestPhone from './GuestPhone.jsx'
import StaffTablet from './StaffTablet.jsx'
import { AUTO_ACK_DELAY, BANNER_MS, FIRST_REQUEST_OFFSET_MS, REQUEST_TYPES, SEEN_DELAY, announceText, latestUpdate } from './waiter.js'

/**
 * Guest phone + staff tablet sharing one request queue. A tapped request flies across
 * to the tablet on a 3D arc (SEEN_DELAY), lands on T5, and is acknowledged there — by a
 * tap, or by Ravi himself after AUTO_ACK_DELAY — which the guest sees as "On the way".
 * Request times run on a demo clock that starts at 9:41 pm.
 */
export default function WaiterDemo() {
  const [requests, setRequests] = useState([])
  const [flights, setFlights] = useState([])
  const [banner, setBanner] = useState(null)
  const [note, setNote] = useState('')
  const timers = useRef(new Map())
  const types = useRef(new Map())
  const epoch = useRef(null)
  const nextId = useRef(1)
  const areaRef = useRef(null)
  const t5Ref = useRef(null)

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

  const landed = useCallback((id) => setFlights((fs) => fs.filter((f) => f.id !== id)), [])

  function acknowledge(id, auto = false) {
    cancel(`${id}:ack`)
    const at = clockNow()
    setRequests((rs) => rs.map((r) => (r.id === id && r.status === 'seen' ? { ...r, status: 'onway', auto, t: { ...r.t, onway: at } } : r)))
    setBanner({ id, type: types.current.get(id) })
    later('banner', BANNER_MS, () => setBanner(null))
  }

  function complete(id) {
    cancel(`${id}:ack`)
    const at = clockNow()
    setRequests((rs) => rs.map((r) => (r.id === id && r.status === 'onway' ? { ...r, status: 'done', t: { ...r.t, done: at } } : r)))
    setBanner((b) => (b?.id === id ? null : b))
  }

  /** Throws a ticket from the tapped button to T5 on the tablet (decorative). */
  function launch(id, type, fromEl) {
    const area = areaRef.current
    const to = t5Ref.current
    if (!area || !fromEl || !to) return
    const a = area.getBoundingClientRect()
    const f = fromEl.getBoundingClientRect()
    const t = to.getBoundingClientRect()
    const flight = {
      id,
      emoji: REQUEST_TYPES[type].emoji,
      from: { x: f.left + f.width / 2 - a.left, y: f.top + f.height / 2 - a.top },
      to: { x: t.left + t.width / 2 - a.left, y: t.top + t.height / 2 - a.top },
    }
    setFlights((fs) => [...fs, flight])
  }

  function send(type, fromEl) {
    if (requests.some((r) => r.type === type && r.status !== 'done')) return
    const now = Date.now()
    if (epoch.current === null) epoch.current = now - FIRST_REQUEST_OFFSET_MS
    const id = nextId.current++
    const at = now - epoch.current
    types.current.set(id, type)
    setNote('')

    // Reduced motion: no flight and no timers. The request lands at once and waits for a tap on the tablet.
    if (prefersReducedMotion()) {
      setRequests((rs) => [...rs, { id, type, status: 'seen', sentAt: now, t: { sent: at, seen: at } }])
      return
    }
    setRequests((rs) => [...rs, { id, type, status: 'sent', sentAt: now, t: { sent: at } }])
    launch(id, type, fromEl)
    later(`${id}:seen`, SEEN_DELAY, () => {
      const seenAt = clockNow()
      setRequests((rs) => rs.map((r) => (r.id === id && r.status === 'sent' ? { ...r, status: 'seen', t: { ...r.t, seen: seenAt } } : r)))
      later(`${id}:ack`, AUTO_ACK_DELAY, () => acknowledge(id, true))
    })
  }

  function reset() {
    timers.current.forEach((t) => clearTimeout(t))
    timers.current.clear()
    types.current.clear()
    epoch.current = null
    setRequests([])
    setFlights([])
    setBanner(null)
    setNote('Demo reset. No open requests.')
  }

  // One polite announcement per event for both devices (or the reset note).
  const latest = latestUpdate(requests)
  const liveText = latest ? announceText(latest) : note

  return (
    <div className="relative mx-auto max-w-6xl">
      <div ref={areaRef} className="relative">
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,330px)_minmax(0,1fr)] lg:items-center lg:gap-14">
          <GuestPhone requests={requests} onSend={send} banner={banner} />
          <div className="mx-auto w-full max-w-2xl lg:max-w-none">
            <StaffTablet requests={requests} onAcknowledge={acknowledge} onDone={complete} t5Ref={t5Ref} />
          </div>
        </div>

        {/* Flight layer: tickets travel over both devices with real depth. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20" style={{ perspective: '1100px' }}>
          {flights.map((f) => (
            <Flight key={f.id} flight={f} duration={SEEN_DELAY} onDone={landed} />
          ))}
        </div>
      </div>

      <div className="mt-10 flex flex-col items-center gap-2">
        <button type="button" onClick={reset} className="btn-clay-light btn-sm">
          <RotateCcw className="size-4" aria-hidden="true" />
          Reset demo
        </button>
        <p className="sr-only" aria-live="polite">
          {liveText}
        </p>
      </div>
    </div>
  )
}
