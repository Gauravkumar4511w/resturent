import { BellRing, Clock, PartyPopper } from 'lucide-react'
import { fmtTime, mmss, REQUEST_TYPES } from '../store/selectors.js'
import StatusPill from '../ui/StatusPill.jsx'
import { REQUEST_STATUS } from '../ui/status.js'
import { Card, Empty, TableChip } from './Bits.jsx'

const LONG_WAIT = 60_000

/** M4 — guest requests that are still open, oldest first, with how long each has waited. */
export default function RequestsCard({ requests, now, announce }) {
  const unseen = requests.filter((q) => q.status === 'open').length
  return (
    <Card
      id="requests"
      title="Open guest requests"
      subtitle={requests.length ? `${unseen} not seen yet · ${requests.length - unseen} on the way` : 'Waiter calls, water, napkins, cutlery, the bill'}
      icon={BellRing}
      tint={requests.length ? 'bg-tomato-100 text-tomato-700' : 'bg-basil-100 text-basil-700'}
    >
      {/* Screen readers hear each new request once; the list itself is not live. */}
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
      {requests.length === 0 ? (
        <Empty icon={PartyPopper} title="Nobody is waiting">
          Requests from the guest app appear here the moment they are sent.
        </Empty>
      ) : (
        <ul className="space-y-2">
          {requests.map((q) => {
            const type = REQUEST_TYPES[q.type]
            const waited = now - q.at
            const long = waited > LONG_WAIT && q.status === 'open'
            return (
              <li key={q.id} className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 ring-1 ${long ? 'bg-tomato-50 ring-tomato-200' : 'bg-white ring-line'}`}>
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-paper-2 text-lg" aria-hidden="true">
                  {type?.emoji ?? '🔔'}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-1.5 text-sm font-bold text-ink-900">
                    {type?.label ?? q.type}
                    <TableChip id={q.table} />
                  </p>
                  <p className="truncate text-xs text-ink-500">
                    {q.guestName} · sent {fmtTime(q.at)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <StatusPill meta={REQUEST_STATUS[q.status]}>{q.status === 'ack' && q.ackBy ? `${q.ackBy} on the way` : 'Not seen yet'}</StatusPill>
                  <span className={`inline-flex items-center gap-1 font-mono text-xs ${long ? 'font-bold text-tomato-700' : 'text-ink-900'}`}>
                    <Clock className="size-3" aria-hidden="true" />
                    <span className="sr-only">Waiting </span>
                    {mmss(waited)}
                    {long && <span className="sr-only"> (long wait)</span>}
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
