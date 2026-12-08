import { useEffect, useRef, useState } from 'react'
import { ArrowRight, BellRing } from 'lucide-react'
import { LiveDot } from '../../ui.jsx'
import { DEMO_TABLE, EVENTS, emit, useLive } from '../../../lib/liveBus.js'
import { useElapsed } from '../../../lib/hooks.js'
import { FLOOR, SEED_HELP } from '../ops/orderUtils.js'
import { TABLE_STATUS } from '../ops/tableStatus.js'
import { REQUEST_ICON } from './requests.js'

// The same floor the staff console and ops view show — first nine tables.
// T5 starts "In kitchen" because the seeded #1040 dinner is cooking.
const MAP_TABLES = FLOOR.slice(0, 9).map((t) => t.id)
const initialFloor = () =>
  Object.fromEntries(FLOOR.slice(0, 9).map((t) => [t.id, t.id === DEMO_TABLE ? 'kitchen' : t.status]))
const STAGE_TO_STATUS = { ordered: 'ordering', cooking: 'kitchen', ready: 'eating' }
const FREE_AFTER_PAYMENT_MS = 6000

/** What the floor staff see: a table flashes HELP the moment a guest taps a request chip. */
export default function StaffMapCard({ className = '' }) {
  const [floor, setFloor] = useState(initialFloor)
  const [alerts, setAlerts] = useState(() => [{ table: SEED_HELP.table, type: SEED_HELP.type, at: SEED_HELP.at }])
  const timers = useRef(new Set())

  useEffect(() => {
    const pending = timers.current
    return () => {
      pending.forEach(clearTimeout)
      pending.clear()
    }
  }, [])

  const setTable = (table, status) => setFloor((f) => (f[table] && f[table] !== status ? { ...f, [table]: status } : f))

  useLive(EVENTS.ORDER_PLACED, (d) => d?.table && setTable(d.table, 'ordering'))
  useLive(EVENTS.ORDER_DISPATCHED, (d) => d?.table && setTable(d.table, 'kitchen'))
  useLive(EVENTS.ORDER_STAGE, (d) => d?.table && STAGE_TO_STATUS[d.stage] && setTable(d.table, STAGE_TO_STATUS[d.stage]))
  useLive(EVENTS.HELP_REQUEST, (d) => {
    if (!d?.table || !d?.type) return
    setAlerts((a) =>
      a.some((x) => x.table === d.table && x.type === d.type)
        ? a
        : [{ table: d.table, type: d.type, at: Number(d.at) || Date.now() }, ...a],
    )
  })
  useLive(EVENTS.HELP_RESOLVED, (d) => {
    if (!d?.table) return
    setAlerts((a) => a.filter((x) => !(x.table === d.table && (!d.type || x.type === d.type))))
  })
  useLive(EVENTS.PAYMENT_DONE, (d) => {
    if (!d?.table) return
    setTable(d.table, 'paying')
    if (!(Number(d.remaining) > 0)) {
      const id = setTimeout(() => {
        timers.current.delete(id)
        setTable(d.table, 'free')
      }, FREE_AFTER_PAYMENT_MS)
      timers.current.add(id)
    }
  })

  const alertsFor = (table) => alerts.filter((a) => a.table === table)
  const resolve = (a) => emit(EVENTS.HELP_RESOLVED, { table: a.table, type: a.type })
  const summary = alerts.length
    ? `Staff map: HELP alerts — ${alerts.map((a) => `${a.table} ${a.type}`).join(', ')}.`
    : 'Staff map: no open requests.'

  return (
    <article className={`card-dark @container relative h-full overflow-hidden p-6 sm:p-7 ${className}`}>
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full blur-3xl transition-colors duration-700 ${
          alertsFor(DEMO_TABLE).length ? 'bg-chili-500/15' : 'bg-ember-500/8'
        }`}
      />
      <div className="relative grid gap-6 @xl:grid-cols-[1fr_1.15fr] @xl:items-center">
        <div>
          <span className="grid size-11 place-items-center rounded-2xl bg-chili-500/15 text-chili-400 ring-1 ring-chili-500/30">
            <BellRing className="size-5" aria-hidden="true" />
          </span>
          <h3 className="h-card mt-4 text-cream-50">Requests without the wave</h3>
          <p className="mt-2 text-sm leading-relaxed text-cream-200/70">
            Water, Napkins or Bill — one tap on the guest's phone raises an instant{' '}
            <strong className="font-bold text-chili-400">HELP</strong> alert on the staff's live table map. Nobody has to
            catch a server's eye.
          </p>
          <a
            href="#staff"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ember-400 transition hover:text-ember-300"
          >
            See it on the staff console
            <ArrowRight className="size-4" aria-hidden="true" />
          </a>
        </div>

        <div className="rounded-2xl bg-char-950/70 p-3.5 ring-1 ring-white/[0.06]">
          <div className="flex items-center justify-between gap-2 px-1 pb-3">
            <p className="font-mono text-[10px] font-semibold tracking-widest text-cream-200/60 uppercase">
              Staff view · Live table map
            </p>
            <LiveDot />
          </div>
          <div className="grid grid-cols-3 gap-2" aria-hidden="true">
            {MAP_TABLES.map((id) => {
              const help = alertsFor(id)
              const you = id === DEMO_TABLE
              if (help.length) {
                return (
                  <div
                    key={id}
                    className="grid min-h-14 place-content-center rounded-xl bg-chili-400 px-1 py-2 text-center text-char-950 animate-pulse-ring"
                  >
                    <span className="mono text-xs font-bold">{id}</span>
                    <span className="truncate text-[9px] font-extrabold tracking-wider uppercase">
                      Help · {help.map((h) => h.type).join(', ')}
                    </span>
                  </div>
                )
              }
              const st = TABLE_STATUS[floor[id]] ?? TABLE_STATUS.seated
              return (
                <div
                  key={id}
                  className={`grid min-h-14 place-content-center rounded-xl border px-1 py-2 text-center ${st.tile} ${
                    you ? 'ring-2 ring-ember-500/70 ring-offset-2 ring-offset-char-950' : ''
                  }`}
                >
                  <span className={`mono text-xs font-bold ${you ? 'text-cream-50' : st.text}`}>
                    {id}
                    {you && <span className="ml-1 text-[9px] font-semibold text-ember-300">· you</span>}
                  </span>
                  <span className={`truncate text-[9px] font-semibold tracking-wider uppercase ${st.text}`}>{st.label}</span>
                </div>
              )
            })}
          </div>

          <p className="sr-only" aria-live="polite">
            {summary}
          </p>
          <div className="mt-3 space-y-1.5">
            {alerts.length ? (
              alerts.map((a) => <PendingRow key={`${a.table}:${a.type}`} alert={a} onResolve={resolve} />)
            ) : (
              <p className="px-1 py-1.5 text-xs text-cream-200/55">No open requests. Tap a chip on the guest's phone.</p>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}

function PendingRow({ alert, onResolve }) {
  const { label } = useElapsed(alert.at)
  const Icon = REQUEST_ICON[alert.type] ?? BellRing
  return (
    <div className="flex animate-slide-in items-center gap-2.5 rounded-xl bg-chili-500/10 py-1.5 pr-1.5 pl-3 ring-1 ring-chili-500/25">
      <Icon className="size-4 shrink-0 text-chili-400" aria-hidden="true" />
      <p className="min-w-0 truncate text-sm text-cream-50">
        <span className="font-bold">{alert.table}</span> · {alert.type}
      </p>
      <span className="mono ml-auto text-xs text-cream-200/70">{label}</span>
      <button
        type="button"
        onClick={() => onResolve(alert)}
        aria-label={`Mark ${alert.type} request for ${alert.table} as done`}
        className="cursor-pointer rounded-full bg-cream-50 px-3 py-1 text-[11px] font-bold text-char-900 transition hover:bg-white"
      >
        Done
      </button>
    </div>
  )
}
