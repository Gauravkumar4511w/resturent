import { useEffect, useId, useRef, useState } from 'react'
import { Coins, Gift, Smartphone, Sparkles } from 'lucide-react'
import { getState } from '../../store/store.js'
import { joinRewards } from '../../store/actions.js'
import { toast } from '../../ui/toast.js'
import { useGuest } from '../guestContext.js'
import { DEMO_PHONE, EARN_RULE, REWARDS, cleanPhone, fmtPoints, prettyPhone } from './rewardsModel.js'

/** Join (or log back into) rewards with a phone number. */
export default function JoinForm({ onJoined, focusHeading, expired }) {
  const { me } = useGuest()
  const ids = { heading: useId(), phone: useId(), name: useId(), hint: useId(), error: useId() }
  const [phone, setPhone] = useState('')
  const [name, setName] = useState(me.name || '')
  const [error, setError] = useState('')
  const headingRef = useRef(null)
  const phoneRef = useRef(null)

  useEffect(() => {
    if (focusHeading) headingRef.current?.focus()
  }, [focusHeading])

  function submit(e) {
    e.preventDefault()
    const digits = cleanPhone(phone)
    if (!digits) {
      setError('Enter a 10-digit mobile number, for example 98765 43210.')
      phoneRef.current?.focus()
      return
    }
    setError('')
    const formatted = prettyPhone(digits)
    const existing = Object.values(getState().loyalty.members).find((m) => m.phone.replace(/\D/g, '') === digits)
    const id = joinRewards({ phone: formatted, name: name.trim() || me.name || 'Member' })
    if (!id) {
      setError('That did not work. Please try again.')
      return
    }
    if (existing) toast(`Welcome back, ${existing.name}. You have ${fmtPoints(existing.points)} points.`, { tone: 'success' })
    else toast('You’re in. 50 welcome points added.', { tone: 'success' })
    onJoined(id)
  }

  return (
    <section aria-labelledby={ids.heading} className="card overflow-hidden">
      <div className="relative overflow-hidden bg-saffron-100 px-5 pt-5 pb-6">
        <div className="dot-grid absolute inset-0" aria-hidden="true" />
        <div className="absolute -right-12 -bottom-20 size-52 rounded-full bg-saffron-200/80" aria-hidden="true" />
        <div className="absolute -right-3 -bottom-8 size-24 rounded-full bg-saffron-300/50" aria-hidden="true" />
        <div className="relative">
          <p className="eyebrow text-saffron-700">
            <Gift className="size-4" aria-hidden="true" />
            Spice Route Rewards
          </p>
          <h2 ref={headingRef} id={ids.heading} tabIndex={-1} className="mt-3 font-display text-2xl leading-tight font-bold tracking-tight text-ink-900 outline-none">
            Earn points every time you eat here
          </h2>
          <ul className="mt-4 space-y-2 text-sm font-semibold text-ink-700">
            <li className="flex items-start gap-2">
              <Coins className="mt-0.5 size-4 shrink-0 text-saffron-700" aria-hidden="true" />
              {EARN_RULE}
            </li>
            <li className="flex items-start gap-2">
              <Sparkles className="mt-0.5 size-4 shrink-0 text-saffron-700" aria-hidden="true" />
              {REWARDS[0].label} at {fmtPoints(REWARDS[0].points)} points
            </li>
            <li className="flex items-start gap-2">
              <Smartphone className="mt-0.5 size-4 shrink-0 text-saffron-700" aria-hidden="true" />
              No card or app. Just your phone number.
            </li>
          </ul>
        </div>
      </div>

      <form onSubmit={submit} noValidate className="space-y-4 px-5 pt-5 pb-5">
        {expired && (
          <p className="rounded-2xl bg-saffron-50 px-3 py-2.5 text-xs font-semibold text-ink-700 ring-1 ring-saffron-200">
            You were logged out of rewards. Enter your number to log back in.
          </p>
        )}
        <div>
          <label htmlFor={ids.phone} className="text-sm font-bold text-ink-900">
            Phone number
          </label>
          <div
            className={`mt-1.5 flex items-center rounded-2xl bg-white ring-1 focus-within:ring-2 ${
              error ? 'ring-tomato-600 focus-within:ring-tomato-600' : 'ring-line-strong focus-within:ring-tomato-500'
            }`}
          >
            <span className="mono pl-3.5 text-sm font-bold text-ink-500" aria-hidden="true">
              +91
            </span>
            <input
              ref={phoneRef}
              id={ids.phone}
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="98765 43210"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value)
                if (error) setError('')
              }}
              aria-invalid={error ? true : undefined}
              aria-describedby={`${ids.hint} ${ids.error}`}
              className="mono w-full min-w-0 rounded-2xl bg-transparent px-2.5 py-3 text-base font-bold text-ink-900 outline-none placeholder:font-semibold placeholder:text-ink-500"
            />
          </div>
          <p id={ids.error} aria-live="polite" className="mt-1.5 text-xs font-bold text-tomato-700 empty:hidden">
            {error}
          </p>
          <div id={ids.hint} className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-ocean-50 px-3 py-2.5 ring-1 ring-ocean-100">
            <p className="min-w-0 flex-1 text-xs leading-snug font-semibold text-ocean-700">
              Demo: use <span className="mono font-bold whitespace-nowrap">{DEMO_PHONE}</span> to log in as a member with 420 points.
            </p>
            <button
              type="button"
              onClick={() => {
                setPhone(DEMO_PHONE)
                setError('')
                phoneRef.current?.focus()
              }}
              className="shrink-0 cursor-pointer rounded-full bg-white px-3 py-1.5 text-xs font-bold text-ocean-700 ring-1 ring-ocean-200 hover:bg-ocean-100"
            >
              Use demo number
            </button>
          </div>
        </div>

        <div>
          <label htmlFor={ids.name} className="text-sm font-bold text-ink-900">
            Name <span className="font-semibold text-ink-500">(optional, for new members)</span>
          </label>
          <input
            id={ids.name}
            type="text"
            autoComplete="given-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={30}
            className="mt-1.5 w-full rounded-2xl bg-white px-3.5 py-3 text-base font-semibold text-ink-900 ring-1 ring-line-strong outline-none focus:ring-2 focus:ring-tomato-500"
          />
        </div>

        <button type="submit" className="btn-primary w-full">
          Join or log in
        </button>
        <p className="text-center text-xs leading-relaxed text-ink-500">New members get 50 welcome points. We only use your number for rewards.</p>
      </form>
    </section>
  )
}
