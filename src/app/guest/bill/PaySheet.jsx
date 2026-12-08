import { useEffect, useRef, useState } from 'react'
import { Check, Copy, LoaderCircle, Smartphone } from 'lucide-react'
import { formatINR } from '../../../data/menu.js'
import { copyText } from '../../../lib/clipboard.js'
import { pay } from '../../store/actions.js'
import { METHOD_LABEL, sessionBill } from '../../store/selectors.js'
import { getState, useStore } from '../../store/store.js'
import Sheet from '../../ui/Sheet.jsx'
import { toast } from '../../ui/toast.js'
import { BANK_DETAILS, COLLECTOR, METHOD_INFO, PROCESSING_MS, isManual } from './billCopy.js'
import MethodMark from './MethodMark.jsx'
import PaymentResult from './PaymentResult.jsx'

const TITLES = {
  cash: 'Pay in cash',
  bank: 'Pay by bank transfer',
  card: 'Pay by card',
  apple: 'Pay with Apple Pay',
  google: 'Pay with Google Pay',
}

/**
 * Confirm sheet for one payment. `intent` is a snapshot taken when Pay was tapped:
 *   { key, method, amount, tip, tipPct, guest: { id, name, isMe }, payerName, mode, reference }
 * Steps: confirm → (processing, card / wallets only) → done (live result from the store).
 * Mount with key={intent.key} so every payment starts fresh.
 */
export default function PaySheet({ open, intent, table, sessionId, memberId, onClose, onPaid, onJoinRewards }) {
  const [step, setStep] = useState('confirm')
  const [paymentId, setPaymentId] = useState(null)
  const timer = useRef(null)
  const stepHeading = useRef(null)
  const firstStep = useRef(true)
  const payment = useStore((s) => (paymentId ? s.payments[paymentId] : null))
  const { method, amount, tip, guest } = intent
  const due = amount + tip

  useEffect(() => () => clearTimeout(timer.current), [])

  // Move focus with the flow: the button the guest pressed disappears on each step.
  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false
      return
    }
    stepHeading.current?.focus({ preventScroll: true })
  }, [step])

  function doPay() {
    const fresh = sessionBill(getState(), sessionId)
    const billed = Math.min(amount, fresh.remaining)
    if (billed <= 0) {
      toast('Nothing left to pay. The bill is already covered.', { tone: 'warning' })
      onClose(false)
      return
    }
    const tipNow = billed === amount ? tip : Math.round((tip * billed) / amount)
    const res = pay({
      table,
      sessionId,
      guestId: guest.id,
      guestName: guest.isMe ? intent.payerName : `${intent.payerName} for ${guest.name}`,
      amount: billed,
      tip: tipNow,
      method,
      memberId,
      share: intent.mode,
    })
    if (!res) {
      toast('That payment didn’t go through. Try again.', { tone: 'warning' })
      setStep('confirm')
      return
    }
    onPaid(res.paymentId)
    setPaymentId(res.paymentId)
    setStep('done')
    if (billed < amount) toast(`The bill changed while you paid. ${formatINR(billed)} was all that was left.`)
    const total = formatINR(billed + tipNow)
    if (res.status === 'paid') toast(`Paid ${total} by ${METHOD_LABEL[method]}`, { tone: 'success' })
    else if (method === 'cash') toast(`${COLLECTOR} is on the way to collect ${total}`)
    else toast('Transfer noted. Staff will confirm it.')
  }

  function confirm() {
    if (isManual(method)) {
      doPay()
      return
    }
    setStep('processing')
    clearTimeout(timer.current)
    timer.current = setTimeout(doPay, PROCESSING_MS)
  }

  function close() {
    clearTimeout(timer.current)
    if (step === 'processing') {
      setStep('confirm')
      toast('Payment canceled. Nothing was charged.')
    }
    onClose(step === 'done')
  }

  const forLine = guest.isMe ? (intent.mode === 'full' ? 'Everything the table still owes' : 'Your share') : `For ${guest.name}`
  const title = step === 'done' && payment ? (payment.status === 'paid' ? 'Payment complete' : 'Almost done') : TITLES[method]

  let footer = null
  if (step === 'confirm') {
    footer =
      method === 'apple' || method === 'google' ? (
        <button type="button" onClick={confirm} className="btn-ink w-full py-3">
          Confirm with {METHOD_LABEL[method]} · <span className="mono">{formatINR(due)}</span>
        </button>
      ) : (
        <button type="button" onClick={confirm} className="btn-primary w-full">
          {method === 'card' && <>Pay {formatINR(due)}</>}
          {method === 'bank' && <>I’ve sent the transfer</>}
          {method === 'cash' && <>Ask {COLLECTOR} to collect {formatINR(due)}</>}
        </button>
      )
  } else if (step === 'done') {
    footer = (
      <button type="button" onClick={close} className="btn-primary w-full">
        Done
      </button>
    )
  }

  return (
    <Sheet open={open} onClose={close} title={title} subtitle={`${forLine} · Table ${table.slice(1)}`} footer={footer}>
      {step === 'confirm' && (
        <div>
          {method === 'card' && <CardConfirm table={table} />}
          {(method === 'apple' || method === 'google') && <WalletConfirm method={method} due={due} />}
          {method === 'bank' && <BankConfirm due={due} reference={intent.reference} />}
          {method === 'cash' && <CashConfirm due={due} />}
          <Breakdown amount={amount} tip={tip} tipPct={intent.tipPct} />
          {!guest.isMe && (
            <p className="mt-3 text-xs leading-snug text-ink-500">
              You’re paying {guest.name}’s share from this phone. It shows as paid on everyone’s bill.
            </p>
          )}
        </div>
      )}

      {step === 'processing' && (
        <div className="flex flex-col items-center py-8 text-center" role="status">
          <LoaderCircle className="size-10 animate-spin text-ocean-600 motion-reduce:animate-none" aria-hidden="true" />
          <p ref={stepHeading} tabIndex={-1} className="mt-4 font-display text-lg font-bold text-ink-900">
            {METHOD_INFO[method].working}
          </p>
          <p className="mono mt-1 text-sm text-ink-500">
            {formatINR(due)} · {METHOD_LABEL[method]}
          </p>
          <p className="mt-3 text-xs text-ink-500">Close this sheet to cancel.</p>
        </div>
      )}

      {step === 'done' && payment && (
        <PaymentResult
          payment={payment}
          forName={guest.isMe ? null : guest.name}
          reference={intent.reference}
          memberId={memberId}
          onJoinRewards={onJoinRewards}
          headingRef={stepHeading}
        />
      )}
    </Sheet>
  )
}

function Breakdown({ amount, tip, tipPct }) {
  return (
    <dl className="well mt-4 space-y-1 p-3.5 text-sm text-ink-700">
      <div className="flex items-baseline justify-between gap-3">
        <dt>Bill share (incl. GST)</dt>
        <dd className="mono">{formatINR(amount)}</dd>
      </div>
      <div className="flex items-baseline justify-between gap-3">
        <dt>Tip{tipPct > 0 ? ` ${tipPct}%` : ''}</dt>
        <dd className="mono">{formatINR(tip)}</dd>
      </div>
      <div className="flex items-baseline justify-between gap-3 border-t border-line-strong pt-1.5 text-base font-extrabold text-ink-900">
        <dt>Total</dt>
        <dd className="mono">{formatINR(amount + tip)}</dd>
      </div>
    </dl>
  )
}

function CardConfirm({ table }) {
  return (
    <>
      <div className="relative mx-auto aspect-[1.6/1] w-full max-w-[300px] overflow-hidden rounded-2xl bg-ink-900 p-4 text-white shadow-lift">
        <span className="pointer-events-none absolute -top-10 -right-10 size-36 rounded-full bg-tomato-600/50" aria-hidden="true" />
        <span className="pointer-events-none absolute -bottom-14 -left-8 size-36 rounded-full bg-plum-600/40" aria-hidden="true" />
        <div className="relative flex h-full flex-col">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold">Demo card</span>
            <span className="rounded-md bg-white/15 px-1.5 py-0.5 text-[10px] font-bold tracking-wider">NOT A REAL CARD</span>
          </div>
          <span className="mt-3 block h-7 w-10 rounded-md bg-saffron-300" aria-hidden="true" />
          <p className="mono mt-auto text-lg tracking-[0.18em]">
            <span aria-hidden="true">•••• •••• •••• </span>
            <span className="sr-only">Card ending </span>4242
          </p>
          <div className="mt-1 flex justify-between text-[11px] font-semibold">
            <span>Guest · Table {table.slice(1)}</span>
            <span className="mono">12/30</span>
          </div>
        </div>
      </div>
      <p className="mt-3 text-[13px] leading-snug text-ink-700">
        We’ll charge the demo card ending 4242. No card number is asked for or stored.
      </p>
    </>
  )
}

function WalletConfirm({ method, due }) {
  const name = METHOD_LABEL[method]
  return (
    <div className="rounded-2xl bg-white p-4 shadow-soft ring-1 ring-line-strong">
      <div className="flex items-center gap-2.5">
        <MethodMark id={method} />
        <p className="font-bold text-ink-900">{name}</p>
      </div>
      <dl className="mt-3 divide-y divide-line text-sm">
        <div className="flex items-baseline justify-between gap-3 py-2">
          <dt className="text-ink-500">Pay to</dt>
          <dd className="text-right font-semibold text-ink-900">Spice Route Kitchen</dd>
        </div>
        {method === 'google' ? (
          <div className="flex items-baseline justify-between gap-3 py-2">
            <dt className="text-ink-500">UPI ID (demo)</dt>
            <dd className="mono text-right font-semibold break-all text-ink-900">spiceroute@demo-upi</dd>
          </div>
        ) : (
          <div className="flex items-baseline justify-between gap-3 py-2">
            <dt className="text-ink-500">Card</dt>
            <dd className="text-right font-semibold text-ink-900">Demo card ending 4242</dd>
          </div>
        )}
        <div className="flex items-baseline justify-between gap-3 py-2">
          <dt className="text-ink-500">Amount</dt>
          <dd className="mono text-right text-base font-extrabold text-ink-900">{formatINR(due)}</dd>
        </div>
      </dl>
      <p className="mt-2 flex items-start gap-2 text-xs leading-snug text-ink-500">
        <Smartphone className="mt-px size-3.5 shrink-0" aria-hidden="true" />
        {method === 'google'
          ? 'On a real phone, Google Pay opens and asks for your UPI PIN. Here, just confirm.'
          : 'On a real phone, you’d confirm with Face ID or your fingerprint. Here, just confirm.'}
      </p>
    </div>
  )
}

function BankConfirm({ due, reference }) {
  return (
    <>
      <p className="text-[13px] leading-snug text-ink-700">
        Send <span className="mono font-bold text-ink-900">{formatINR(due)}</span> to this account and add the reference, so staff
        can match it to your table.
      </p>
      <dl className="well mt-3 divide-y divide-line px-3.5 text-sm">
        {BANK_DETAILS.map((d) => (
          <div key={d.label} className="flex items-center justify-between gap-3 py-2">
            <dt className="text-ink-500">{d.label}</dt>
            <dd className="flex min-w-0 items-center gap-2">
              <span className="mono text-right font-semibold break-all text-ink-900">{d.value}</span>
              {d.copy && <CopyButton value={d.copy} label={d.label} />}
            </dd>
          </div>
        ))}
        <div className="flex items-center justify-between gap-3 py-2">
          <dt className="text-ink-500">Amount</dt>
          <dd className="mono font-bold text-ink-900">{formatINR(due)}</dd>
        </div>
        <div className="flex items-center justify-between gap-3 py-2">
          <dt className="text-ink-500">Reference</dt>
          <dd className="flex min-w-0 items-center gap-2">
            <span className="mono font-bold break-all text-tomato-700">{reference}</span>
            <CopyButton value={reference} label="Reference" />
          </dd>
        </div>
      </dl>
      <p className="mt-2 text-center text-[11px] leading-snug font-semibold text-ink-500">Demo details only. Don’t send real money.</p>
    </>
  )
}

function CashConfirm({ due }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-basil-50 p-3.5 ring-1 ring-basil-100">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-basil-600 text-sm font-extrabold text-white" aria-hidden="true">
        {COLLECTOR[0]}
      </span>
      <p className="text-[13px] leading-snug text-ink-700">
        <span className="font-bold text-ink-900">
          {COLLECTOR} will come to collect <span className="mono">{formatINR(due)}</span>.
        </span>{' '}
        He’ll bring change if you need it. The payment shows as waiting until staff confirm they have the cash.
      </p>
    </div>
  )
}

function CopyButton({ value, label }) {
  const [copied, setCopied] = useState(false)
  async function onCopy() {
    const ok = await copyText(value)
    setCopied(ok)
    toast(ok ? `${label} copied` : `Couldn’t copy. ${label}: ${value}`, { tone: ok ? 'success' : 'warning' })
  }
  return (
    <button
      type="button"
      onClick={onCopy}
      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-ink-900 ring-1 ring-line-strong transition hover:bg-paper-2"
    >
      {copied ? <Check className="size-3" aria-hidden="true" /> : <Copy className="size-3" aria-hidden="true" />}
      {copied ? 'Copied' : 'Copy'}
      <span className="sr-only"> {label}</span>
    </button>
  )
}
