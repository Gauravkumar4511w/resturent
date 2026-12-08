import { BellRing, Check } from 'lucide-react'
import { GuestAppBar, PhoneFrame } from '../../ui.jsx'
import { MINI_LABEL } from './styles.js'
import { QUICK_REQUESTS, REQUEST_TYPES, STEPS, demoClock, guestStatusText, latestUpdate } from './waiter.js'

/** Guest side: one big "Call waiter" button, quick-request chips and live status for each request. */
export default function WaiterPhone({ requests, onSend }) {
  const active = requests.filter((r) => r.status !== 'done')
  const done = requests.filter((r) => r.status === 'done').slice(-3).reverse()
  const isActive = (type) => active.some((r) => r.type === type)
  const waiterActive = isActive('waiter')
  const latest = latestUpdate(requests)
  const liveText = latest ? `${REQUEST_TYPES[latest.type].short}: ${guestStatusText(latest)}.` : ''

  return (
    <PhoneFrame label="Guest phone: call a waiter" path="/table" screenClassName="h-[620px]">
      <div className="flex h-full flex-col">
        <GuestAppBar subtitle="Table 5 · Your server is Ravi" />
        <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-5">
          <button
            type="button"
            onClick={() => onSend('waiter')}
            aria-disabled={waiterActive}
            className={`group flex w-full items-center gap-4 rounded-3xl p-4 text-left text-white transition active:scale-[0.99] ${
              waiterActive
                ? 'cursor-default bg-basil-600'
                : 'cursor-pointer bg-tomato-600 shadow-[0_14px_30px_-14px_var(--color-tomato-600)] hover:bg-tomato-700'
            }`}
          >
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-white/15 ring-1 ring-white/35">
              {waiterActive ? (
                <Check className="size-6" aria-hidden="true" />
              ) : (
                <BellRing className="size-6 group-hover:animate-wiggle" aria-hidden="true" />
              )}
            </span>
            <span className="min-w-0">
              <span className="block font-display text-xl leading-tight font-bold">
                {waiterActive ? 'Waiter called' : 'Call waiter'}
              </span>
              <span className="mt-0.5 block text-[12px] font-semibold text-white">
                {waiterActive ? 'Ravi has your call' : 'One tap. Ravi comes to Table 5.'}
              </span>
            </span>
          </button>

          <p className={`mt-5 ${MINI_LABEL}`} id="waiter-quick-label">
            Quick requests
          </p>
          <ul className="mt-2 grid grid-cols-2 gap-2" aria-labelledby="waiter-quick-label">
            {QUICK_REQUESTS.map((id) => {
              const type = REQUEST_TYPES[id]
              const on = isActive(id)
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => onSend(id)}
                    aria-disabled={on}
                    className={`flex min-h-12 w-full items-center gap-2 rounded-2xl px-2.5 py-2 text-left text-[13px] leading-tight font-bold ring-1 transition active:scale-[0.98] ${
                      on
                        ? 'cursor-default bg-basil-50 text-basil-700 ring-basil-200'
                        : 'cursor-pointer bg-white text-ink-900 ring-line-strong hover:bg-paper-2'
                    }`}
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

          <div className="mt-5 flex items-center justify-between">
            <p className={MINI_LABEL}>Your requests</p>
            {active.length > 0 && (
              <span className="mono text-[11px] font-bold text-basil-700">{active.length} open</span>
            )}
          </div>
          <p className="sr-only" aria-live="polite">
            {liveText}
          </p>
          {requests.length === 0 ? (
            <p className="mt-2 rounded-2xl border border-dashed border-line-strong px-4 py-5 text-center text-[12px] leading-relaxed text-ink-500">
              Nothing yet. Tap a button above and staff see it right away.
            </p>
          ) : (
            <>
              {active.length > 0 && (
                <ol className="mt-2 space-y-2">
                  {active.map((r) => (
                    <RequestCard key={r.id} req={r} />
                  ))}
                </ol>
              )}
              {done.length > 0 && (
                <ul className="mt-2 space-y-1.5" aria-label="Done">
                  {done.map((r) => (
                    <li
                      key={r.id}
                      className="flex items-center gap-2 rounded-xl bg-paper-2/70 px-3 py-2 text-[12px] font-semibold text-ink-700"
                    >
                      <Check className="size-3.5 shrink-0 text-basil-700" aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate">{REQUEST_TYPES[r.type].done}</span>
                      <span className="mono shrink-0 text-[10px] text-ink-500">{demoClock(r.t.done)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </PhoneFrame>
  )
}

function RequestCard({ req }) {
  const type = REQUEST_TYPES[req.type]
  const reachedIndex = STEPS.findIndex((s) => s.key === req.status)
  const onWay = req.status === 'onway'
  return (
    <li className="animate-pop-in rounded-2xl bg-white p-3 shadow-soft ring-1 ring-line">
      <div className="flex items-start gap-2.5">
        <span
          className={`grid size-9 shrink-0 place-items-center rounded-xl text-lg ${onWay ? 'bg-basil-100' : 'bg-paper-2'}`}
          aria-hidden="true"
        >
          {type.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-bold text-ink-900">{type.short}</p>
          <p className={`text-[12px] leading-snug font-semibold ${onWay ? 'text-basil-700' : 'text-ink-500'}`}>
            {guestStatusText(req)}
          </p>
        </div>
      </div>
      <ol className="mt-3 grid grid-cols-3 gap-1.5">
        {STEPS.map((s, i) => {
          const reached = i <= reachedIndex
          return (
            <li key={s.key} className="min-w-0">
              <span
                className={`block h-1 rounded-full transition-colors duration-500 ${reached ? 'bg-basil-500' : 'bg-line'}`}
                aria-hidden="true"
              />
              <span className={`mt-1.5 block text-[10.5px] leading-tight font-bold ${reached ? 'text-ink-900' : 'text-ink-500'}`}>
                {s.label}
              </span>
              <span className="mono block text-[10px] text-ink-500">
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
