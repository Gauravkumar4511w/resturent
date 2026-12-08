import { useId, useMemo } from 'react'
import { Check } from 'lucide-react'
import { useStore } from '../../store/store.js'
import { REQUEST_TYPES } from '../../store/selectors.js'
import { useGuest } from '../guestContext.js'
import { ORDER_SCREEN_REQUESTS, openOfType, sessionRequests } from './requests.js'
import { sendRequest } from './send.js'

/** One-tap Water / Napkins / The bill row (used on the Order screen). */
export default function QuickRequestRow() {
  const { table, sessionId, me } = useGuest()
  const headingId = useId()
  const requests = useStore((s) => s.requests)
  const list = useMemo(() => sessionRequests(requests, sessionId), [requests, sessionId])

  return (
    <section aria-labelledby={headingId} className="card p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h2 id={headingId} className="text-base font-extrabold text-ink-900">
          Need something?
        </h2>
        <p className="text-xs text-ink-500">One tap. Staff see it right away.</p>
      </div>
      <ul className="mt-3 grid grid-cols-3 gap-2">
        {ORDER_SCREEN_REQUESTS.map((type) => {
          const t = REQUEST_TYPES[type]
          const q = openOfType(list, type)
          const seen = q?.status === 'ack'
          return (
            <li key={type}>
              <button
                type="button"
                onClick={() => sendRequest({ table, sessionId, type, guestName: me.name })}
                className={`flex min-h-[4.5rem] w-full cursor-pointer flex-col items-center justify-center gap-0.5 rounded-2xl px-1.5 py-2 text-center ring-1 transition active:scale-[0.97] ${
                  q ? (seen ? 'bg-basil-50 ring-basil-200' : 'bg-saffron-50 ring-saffron-200') : 'bg-white ring-line-strong hover:bg-paper-2'
                }`}
              >
                <span className="text-xl leading-none" aria-hidden="true">
                  {t.emoji}
                </span>
                <span className="text-[13px] leading-tight font-bold text-ink-900">{t.ask}</span>
                <span className={`inline-flex items-center gap-0.5 text-[11px] font-bold ${q ? (seen ? 'text-basil-700' : 'text-saffron-700') : 'text-ink-500'}`}>
                  {q && <Check className="size-3" strokeWidth={3} aria-hidden="true" />}
                  {q ? (seen ? `${q.ackBy ?? 'Staff'} on the way` : 'Sent') : 'Tap to ask'}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
