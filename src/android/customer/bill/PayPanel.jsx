// Pay at the table: how to split (full / equally / my items), tip, method → pay().
import { useState } from 'react'
import { Banknote, Check, CreditCard, Landmark, QrCode, Smartphone } from 'lucide-react'
import { pay } from '../../store/actions.js'
import { PAYMENT_METHODS, TIP_PRESETS, formatINR } from '../../store/selectors.js'
import { navigate } from '../../ui/nav.js'
import { toast } from '../../ui/toast.js'
import { Button, Card, Chip, Segmented, Stepper } from '../../ui/kit.jsx'
import { cx } from '../../ui/tints.js'
import { MAX_PEOPLE, MIN_PEOPLE, clampPeople, pointsFor, shareFor, tipFor } from './split.js'

const METHOD_ICON = { upi: QrCode, google: Smartphone, card: CreditCard, cash: Banknote, bank: Landmark }
const MODES = [
  { id: 'full', label: 'Full bill' },
  { id: 'equal', label: 'Equally' },
  { id: 'items', label: 'My items' },
]

function Label({ children }) {
  return <h3 className="mt-5 mb-2 text-[13px] font-bold text-ink-800">{children}</h3>
}

function ShareDetail({ share, people, setPeople, bill }) {
  if (share.mode === 'equal') {
    return (
      <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-canvas-2/70 p-3 ring-1 ring-line">
        <div>
          <p className="text-[14px] font-bold text-ink-900">Split between {people} people</p>
          <p className="text-[12.5px] text-ink-500">
            {formatINR(share.each)} each{share.covered > 0 ? ` · you’ve covered ${formatINR(share.covered)}` : ''}
          </p>
        </div>
        <Stepper size="sm" value={people} onChange={setPeople} min={MIN_PEOPLE} max={MAX_PEOPLE} label="Number of people" />
      </div>
    )
  }
  if (share.mode === 'items') {
    if (!share.lines.length) return <p className="mt-3 rounded-2xl bg-canvas-2/70 p-3 text-[13.5px] text-ink-700 ring-1 ring-line">You haven’t ordered anything yourself on this phone — choose another way to split.</p>
    return (
      <ul className="mt-3 space-y-1 rounded-2xl bg-canvas-2/70 p-3 ring-1 ring-line" aria-label="Your items">
        {share.lines.map((l) => (
          <li key={l.lineId} className="flex justify-between gap-2 text-[13.5px] text-ink-700">
            <span className="truncate">
              {l.qty > 1 ? `${l.qty}× ` : ''}
              {l.name}
            </span>
            <span className="font-gmono font-semibold">{l.unit ? formatINR(l.unit * l.qty) : 'Free'}</span>
          </li>
        ))}
        <li className="pt-1 text-[12.5px] text-ink-500">Plus your part of the GST{share.covered > 0 ? ` · you’ve covered ${formatINR(share.covered)}` : ''}</li>
      </ul>
    )
  }
  return <p className="mt-3 text-[13px] text-ink-500">You pay everything the table still owes ({formatINR(bill.remaining)}).</p>
}

export default function PayPanel({ c, bill, onPaid }) {
  const { s, me, table, session, guest } = c
  const [mode, setMode] = useState('full')
  const [people, setPeople] = useState(() => clampPeople(session.guests.length))
  const [tipPct, setTipPct] = useState(0)
  const [method, setMethod] = useState('upi')
  const [busy, setBusy] = useState(false)

  const share = shareFor(bill, { mode, people, guestId: me.guestId })
  const tip = tipFor(share.amount, tipPct)
  const total = share.amount + tip
  const m = PAYMENT_METHODS.find((x) => x.id === method)
  const member = me.memberId && s.loyalty.members[me.memberId]
  const pts = pointsFor(share.amount)

  const submit = () => {
    if (share.amount <= 0) return
    setBusy(true)
    const res = pay({ table, sessionId: session.id, guestId: me.guestId, guestName: guest?.name || me.name || 'Guest', amount: share.amount, tip, method, memberId: member ? me.memberId : null, share: mode })
    setBusy(false)
    if (!res) {
      toast('That payment didn’t go through. Please try again.', { tone: 'error' })
      return
    }
    onPaid(res)
  }

  return (
    <Card className="p-4" id="pay">
      <h2 className="text-[18px] font-extrabold tracking-[-0.02em] text-ink-900">
        Pay <em className="accent text-tomato-700">your share</em>
      </h2>
      <Label>How do you want to split it?</Label>
      <Segmented label="How to split the bill" options={MODES} value={mode} onChange={setMode} />
      <ShareDetail share={share} people={people} setPeople={setPeople} bill={bill} />

      <Label>Add a tip for the staff</Label>
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Tip">
        {TIP_PRESETS.map((p) => (
          <Chip key={p} selected={tipPct === p} onClick={() => setTipPct(p)}>
            {p === 0 ? 'No tip' : `${p}%`}
          </Chip>
        ))}
      </div>

      <Label>Pay with</Label>
      <div role="radiogroup" aria-label="Payment method" className="space-y-2">
        {PAYMENT_METHODS.map((pm) => {
          const Icon = METHOD_ICON[pm.id] ?? CreditCard
          const on = pm.id === method
          return (
            <button
              key={pm.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setMethod(pm.id)}
              className={cx('flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left transition active:scale-[0.99]', on ? 'bg-tomato-50 ring-2 ring-tomato-500' : 'bg-white ring-1 ring-line-strong hover:bg-canvas-2')}
            >
              <span className={cx('grid size-10 shrink-0 place-items-center rounded-xl', on ? 'bg-tomato-600 text-white' : 'bg-canvas-2 text-ink-700')}>
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-bold text-ink-900">{pm.label}</span>
                <span className="block text-[12.5px] text-ink-500">{pm.instant ? pm.note : `${pm.note} · confirmed by staff`}</span>
              </span>
              <span className={cx('grid size-6 place-items-center rounded-full', on ? 'bg-tomato-600 text-white' : 'ring-2 ring-line-strong')} aria-hidden="true">
                {on && <Check className="size-4" strokeWidth={3} />}
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-5 space-y-1.5 rounded-2xl bg-canvas-2/70 p-3.5 ring-1 ring-line" aria-live="polite">
        <div className="flex justify-between text-[14px] text-ink-700">
          <span>Your share (incl. GST)</span>
          <span className="font-gmono font-bold">{formatINR(share.amount)}</span>
        </div>
        <div className="flex justify-between text-[14px] text-ink-700">
          <span>Tip {tipPct ? `(${tipPct}%)` : ''}</span>
          <span className="font-gmono font-bold">{formatINR(tip)}</span>
        </div>
        <div className="flex justify-between border-t border-line-strong pt-1.5 text-[16px] font-extrabold text-ink-900">
          <span>You pay</span>
          <span className="font-gmono">{formatINR(total)}</span>
        </div>
        {pts > 0 &&
          (member ? (
            <p className="text-[12.5px] font-semibold text-basil-700">You’ll earn {pts} reward points{m?.instant ? '' : ' once staff confirm'}.</p>
          ) : (
            <button type="button" onClick={() => navigate('/c/rewards')} className="cursor-pointer text-left text-[12.5px] font-bold text-tomato-700 underline underline-offset-2">
              Join Rewards first to earn {pts} points on this
            </button>
          ))}
      </div>

      {share.amount <= 0 ? (
        <div className="mt-4 rounded-2xl bg-basil-50 p-3.5 text-[14px] text-ink-800 ring-1 ring-basil-200" role="status">
          <p className="font-bold">Your share is covered 👍</p>
          <p className="mt-0.5 text-[13px] text-ink-700">The table still owes {formatINR(bill.remaining)}.</p>
          <Button variant="tonal" className="mt-3" onClick={() => setMode('full')}>
            Pay the rest
          </Button>
        </div>
      ) : (
        <Button block size="lg" className="mt-4" loading={busy} onClick={submit}>
          {method === 'cash' ? `Pay ${formatINR(total)} in cash` : method === 'bank' ? `Pay ${formatINR(total)} by transfer` : `Pay ${formatINR(total)} with ${m?.label}`}
        </Button>
      )}
      <p className="mt-2 text-center text-[12px] text-ink-500">Demo — no money is charged.</p>
    </Card>
  )
}
