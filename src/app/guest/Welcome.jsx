// First screen after scanning the table QR (once per phone per table): confirms
// the restaurant and table, shows who has already joined, asks for an optional name.

import { useId, useState } from 'react'
import { ArrowRight, Check, ChefHat, MapPin, ReceiptText, Smartphone } from 'lucide-react'
import { useStore } from '../store/store.js'
import { useGuest } from './guestContext.js'
import { afterRender, focusMainHeading } from './menu/focus.js'
import { NAME_MAX, plural } from './menu/menuData.js'

const STEPS = [
  { title: 'Order from your phone', Icon: Smartphone, tone: 'bg-tomato-100 text-tomato-700' },
  { title: 'Follow your food', Icon: ChefHat, tone: 'bg-ocean-100 text-ocean-700' },
  { title: 'Pay at the table', Icon: ReceiptText, tone: 'bg-basil-100 text-basil-700' },
]

const AVATARS = [
  'bg-ocean-100 text-ocean-700',
  'bg-plum-100 text-plum-700',
  'bg-basil-100 text-basil-700',
  'bg-saffron-100 text-saffron-700',
  'bg-tomato-100 text-tomato-700',
]

export default function Welcome({ onDone }) {
  const { table, session, sessionId, me, setName } = useGuest()
  const restaurant = useStore((s) => s.restaurant.name)
  const ordersSoFar = useStore((s) => Object.values(s.orders).filter((o) => o.sessionId === sessionId).length)
  const [draft, setDraft] = useState(me.name || '')
  const nameId = useId()
  const hintId = useId()
  const tableNo = table.slice(1)
  const guests = session?.guests ?? []
  const typed = draft.trim()

  const submit = (e) => {
    e.preventDefault()
    const name = typed.slice(0, NAME_MAX)
    if (name !== (me.name || '')) setName(name)
    onDone()
    // The button the guest pressed is gone: put focus on the next screen's heading.
    afterRender(focusMainHeading)
  }

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col">
      <div className="relative overflow-hidden bg-linear-to-b from-tomato-50 via-saffron-50/70 to-white">
        <div className="dot-grid absolute inset-0" aria-hidden="true" />

        <div className="relative flex items-center gap-2.5 px-5 pt-4">
          <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-tomato-600 text-sm text-white" aria-hidden="true">
            🍛
          </span>
          <p className="min-w-0 flex-1 truncate text-xs font-bold text-ink-700">{restaurant} · Dine-in</p>
          {/* room for the floating Demo button */}
          <span className="w-16 shrink-0" aria-hidden="true" />
        </div>

        <div className="relative px-6 pt-9 pb-8 text-center">
          <div className="relative mx-auto w-fit" aria-hidden="true">
            <span className="grid size-24 place-items-center rounded-[2rem] bg-white text-5xl shadow-lift ring-1 ring-line">🍛</span>
            <span className="absolute -right-2 -bottom-2 grid size-9 place-items-center rounded-full bg-basil-600 text-white ring-4 ring-white">
              <Check className="size-5" strokeWidth={3} />
            </span>
            <span className="absolute top-1 -left-12 animate-float text-2xl">🫓</span>
            <span className="absolute -top-2 -right-12 animate-float text-2xl [animation-delay:1.4s]">🥭</span>
            <span className="absolute -bottom-3 -left-8 animate-float text-xl [animation-delay:2.6s]">🌶️</span>
          </div>

          <p className="eyebrow mt-8 justify-center">Scanned at your table</p>
          <h1 className="mt-2 font-display text-[2rem] leading-[1.05] font-bold tracking-tight text-ink-900">Welcome to {restaurant}</h1>
          <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[15px] font-extrabold text-tomato-700 shadow-soft ring-1 ring-tomato-200">
            <MapPin className="size-4" aria-hidden="true" />
            You’re at Table {tableNo}
          </p>
          <p className="mx-auto mt-4 max-w-[20rem] text-[15px] leading-relaxed text-ink-700">
            This is our menu, right in your browser. There’s nothing to install and no sign-up.
          </p>
        </div>
      </div>

      <div className="flex-1 space-y-5 px-5 pb-6">
        <section aria-labelledby={`${nameId}-table`} className="card p-4">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id={`${nameId}-table`} className="text-sm font-extrabold text-ink-900">
              At Table {tableNo}
            </h2>
            <p className="text-xs font-semibold text-ink-500" aria-live="polite">
              {plural(guests.length, 'person', 'people')} joined
            </p>
          </div>
          <ul className="mt-3 flex flex-wrap gap-2">
            {guests.map((x, i) => {
              const mine = x.id === me.guestId
              const label = mine ? typed || 'You' : x.name || 'Guest'
              return (
                <li key={x.id} className="inline-flex animate-pop-in items-center gap-2 rounded-full bg-paper-2 py-1 pr-3 pl-1 ring-1 ring-line">
                  <span
                    className={`grid size-7 place-items-center rounded-full text-xs font-extrabold ${mine ? 'bg-tomato-600 text-white' : AVATARS[i % AVATARS.length]}`}
                    aria-hidden="true"
                  >
                    {label.charAt(0).toUpperCase()}
                  </span>
                  <span className="text-[13px] font-bold text-ink-900">{label}</span>
                  {mine && typed && <span className="text-[11px] font-bold text-tomato-700">(you)</span>}
                </li>
              )
            })}
          </ul>
          <p className="mt-3 text-xs leading-relaxed text-ink-500">
            Everyone who scans this table’s code joins the same table. You share one bill, see each other’s orders and play the games together.
          </p>
          {ordersSoFar > 0 && (
            <p className="mt-2 text-xs font-bold text-ocean-700">
              Your table has placed {plural(ordersSoFar, 'order')} so far. You’ll find {ordersSoFar === 1 ? 'it' : 'them'} on the Order tab.
            </p>
          )}
        </section>

        <div>
          <label htmlFor={nameId} className="flex items-baseline justify-between gap-2 text-sm font-extrabold text-ink-900">
            What should we call you?
            <span className="text-xs font-semibold text-ink-500">Optional</span>
          </label>
          <input
            id={nameId}
            value={draft}
            onChange={(e) => setDraft(e.target.value.slice(0, NAME_MAX))}
            maxLength={NAME_MAX}
            autoComplete="given-name"
            enterKeyHint="go"
            placeholder="Your first name"
            aria-describedby={hintId}
            className="mt-2 block w-full rounded-full bg-white px-4 py-3 text-base font-semibold text-ink-900 ring-1 ring-line-strong transition placeholder:font-medium placeholder:text-ink-500 focus:ring-2 focus:ring-tomato-500 focus:outline-none"
          />
          <p id={hintId} className="mt-1.5 px-1 text-xs text-ink-500">
            Your table sees it on your orders and in the games.
          </p>
        </div>

        <section aria-labelledby={`${nameId}-how`}>
          <h2 id={`${nameId}-how`} className="eyebrow">
            How it works
          </h2>
          <ol className="mt-3 grid grid-cols-3 gap-2">
            {STEPS.map(({ title, Icon, tone }) => (
              <li key={title} className="well flex flex-col items-center gap-2 px-2 py-3.5 text-center">
                <span className={`grid size-10 place-items-center rounded-xl ${tone}`}>
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="text-xs leading-snug font-bold text-ink-900">{title}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <div className="sticky bottom-0 border-t border-line bg-white/95 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
        <button type="submit" className="btn-primary w-full py-3.5 text-base">
          View the menu
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  )
}
