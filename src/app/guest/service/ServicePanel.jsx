import { useId } from 'react'
import { Check, CircleCheck, Clock, X } from 'lucide-react'
import { REQUEST_TYPES, fmtTime } from '../../store/selectors.js'
import StatusPill from '../../ui/StatusPill.jsx'
import { REQUEST_STATUS } from '../../ui/status.js'
import { SHEET_REQUESTS, isOpen, requestLabel, statusLine, steps } from './requests.js'

/** Contents of the "More requests" sheet: one-tap request buttons and the live list. */
export default function ServicePanel({ requests, onSend, onCancel, listHeadingRef }) {
  const active = requests.filter(isOpen)
  const done = requests.filter((q) => !isOpen(q)).slice(0, 5)
  const openOf = (type) => active.find((q) => q.type === type)
  const quickId = useId()

  return (
    <div className="space-y-5">
      <div>
        <h3 id={quickId} className="text-xs font-extrabold tracking-wider text-ink-900 uppercase">
          One tap sends it
        </h3>
        <ul className="mt-2 grid grid-cols-2 gap-2" aria-labelledby={quickId}>
          {SHEET_REQUESTS.map((type) => {
            const t = REQUEST_TYPES[type]
            const q = openOf(type)
            const seen = q?.status === 'ack'
            return (
              <li key={type} className={type === 'waiter' ? 'col-span-2' : ''}>
                <button
                  type="button"
                  onClick={() => onSend(type)}
                  className={`flex min-h-14 w-full cursor-pointer items-center gap-2.5 rounded-2xl px-3 py-2 text-left ring-1 transition active:scale-[0.98] ${
                    q ? (seen ? 'bg-basil-50 ring-basil-200' : 'bg-saffron-50 ring-saffron-200') : 'bg-white ring-line-strong hover:bg-paper-2'
                  }`}
                >
                  <span className="text-xl" aria-hidden="true">
                    {t.emoji}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm leading-tight font-bold text-ink-900">{t.ask}</span>
                    {q && (
                      <span className={`block text-[11px] font-bold ${seen ? 'text-basil-700' : 'text-saffron-700'}`}>
                        {seen ? `${q.ackBy ?? 'Staff'} on the way` : `Sent ${fmtTime(q.at)}`}
                      </span>
                    )}
                  </span>
                  {q && <Check className={`size-4 shrink-0 ${seen ? 'text-basil-700' : 'text-saffron-700'}`} strokeWidth={3} aria-hidden="true" />}
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <div>
        <div className="flex items-baseline justify-between gap-2">
          <h3 ref={listHeadingRef} tabIndex={-1} className="text-xs font-extrabold tracking-wider text-ink-900 uppercase outline-none">
            Your table’s requests
          </h3>
          {active.length > 0 && <span className="mono text-[11px] font-bold text-ink-700">{active.length} open</span>}
        </div>

        {requests.length === 0 ? (
          <p className="mt-2 rounded-2xl border border-dashed border-line-strong px-4 py-5 text-center text-xs leading-relaxed text-ink-500">
            No requests yet. Tap a button above and staff see it on their console right away.
          </p>
        ) : (
          <>
            {active.length > 0 && (
              <ul className="mt-2 space-y-2">
                {active.map((q) => (
                  <RequestCard key={q.id} q={q} onCancel={() => onCancel(q)} />
                ))}
              </ul>
            )}
            {done.length > 0 && (
              <ul className="mt-2 space-y-1.5" aria-label="Finished requests">
                {done.map((q) => (
                  <li key={q.id} className="flex items-center gap-2.5 rounded-xl bg-paper-2/70 px-3 py-2 text-xs font-semibold text-ink-700">
                    {q.cancelled ? (
                      <X className="size-3.5 shrink-0 text-ink-500" aria-hidden="true" />
                    ) : (
                      <CircleCheck className="size-3.5 shrink-0 text-basil-700" aria-hidden="true" />
                    )}
                    <span className="min-w-0 flex-1 truncate">
                      <span aria-hidden="true">{REQUEST_TYPES[q.type]?.emoji} </span>
                      {requestLabel(q.type)}
                    </span>
                    <span className="mono shrink-0 text-[11px] text-ink-500">{statusLine(q)}</span>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>

      <p className="flex items-start gap-2 text-xs leading-relaxed text-ink-500">
        <Clock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        Requests go straight to the staff console. Tapping again won’t send a duplicate.
      </p>
    </div>
  )
}

function RequestCard({ q, onCancel }) {
  const t = REQUEST_TYPES[q.type]
  const st = steps(q)
  const reached = q.status === 'open' ? 0 : q.status === 'ack' ? 1 : 2
  const seen = q.status === 'ack'
  return (
    <li className="animate-pop-in rounded-2xl bg-white p-3 shadow-soft ring-1 ring-line">
      <div className="flex items-start gap-2.5">
        <span className={`grid size-10 shrink-0 place-items-center rounded-xl text-lg ${seen ? 'bg-basil-100' : 'bg-paper-2'}`} aria-hidden="true">
          {t?.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-sm font-bold text-ink-900">{requestLabel(q.type)}</span>
            <StatusPill meta={REQUEST_STATUS[q.status]} />
          </p>
          <p className={`mt-0.5 text-xs leading-snug font-semibold ${seen ? 'text-basil-700' : 'text-ink-500'}`}>{statusLine(q)}</p>
          {q.guestName && <p className="text-[11px] text-ink-500">Asked by {q.guestName}</p>}
        </div>
        <button type="button" onClick={onCancel} className="shrink-0 cursor-pointer rounded-full px-2.5 py-1.5 text-xs font-bold text-ink-700 ring-1 ring-line-strong hover:bg-paper-2">
          Cancel<span className="sr-only"> {requestLabel(q.type).toLowerCase()} request</span>
        </button>
      </div>
      <ol className="mt-3 grid grid-cols-3 gap-1.5" aria-label="Request progress">
        {st.map((s, i) => {
          const on = i <= reached
          return (
            <li key={s.key} className="min-w-0">
              <span className={`block h-1 rounded-full transition-colors duration-500 ${on ? 'bg-basil-500' : 'bg-line'}`} aria-hidden="true" />
              <span className={`mt-1.5 block truncate text-[11px] leading-tight font-bold ${on ? 'text-ink-900' : 'text-ink-500'}`}>{s.label}</span>
              <span className="mono block text-[10px] text-ink-500">
                {on && s.at ? (
                  fmtTime(s.at)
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
