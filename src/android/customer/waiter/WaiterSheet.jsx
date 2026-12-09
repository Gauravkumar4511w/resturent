// One tap → the waiter comes (headline feature #3), plus quick requests with live status:
// Sent → Seen by staff (name) → Done.
import { Check, X } from 'lucide-react'
import { cancelRequest, requestHelp } from '../../store/actions.js'
import { REQUEST_TYPES, ago } from '../../store/selectors.js'
import { haptic, useNow } from '../../ui/hooks.js'
import { toast } from '../../ui/toast.js'
import { Button, Sheet } from '../../ui/kit.jsx'
import { cx } from '../../ui/tints.js'
import { QUICK_TYPES, openOf, tableRequests } from './requests.js'

const STEPS = ['Sent', 'Seen', 'Done']
const stepOf = (q) => (q.status === 'done' ? 2 : q.status === 'ack' ? 1 : 0)

function statusText(q) {
  if (q.status === 'done') return 'Done'
  if (q.status === 'ack') return `Seen by ${q.ackBy ?? 'staff'} — on the way`
  return 'Sent — waiting for staff'
}

function RequestRow({ q, now, mine }) {
  const t = REQUEST_TYPES[q.type] ?? { label: q.type, emoji: '🛎️' }
  const step = stepOf(q)
  return (
    <li className="rounded-2xl bg-white p-3.5 ring-1 ring-line">
      <div className="flex items-center gap-3">
        <span className="text-2xl" aria-hidden="true">
          {t.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-bold text-ink-900">{t.label}</p>
          <p className="text-[12.5px] text-ink-500">
            {mine ? 'You' : q.guestName} · {ago(q.at, now)}
          </p>
        </div>
        {q.status !== 'done' && (
          <Button variant="ghost" size="sm" className="-mr-2" onClick={() => cancelRequest(q.id)} aria-label={`Cancel the ${t.label.toLowerCase()} request`}>
            <X className="size-4" aria-hidden="true" />
            Cancel
          </Button>
        )}
      </div>
      <ol className="mt-3 flex items-center gap-1.5" aria-label={`Status: ${statusText(q)}`}>
        {STEPS.map((label, i) => (
          <li key={label} className="flex flex-1 items-center gap-1.5">
            <span className={cx('grid size-5 shrink-0 place-items-center rounded-full', i <= step ? (step === 2 ? 'bg-basil-600 text-white' : 'bg-tomato-600 text-white') : 'bg-canvas-3 text-ink-400')} aria-hidden="true">
              <Check className="size-3" strokeWidth={3} />
            </span>
            <span className={cx('text-[12px] font-bold whitespace-nowrap', i <= step ? 'text-ink-900' : 'text-ink-500')}>{i === 1 && q.ackBy && step >= 1 ? `Seen by ${q.ackBy}` : label}</span>
            {i < 2 && <span className={cx('h-0.5 flex-1 rounded-full', i < step ? 'bg-tomato-500' : 'bg-canvas-3')} aria-hidden="true" />}
          </li>
        ))}
      </ol>
    </li>
  )
}

export default function WaiterSheet({ c, open, onClose }) {
  const now = useNow(5000)
  if (!open || !c.session) return null
  const { s, table, session, guest, me } = c
  const list = tableRequests(s, session.id, now)
  const pending = openOf(list)
  const openType = (type) => pending.find((q) => q.type === type)
  const waiter = openType('waiter')

  const ask = (type) => {
    haptic(25)
    const already = openType(type)
    requestHelp({ table, sessionId: session.id, type, guestName: guest?.name || me.name || 'Guest' })
    if (already) toast(`Already asked — ${statusText(already).toLowerCase()}`)
    else toast(type === 'waiter' ? 'A waiter is on the way' : `Asked for ${REQUEST_TYPES[type].label.toLowerCase()}`, { tone: 'success' })
  }

  return (
    <Sheet open onClose={onClose} title="Need a hand?">
      <button
        type="button"
        onClick={() => ask('waiter')}
        className="flex w-full cursor-pointer items-center gap-4 rounded-3xl bg-linear-to-b from-tomato-600 to-[#c23a17] p-5 text-left text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.32),0_5px_0_var(--color-tomato-800),0_16px_26px_-10px_rgb(211_64_26/0.6)] transition active:translate-y-1"
        data-autofocus
      >
        <span className={cx('grid size-14 shrink-0 place-items-center rounded-2xl bg-white/20 text-3xl', waiter && 'animate-pulse-ring')} aria-hidden="true">
          🙋
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[21px] leading-tight font-extrabold tracking-[-0.02em]">{waiter ? 'Waiter called' : 'Call a waiter'}</span>
          <span className="mt-0.5 block text-[13.5px] font-semibold text-white/90">{waiter ? statusText(waiter) : 'One tap — someone comes to your table'}</span>
        </span>
      </button>

      <h3 className="mt-6 mb-2.5 px-1 text-[13px] font-bold tracking-[0.06em] text-ink-500 uppercase">Quick requests</h3>
      <div className="grid grid-cols-2 gap-2.5">
        {QUICK_TYPES.map((type) => {
          const t = REQUEST_TYPES[type]
          const sent = openType(type)
          return (
            <button
              key={type}
              type="button"
              onClick={() => ask(type)}
              aria-label={sent ? `${t.ask} — ${statusText(sent)}` : t.ask}
              className={cx('flex h-[72px] cursor-pointer items-center gap-3 rounded-2xl px-3.5 text-left transition active:scale-[0.97]', sent ? 'bg-tomato-50 ring-2 ring-tomato-300' : 'bg-white shadow-clay ring-1 ring-line hover:bg-canvas-2')}
            >
              <span className="text-[26px]" aria-hidden="true">
                {t.emoji}
              </span>
              <span className="min-w-0">
                <span className="block text-[14.5px] leading-tight font-bold text-ink-900">{t.ask}</span>
                {sent && <span className="mt-0.5 block text-[12px] font-semibold text-tomato-700">{sent.status === 'ack' ? 'On the way' : 'Sent'}</span>}
              </span>
            </button>
          )
        })}
      </div>

      <h3 className="mt-6 mb-2.5 px-1 text-[13px] font-bold tracking-[0.06em] text-ink-500 uppercase">Your table’s requests</h3>
      <div aria-live="polite">
        {list.length ? (
          <ul className="space-y-2">
            {list.map((q) => (
              <RequestRow key={q.id} q={q} now={now} mine={q.guestName === (guest?.name || me.name)} />
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl bg-canvas-2 px-4 py-3 text-[13.5px] text-ink-500">No requests yet. Tap above and a member of staff will see it straight away.</p>
        )}
      </div>
    </Sheet>
  )
}
