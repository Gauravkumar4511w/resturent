import { BellRing, Check, Footprints } from 'lucide-react'
import { fmtTime } from '../store/selectors.js'
import StatusPill from '../ui/StatusPill.jsx'
import { REQUEST_STATUS } from '../ui/status.js'
import { TableTag, Wait } from './bits.jsx'
import QueuePanel from './QueuePanel.jsx'
import { acknowledge, resolve } from './staffActions.js'
import { useStaff } from './staffContext.js'
import { AGE_LIMITS, ageOf, BTN, isFresh, realMs, requestType, tableName } from './staffData.js'

/** S4: open and acknowledged guest requests (quick-request chips + waiter calls). */
export default function RequestQueue({ requests }) {
  return (
    <QueuePanel
      id="q-requests"
      title="Guest requests"
      Icon={BellRing}
      tint="bg-tomato-100 text-tomato-700"
      countCls="bg-tomato-600 text-white"
      count={requests.length}
      hint="The guest's phone shows “on the way” and “done” as soon as you tap."
      empty="Nobody is waiting. Waiter calls and requests for water, napkins, cutlery or the bill show up here."
    >
      {requests.map((q) => (
        <RequestRow key={q.id} q={q} scope="q" />
      ))}
    </QueuePanel>
  )
}

/**
 * One request with its actions. Used in the queue and in the table sheet
 * (`scope` keeps element ids unique; `doneFocusId` is where focus goes once it is resolved).
 */
export function RequestRow({ q, scope, doneFocusId = 'q-requests-h', showTable = true }) {
  const { by, now } = useStaff()
  const type = requestType(q.type)
  const waitMs = realMs(q.at, now)
  const isOpen = q.status === 'open'
  const doneId = `${scope}-done-${q.id}`
  return (
    <li className={`relative animate-pop-in px-4 py-3.5 ${isOpen ? 'bg-tomato-50' : 'bg-white'}`}>
      {isOpen && <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-tomato-500" />}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {showTable && <TableTag table={q.table} />}
        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-2xl bg-white text-xl ring-1 ring-line">
          {type.emoji}
        </span>
        <div className="min-w-0 flex-1 basis-40">
          <h3 className="flex flex-wrap items-center gap-x-2 text-sm font-bold text-ink-900">
            {type.label}
            {isOpen && isFresh(q.at, now) && (
              <span className="rounded-full bg-tomato-600 px-2 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">Just in</span>
            )}
          </h3>
          <p className="text-xs text-ink-500">
            {q.guestName || 'Guest'} · asked {fmtTime(q.at)}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <StatusPill meta={REQUEST_STATUS[q.status]}>{isOpen ? 'Not seen yet' : `${q.ackBy ?? 'Staff'} on the way`}</StatusPill>
          <Wait label="Waiting" ms={waitMs} tone={isOpen ? ageOf(waitMs, ...AGE_LIMITS.request) : 'ok'} />
        </div>
      </div>
      <div className="mt-2.5 flex flex-wrap justify-end gap-2">
        {isOpen && (
          <button type="button" onClick={() => acknowledge(q, by, doneId)} className={`${BTN.primary} ${BTN.sm}`}>
            <Footprints className="size-4" aria-hidden="true" />
            On my way
            <span className="sr-only">
              {' '}
              to {tableName(q.table)}: {type.label}
            </span>
          </button>
        )}
        <button type="button" id={doneId} onClick={() => resolve(q, by, doneFocusId)} className={`${BTN.secondary} ${BTN.sm}`}>
          <Check className="size-4" aria-hidden="true" />
          Done
          <span className="sr-only">
            : {type.label}, {tableName(q.table)}
          </span>
        </button>
      </div>
    </li>
  )
}
