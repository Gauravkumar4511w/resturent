// Join (or log back into) the restaurant's rewards with a phone number.
import { useState } from 'react'
import { Gift, Phone, Sparkles } from 'lucide-react'
import { setDevice } from '../../device.js'
import { joinRewards } from '../../store/actions.js'
import { LOYALTY } from '../../store/selectors.js'
import { toast } from '../../ui/toast.js'
import { Button, Card, TextField, Tile } from '../../ui/kit.jsx'

const digits = (p) => String(p).replace(/\D/g, '')

export default function JoinRewards({ s, defaultName }) {
  const [phone, setPhone] = useState('')
  const [name, setName] = useState(defaultName || '')
  const [error, setError] = useState('')
  const first = LOYALTY.rewards[0]

  const submit = (e) => {
    e.preventDefault()
    const clean = digits(phone)
    if (clean.length < 10) {
      setError('Please enter your 10-digit mobile number.')
      return
    }
    const existing = Object.values(s.loyalty.members).find((m) => digits(m.phone) === clean)
    const id = joinRewards({ phone: phone.trim(), name: name.trim() || 'Member' })
    if (!id) {
      setError('That number didn’t work. Please check it and try again.')
      return
    }
    setDevice({ memberId: id })
    if (existing) toast(`Welcome back, ${existing.name} — you have ${existing.points} points`, { tone: 'success' })
    else toast(`Welcome to ${s.restaurant.name} Rewards — ${LOYALTY.welcome} points to start!`, { tone: 'success' })
  }

  return (
    <>
      <Card tint="saffron" className="p-5">
        <div className="flex items-start gap-4">
          <Tile tint="saffron" icon={Gift} size="lg" />
          <div className="min-w-0">
            <h2 className="text-[20px] leading-tight font-extrabold tracking-[-0.03em] text-ink-900">
              Eat, earn, <em className="accent text-tomato-700">treat yourself</em>
            </h2>
            <p className="mt-1 text-[13.5px] leading-snug text-ink-700">Join {s.restaurant.name} Rewards with just your phone number.</p>
          </div>
        </div>
        <ul className="mt-4 space-y-2 text-[14px] font-semibold text-ink-800">
          <li className="flex items-center gap-2">
            <Sparkles className="size-4 shrink-0 text-saffron-700" aria-hidden="true" />1 point for every ₹{LOYALTY.pointsPer} you pay
          </li>
          <li className="flex items-center gap-2">
            <Sparkles className="size-4 shrink-0 text-saffron-700" aria-hidden="true" />
            {LOYALTY.welcome} welcome points when you join
          </li>
          {first && (
            <li className="flex items-center gap-2">
              <Sparkles className="size-4 shrink-0 text-saffron-700" aria-hidden="true" />
              {first.label} at {first.points} points
            </li>
          )}
        </ul>
      </Card>

      <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
        <TextField
          label="Mobile number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          prefix={<Phone className="size-4" aria-hidden="true" />}
          placeholder="98765 43210"
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value)
            setError('')
          }}
          error={error}
          hint={error ? undefined : 'Already a member? Enter the same number — it logs you straight in.'}
          maxLength={18}
        />
        <TextField label="Your name" autoComplete="name" placeholder="e.g. Aarav" value={name} onChange={(e) => setName(e.target.value)} maxLength={30} />
        <Button type="submit" block size="lg" icon={Gift}>
          Join or log in
        </Button>
        <p className="text-center text-[12.5px] text-ink-500">Demo: try the member number 90000 00000. We never send messages.</p>
      </form>
    </>
  )
}
