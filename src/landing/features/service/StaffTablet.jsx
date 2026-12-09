import { Check, CheckCheck, Footprints } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useElapsed } from '../../../lib/hooks.js'
import { prefersReducedMotion } from '../../../lib/motion.js'
import { Avatar, LiveDot, WindowFrame3D } from '../../ui/primitives.jsx'
import { FLOOR, MINI_LABEL, REQUEST_TYPES, STAFF, demoClock } from './waiter.js'

const PILL_ACK =
  'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-linear-to-b from-basil-600 to-basil-700 px-3.5 py-2 text-xs font-bold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_3px_0_#134a2a] transition-transform duration-150 hover:-translate-y-px active:translate-y-0.5'
const PILL_DONE =
  'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-ink-900 shadow-[0_0_0_1px_var(--color-line-strong),0_3px_0_var(--color-line-strong)] transition-transform duration-150 hover:-translate-y-px active:translate-y-0.5'

/**
 * Staff side: a 3D floor plan where T5 rises and glows when a request lands, plus the
 * request queue with Acknowledge → Done. `t5Ref` is where flying requests land.
 */
export default function StaffTablet({ requests, onAcknowledge, onDone, t5Ref }) {
  // The tablet only shows a request once it has landed ("seen").
  const open = requests.filter((r) => r.status === 'seen' || r.status === 'onway')
  const waiting = open.filter((r) => r.status === 'seen')
  const doneCount = requests.filter((r) => r.status === 'done').length
  const t5 = waiting.length ? 'alert' : open.length ? 'onway' : 'idle'
  const newest = waiting[waiting.length - 1]
  const reduced = prefersReducedMotion()
  const queueHeading = useRef(null)

  // The row (and its Done button) disappears, so park focus on the queue heading first.
  const handleDone = (id) => {
    queueHeading.current?.focus({ preventScroll: true })
    onDone(id)
  }

  return (
    <WindowFrame3D title="Staff tablet · Floor" badge={<LiveDot />} restX={6} restY={-10} className="w-full" bodyClassName="@container">
      <div className="flex items-center gap-3 border-b border-line px-4 py-3">
        <Avatar initials={STAFF.initials} tint="basil" size="sm" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-ink-900">{STAFF.name}</p>
          <p className="truncate text-[11px] font-semibold text-ink-500">{STAFF.role}</p>
        </div>
        <span className="pill gmono shrink-0 bg-canvas-2 text-ink-700 ring-1 ring-line">{doneCount} done</span>
      </div>

      <div className="grid gap-5 p-4 @xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <FloorPlan t5={t5} t5Ref={t5Ref} openCount={open.length} alertType={newest ? REQUEST_TYPES[newest.type] : null} />

        {/* Queue */}
        <div className="min-w-0">
          <div className="flex items-center justify-between">
            <p ref={queueHeading} tabIndex={-1} className={MINI_LABEL}>
              Requests
            </p>
            <span className="gmono text-[11px] font-bold text-ink-700">{open.length} open</span>
          </div>
          {open.length === 0 ? (
            <div className="mt-2 flex flex-col items-center rounded-2xl border border-dashed border-line-strong px-4 py-8 text-center">
              <CheckCheck className="size-6 text-basil-700" aria-hidden="true" />
              <p className="mt-2 text-[13px] font-bold text-ink-900">No open requests</p>
              <p className="mt-0.5 text-[12px] text-ink-500">Requests from the tables land here.</p>
            </div>
          ) : (
            <ol className="mt-2 space-y-2">
              {open.map((r) => (
                <QueueRow key={r.id} req={r} reduced={reduced} onAcknowledge={onAcknowledge} onDone={handleDone} />
              ))}
            </ol>
          )}
          {waiting.length > 0 && !reduced && (
            <p className="mt-2 text-[11px] leading-snug text-ink-500">No tap? Ravi acknowledges it himself after a few seconds.</p>
          )}
        </div>
      </div>
    </WindowFrame3D>
  )
}

const TILE = {
  free: 'border border-dashed border-line-strong bg-white/60 text-ink-500',
  seated: 'bg-white text-ink-700 shadow-[0_3px_0_var(--color-line-strong)] ring-1 ring-line',
  // border, not ring: the pulse animation itself uses box-shadow
  alert: 'border-2 border-tomato-500 bg-tomato-50 text-tomato-700 animate-pulse-ring',
  onway: 'border-2 border-saffron-400 bg-saffron-50 text-saffron-700 shadow-[0_4px_0_var(--color-saffron-300)]',
}

/** Floor plan laid back in 3D; T5 lifts off the floor while it needs attention. */
function FloorPlan({ t5, t5Ref, openCount, alertType }) {
  return (
    <div className="min-w-0">
      <p className={MINI_LABEL}>Floor</p>
      <div className="mt-2 rounded-2xl bg-canvas-2 px-3 pt-4 pb-2 ring-1 ring-line" style={{ perspective: '760px' }}>
        <ul
          aria-label="Floor map"
          className="grid grid-cols-4 gap-2"
          style={{ transform: 'rotateX(28deg)', transformStyle: 'preserve-3d', transformOrigin: '50% 100%' }}
        >
          {FLOOR.map((table) => {
            const isT5 = table.id === 'T5'
            const state = isT5 && t5 !== 'idle' ? t5 : table.state
            let label = table.state === 'free' ? 'Free' : `${table.seats} seats`
            if (state === 'alert') label = alertType.short
            if (state === 'onway') label = 'On the way'
            const lift = isT5 ? (t5 === 'alert' ? 26 : t5 === 'onway' ? 12 : 0) : 0
            return (
              <li
                key={table.id}
                ref={isT5 ? t5Ref : undefined}
                className={`relative flex aspect-square min-w-0 flex-col items-center justify-center rounded-xl px-1 text-center transition-[transform,background-color,border-color] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${TILE[state]}`}
                style={{ transform: `translateZ(${lift}px)`, transformStyle: 'preserve-3d' }}
              >
                <span className="gmono text-[13px] font-extrabold">{table.id}</span>
                <span className="line-clamp-2 text-[10px] leading-tight font-semibold">
                  {state === 'alert' && <span aria-hidden="true">{alertType.emoji} </span>}
                  {label}
                </span>
                {isT5 && openCount > 0 && (
                  <span
                    className="absolute -top-2 -right-2 grid size-5 place-items-center rounded-full bg-ink-900 font-gmono text-[10px] font-bold text-white"
                    style={{ transform: 'translateZ(8px)' }}
                  >
                    {openCount}
                    <span className="sr-only"> open requests</span>
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] font-semibold text-ink-500" aria-label="Map key">
        <li className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-tomato-500" aria-hidden="true" />
          Needs you
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-saffron-400" aria-hidden="true" />
          On the way
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full border border-dashed border-ink-500" aria-hidden="true" />
          Free
        </li>
      </ul>
    </div>
  )
}

function QueueRow({ req, reduced, onAcknowledge, onDone }) {
  const type = REQUEST_TYPES[req.type]
  const waiting = req.status === 'seen'
  // Waiting time ticks until someone acknowledges; then it freezes as the response time.
  const elapsed = useElapsed(req.sentAt, waiting && !reduced)
  // Acknowledge swaps itself for a Done button; keep keyboard focus on that row.
  const doneRef = useRef(null)
  const ackedHere = useRef(false)
  useEffect(() => {
    if (!waiting && ackedHere.current) {
      ackedHere.current = false
      doneRef.current?.focus({ preventScroll: true })
    }
  }, [waiting])
  return (
    <li className={`animate-pop-in rounded-2xl p-3 ring-1 transition-colors ${waiting ? 'bg-tomato-50 ring-tomato-200' : 'bg-white ring-line'}`}>
      <div className="flex items-start gap-2.5">
        <span className="gmono grid h-7 shrink-0 place-items-center rounded-lg bg-ink-900 px-2 text-[11px] font-bold text-white">T5</span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] leading-snug font-bold text-ink-900">
            <span aria-hidden="true">{type.emoji} </span>
            {type.staff}
          </p>
          <p className="text-[11px] leading-snug text-ink-500">
            Sent {demoClock(req.t.sent)}
            {!waiting && ` · ${req.auto ? 'auto-acknowledged' : 'acknowledged'}`}
          </p>
        </div>
        {!reduced && (
          <span className="gmono shrink-0 text-[11px] font-bold text-ink-700">
            <span className="sr-only">{waiting ? 'Waiting ' : 'Answered in '}</span>
            {elapsed.label}
          </span>
        )}
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        {waiting ? (
          <button
            type="button"
            className={PILL_ACK}
            onClick={() => {
              ackedHere.current = true
              onAcknowledge(req.id)
            }}
          >
            <Check className="size-3.5" aria-hidden="true" />
            Acknowledge
            <span className="sr-only">: {type.staff} for Table 5</span>
          </button>
        ) : (
          <>
            <span className="pill bg-saffron-50 text-saffron-700 ring-1 ring-saffron-200">
              <Footprints className="size-3.5" aria-hidden="true" />
              On the way
            </span>
            <button ref={doneRef} type="button" className={PILL_DONE} onClick={() => onDone(req.id)}>
              Done
              <span className="sr-only">: {type.staff} for Table 5</span>
            </button>
          </>
        )}
      </div>
    </li>
  )
}
