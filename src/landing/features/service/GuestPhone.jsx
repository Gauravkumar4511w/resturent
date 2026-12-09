import { BellRing, Check, Footprints } from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'
import { prefersReducedMotion } from '../../../lib/motion.js'
import { FloatCard, GuestAppBar, Phone3D, Tilt } from '../../ui/primitives.jsx'
import { MINI_LABEL, QUICK_REQUESTS, REQUEST_TYPES, STEPS, demoClock, guestStatusText } from './waiter.js'

// Big tactile "Call waiter" key: a raised clay edge that presses down.
const CALL_BASE =
  'group relative flex w-full items-center gap-4 rounded-[1.6rem] p-4 text-left text-white transition-[transform,box-shadow] duration-150'
const CALL_IDLE =
  'cursor-pointer bg-linear-to-b from-tomato-600 to-[#c23a17] shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_5px_0_var(--color-tomato-800),0_18px_30px_-14px_rgb(211_64_26/0.7)] hover:-translate-y-0.5 active:translate-y-1 active:shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_1px_0_var(--color-tomato-800),0_8px_14px_-8px_rgb(211_64_26/0.6)]'
const CALL_ACTIVE =
  'cursor-default bg-linear-to-b from-basil-600 to-basil-700 shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_5px_0_#134a2a,0_18px_30px_-14px_rgb(35_130_74/0.6)]'

const QUICK_BASE =
  'flex min-h-12 w-full items-center gap-2 rounded-2xl px-2.5 py-2 text-left text-[13px] leading-tight font-bold transition-[transform,box-shadow,background-color] duration-150'
const QUICK_IDLE =
  'cursor-pointer bg-white text-ink-900 shadow-[inset_0_1px_0_#fff,0_0_0_1px_var(--color-line-strong),0_3px_0_var(--color-line-strong)] hover:-translate-y-px active:translate-y-0.5 active:shadow-[0_0_0_1px_var(--color-line-strong),0_1px_0_var(--color-line-strong)]'
const QUICK_ON = 'cursor-default bg-basil-50 text-basil-700 shadow-[0_0_0_1px_var(--color-basil-200),0_3px_0_var(--color-basil-200)]'

/**
 * Guest side: one big "Call waiter" key, quick-request tiles and live status for each
 * request. When staff acknowledge, an "On the way" notification floats out of the screen.
 */
export default function GuestPhone({ requests, onSend, banner }) {
  const active = requests.filter((r) => r.status !== 'done')
  const done = requests.filter((r) => r.status === 'done').slice(-3).reverse()
  const isActive = (type) => active.some((r) => r.type === type)
  const waiterActive = isActive('waiter')

  return (
    <Tilt restX={4} restY={12} max={6} className="relative mx-auto w-full max-w-[330px]">
      <Phone3D tilt={false} className="transform-3d" label="Guest phone: call a waiter" path="/table" screenClassName="h-[600px]">
        <div className="flex h-full flex-col">
          <GuestAppBar subtitle="Table 5 · Your server is Ravi" />
          <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-5">
            <button
              type="button"
              onClick={(e) => onSend('waiter', e.currentTarget)}
              aria-disabled={waiterActive || undefined}
              className={`${CALL_BASE} ${waiterActive ? CALL_ACTIVE : CALL_IDLE}`}
            >
              <span className="grid size-14 shrink-0 place-items-center rounded-full bg-white/15 ring-1 ring-white/40">
                {waiterActive ? (
                  <Check className="size-6" aria-hidden="true" />
                ) : (
                  <BellRing className="size-6 group-hover:animate-wiggle motion-reduce:group-hover:animate-none" aria-hidden="true" />
                )}
              </span>
              <span className="min-w-0">
                <span className="block text-xl leading-tight font-extrabold tracking-tight">
                  {waiterActive ? 'Waiter called' : 'Call waiter'}
                </span>
                <span className="mt-0.5 block text-[12px] font-semibold">
                  {waiterActive ? 'Ravi has your call' : 'One tap. Ravi comes to Table 5.'}
                </span>
              </span>
            </button>

            <p className={`mt-6 ${MINI_LABEL}`} id="waiter-quick-label">
              Quick requests
            </p>
            <ul className="mt-2 grid grid-cols-2 gap-2.5" aria-labelledby="waiter-quick-label">
              {QUICK_REQUESTS.map((id) => {
                const type = REQUEST_TYPES[id]
                const on = isActive(id)
                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={(e) => onSend(id, e.currentTarget)}
                      aria-disabled={on || undefined}
                      className={`${QUICK_BASE} ${on ? QUICK_ON : QUICK_IDLE}`}
                    >
                      <span className="text-base" aria-hidden="true">
                        {type.emoji}
                      </span>
                      <span className="min-w-0 flex-1">{type.label}</span>
                      {on && (
                        <>
                          <Check className="size-3.5 shrink-0" aria-hidden="true" />
                          <span className="sr-only">(requested)</span>
                        </>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>

            <div className="mt-6 flex items-center justify-between">
              <p className={MINI_LABEL}>Your requests</p>
              {active.length > 0 && <span className="gmono text-[11px] font-bold text-basil-700">{active.length} open</span>}
            </div>
            {requests.length === 0 ? (
              <p className="mt-2 rounded-2xl border border-dashed border-line-strong px-4 py-5 text-center text-[12px] leading-relaxed text-ink-500">
                Nothing yet. Tap a button above and staff see it right away.
              </p>
            ) : (
              <>
                {active.length > 0 && (
                  <ol className="mt-2 space-y-2.5">
                    {active.map((r) => (
                      <RequestCard key={r.id} req={r} />
                    ))}
                  </ol>
                )}
                {done.length > 0 && (
                  <ul className="mt-2.5 space-y-1.5" aria-label="Done">
                    {done.map((r) => (
                      <li key={r.id} className="flex items-center gap-2 rounded-xl bg-canvas-2 px-3 py-2 text-[12px] font-semibold text-ink-700">
                        <Check className="size-3.5 shrink-0 text-basil-700" aria-hidden="true" />
                        <span className="min-w-0 flex-1 truncate">{REQUEST_TYPES[r.type].done}</span>
                        <span className="gmono shrink-0 text-[10px] text-ink-500">{demoClock(r.t.done)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>
        </div>
      </Phone3D>

      {banner && <OnTheWayBanner key={banner.id} type={banner.type} />}
    </Tilt>
  )
}

/** Push notification that drops out of the screen toward the viewer, then floats at depth. */
function OnTheWayBanner({ type }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || typeof el.animate !== 'function' || prefersReducedMotion()) return
    const anim = el.animate(
      [
        { opacity: 0, transform: 'translate3d(0, -28px, 150px) rotateX(-24deg)' },
        { opacity: 1, transform: 'translate3d(0, 4px, 64px) rotateX(4deg)', offset: 0.7 },
        { opacity: 1, transform: 'translate3d(0, 0, 60px)' },
      ],
      { duration: 620, easing: 'cubic-bezier(.2,.8,.2,1)' },
    )
    return () => anim.cancel()
  }, [])
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-3 top-[4.4rem] z-10"
      style={{ transform: 'translate3d(0, 0, 60px)' }}
    >
      <FloatCard icon={Footprints} tint="basil" title="On the way" sub={REQUEST_TYPES[type].onWay} bob={false} />
    </div>
  )
}

function RequestCard({ req }) {
  const type = REQUEST_TYPES[req.type]
  const reachedIndex = STEPS.findIndex((s) => s.key === req.status)
  const onWay = req.status === 'onway'
  return (
    <li className="animate-pop-in rounded-2xl bg-white p-3 shadow-clay ring-1 ring-line">
      <div className="flex items-start gap-2.5">
        <span className={`grid size-9 shrink-0 place-items-center rounded-xl text-lg ${onWay ? 'bg-basil-100' : 'bg-canvas-2'}`} aria-hidden="true">
          {type.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-bold text-ink-900">{type.short}</p>
          <p className={`text-[12px] leading-snug font-semibold ${onWay ? 'text-basil-700' : 'text-ink-500'}`}>{guestStatusText(req)}</p>
        </div>
      </div>
      <ol className="mt-3 grid grid-cols-3 gap-1.5">
        {STEPS.map((s, i) => {
          const reached = i <= reachedIndex
          return (
            <li key={s.key} className="min-w-0">
              <span className={`block h-1.5 rounded-full transition-colors duration-500 ${reached ? 'bg-basil-500' : 'bg-line'}`} aria-hidden="true" />
              <span className={`mt-1.5 block text-[10.5px] leading-tight font-bold ${reached ? 'text-ink-900' : 'text-ink-500'}`}>{s.label}</span>
              <span className="gmono block text-[10px] text-ink-500">
                {reached ? (
                  demoClock(req.t[s.key])
                ) : (
                  <>
                    <span aria-hidden="true">—</span>
                    <span className="sr-only">not yet</span>
                  </>
                )}
              </span>
            </li>
          )
        })}
      </ol>
    </li>
  )
}
