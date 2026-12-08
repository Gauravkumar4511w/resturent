import { useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  Banknote,
  BellRing,
  Check,
  Copy,
  CreditCard,
  HandCoins,
  Landmark,
  LoaderCircle,
  Lock,
  Mail,
  MailCheck,
  Minus,
  Percent,
  Plus,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Split,
  Star,
  Wallet,
} from 'lucide-react'
import { Feature, Reveal, SectionHeader, TryHint } from '../ui.jsx'
import { DEMO_TABLE, EVENTS, emit, useLive } from '../../lib/liveBus.js'
import { RESTAURANT, formatINR } from '../../data/menu.js'
import { allocate, makeSeedOrder, sameId, shortId, toLines } from './guest-wait/demoOrder.js'
import { copyText } from './guest-wait/clipboard.js'
import DemoQR from './guest-wait/DemoQR.jsx'
import StarRating from './guest-wait/StarRating.jsx'

const GST_RATE = 0.05
const TIP_PRESETS = [0, 5, 10, 15]
const MAX_CUSTOM_TIP = 50
const MIN_GUESTS = 2
const MAX_GUESTS = 6
const GUEST_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']
const GUEST_TONES = [
  'bg-ember-500 text-char-950',
  'bg-herb-500 text-char-950',
  'bg-saffron-400 text-char-950',
  'bg-chili-400 text-char-950',
  'bg-char-900 text-cream-50',
  'bg-cream-400 text-char-950',
]
const SHARED_TONE = 'bg-char-700 text-cream-50'

const SPLIT_MODES = [
  { id: 'full', label: 'Full bill' },
  { id: 'even', label: 'Split evenly' },
  { id: 'items', label: 'By item' },
]

const METHODS = [
  { id: 'upi', label: 'Google Pay / UPI', sub: 'Any UPI app · scan or tap', icon: QrCode, wide: true, cta: (a) => `Pay ${a} with UPI` },
  { id: 'card', label: 'Card', icon: CreditCard, cta: (a) => `Pay ${a} by card` },
  { id: 'apple', label: 'Apple Pay', icon: Smartphone, cta: (a) => `Pay ${a} with Apple Pay` },
  { id: 'bank', label: 'Bank Transfer', icon: Landmark, cta: (a) => `Confirm ${a} transfer` },
  { id: 'cash', label: 'Cash', icon: Banknote, cta: (a) => `Pay ${a} in cash` },
]
const METHOD_BY_ID = Object.fromEntries(METHODS.map((m) => [m.id, m]))

const DEFAULT_EMAIL = 'guest@example.com'
const DEFAULT_GUESTS = 3
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PROCESSING_MS = 1200

/** A fresh T5 tab: the seeded #1040 dinner, nothing paid yet. */
const seedTab = () => ({ orders: [makeSeedOrder()], payments: [] })

/** Every order on the tab, flattened into bill lines with tab-unique keys. */
function tabLines(orders) {
  return orders.flatMap((o) => toLines(o).map((l) => ({ ...l, key: `${o.id}|${l.key}`, orderId: o.id })))
}

/** Starting by-item assignment: shared plates (qty > 1) split, the rest round-robin. */
function defaultAssign(lines, guests) {
  const out = {}
  let g = 0
  for (const l of lines) {
    if (l.qty > 1) out[l.key] = 'all'
    else {
      out[l.key] = g % guests
      g += 1
    }
  }
  return out
}

const referenceFor = (billId) => `ET-${DEMO_TABLE}-${String(billId ?? '').replace(/\D/g, '').slice(-4) || '0000'}`

export default function Checkout() {
  const uid = useId()
  const [tab, setTab] = useState(seedTab)
  const lines = useMemo(() => tabLines(tab.orders), [tab.orders])
  const [mode, setMode] = useState('full')
  const [guests, setGuests] = useState(DEFAULT_GUESTS)
  const [assign, setAssign] = useState(() => defaultAssign(tabLines(tab.orders), DEFAULT_GUESTS))
  const [payer, setPayer] = useState(0)
  const [tip, setTip] = useState(10) // number preset or 'custom'
  const [customTip, setCustomTip] = useState('')
  const [method, setMethod] = useState('upi')
  const [email, setEmail] = useState(DEFAULT_EMAIL)
  const [phase, setPhase] = useState('bill') // 'bill' | 'processing' | 'paid'
  const [receipt, setReceipt] = useState(null)
  const [rating, setRating] = useState(0)
  const [billRequested, setBillRequested] = useState(false)
  const customTipRef = useRef(null)
  const focusCustom = useRef(false)
  const paidHeadingRef = useRef(null)
  const totalsRef = useRef({ total: 0, paid: 0 })

  // ── Bill maths (integer rupees, so every split adds back up exactly) ──────
  const subtotal = lines.reduce((s, l) => s + l.amount, 0)
  const customPct = Math.min(MAX_CUSTOM_TIP, Math.max(0, Number.parseFloat(customTip) || 0))
  const tipPct = tip === 'custom' ? customPct : tip
  const tax = Math.round(subtotal * GST_RATE)
  const tipAmt = Math.round((subtotal * tipPct) / 100)
  const total = subtotal + tax + tipAmt
  const paidSum = tab.payments.reduce((s, p) => s + p.amount, 0)
  const remaining = Math.max(0, total - paidSum)
  const locked = tab.payments.length > 0 // split + tip freeze once someone has paid
  const settled = locked && remaining <= 0
  const split = mode !== 'full'

  useEffect(() => {
    totalsRef.current = { total, paid: paidSum }
  })

  const assignOf = (key) => {
    const a = assign[key]
    return a == null || a === 'all' ? 'all' : a % guests
  }

  // Each guest's share. Paid guests keep what they paid; everyone else splits what's left.
  const paidBy = {}
  for (const p of tab.payments) if (p.guest != null) paidBy[p.guest] = (paidBy[p.guest] ?? 0) + p.amount
  let weights = Array(guests).fill(1)
  if (mode === 'items') {
    weights = Array(guests).fill(0)
    for (const l of lines) {
      const a = assignOf(l.key)
      if (a === 'all') for (let g = 0; g < guests; g++) weights[g] += l.amount / guests
      else weights[a] += l.amount
    }
  }
  const unpaid = [...Array(guests).keys()].filter((g) => paidBy[g] == null)
  const unpaidWeights = unpaid.map((g) => weights[g])
  const unpaidAlloc = allocate(
    remaining,
    unpaidWeights.some((w) => w > 0) ? unpaidWeights : unpaidWeights.map(() => 1),
  )
  const shares = Array.from({ length: guests }, (_, g) =>
    paidBy[g] != null ? paidBy[g] : unpaidAlloc[unpaid.indexOf(g)] ?? 0,
  )

  const activePayer = split ? (unpaid.includes(payer) ? payer : (unpaid[0] ?? 0)) : null
  const payAmount = split ? (activePayer != null && paidBy[activePayer] == null ? shares[activePayer] : 0) : remaining
  const payerLabel = split ? `Guest ${GUEST_LETTERS[activePayer]}` : `Table ${DEMO_TABLE}`

  const emailTrim = email.trim()
  const emailError = emailTrim !== '' && !EMAIL_RE.test(emailTrim)
  const m = METHOD_BY_ID[method]

  // ── Live sync: the T5 tab = seed #1040 + every later T5 order until fully paid ──
  useLive(EVENTS.ORDER_PLACED, (d) => {
    if (d?.table !== DEMO_TABLE) return
    const newLines = tabLines([d])
    if (newLines.length === 0 || tab.orders.some((o) => sameId(o.id, d.id))) return
    if (settled) {
      // Table was fully paid → this order opens a fresh tab.
      setTab({ orders: [d], payments: [] })
      setAssign(defaultAssign(newLines, guests))
      setPhase('bill')
      setReceipt(null)
      setRating(0)
    } else {
      setTab((t) => (t.orders.some((o) => sameId(o.id, d.id)) ? t : { ...t, orders: [...t.orders, d] }))
      setAssign((a) => ({ ...defaultAssign(newLines, guests), ...a }))
    }
  })
  useLive(EVENTS.HELP_REQUEST, (d) => {
    if (d?.table === DEMO_TABLE && d.type === 'Bill') setBillRequested(true)
  })
  useLive(EVENTS.HELP_RESOLVED, (d) => {
    if (d?.table === DEMO_TABLE && (!d.type || d.type === 'Bill')) setBillRequested(false)
  })

  // Payment "clears" after a short gateway round-trip, then PAYMENT_DONE goes out.
  useEffect(() => {
    if (phase !== 'processing' || !receipt) return
    const id = setTimeout(() => {
      const { total: latestTotal, paid } = totalsRef.current
      const left = Math.max(0, latestTotal - paid - receipt.payAmount)
      const payload = { table: DEMO_TABLE, amount: receipt.payAmount, method: receipt.method, remaining: left }
      if (receipt.email) payload.email = receipt.email
      setTab((t) => ({
        ...t,
        payments: [...t.payments, { amount: receipt.payAmount, guest: receipt.payerIndex, method: receipt.method }],
      }))
      setReceipt((r) => ({ ...r, remainingAfter: left }))
      setPhase('paid')
      emit(EVENTS.PAYMENT_DONE, payload)
    }, PROCESSING_MS)
    return () => clearTimeout(id)
    // `receipt` is snapshotted at click time; re-running on its remainingAfter update is harmless (phase is 'paid').
  }, [phase, receipt])

  useEffect(() => {
    if (phase === 'paid') paidHeadingRef.current?.focus()
  }, [phase])

  useEffect(() => {
    if (tip === 'custom' && focusCustom.current) {
      focusCustom.current = false
      customTipRef.current?.focus()
    }
  }, [tip])

  // ── Actions ──────────────────────────────────────────────────────────────
  function changeGuests(delta) {
    setGuests((g) => Math.min(MAX_GUESTS, Math.max(MIN_GUESTS, g + delta)))
  }

  function pay() {
    if (phase !== 'bill' || payAmount <= 0 || emailError) return
    const t = Date.now()
    const others = split
      ? shares
          .map((amt, g) => ({ g, amt }))
          .filter((s) => s.g !== activePayer && paidBy[s.g] == null && s.amt > 0)
      : []
    setReceipt({
      orderIds: tab.orders.map((o) => o.id),
      billId: tab.orders[0]?.id,
      lines: lines.map((l) => ({ ...l, who: mode === 'items' ? assignOf(l.key) : null })),
      subtotal,
      tax,
      tipPct,
      tipAmt,
      total,
      payerIndex: activePayer,
      payerLabel,
      payAmount,
      others,
      remainingAfter: Math.max(0, remaining - payAmount),
      method: m.label,
      methodId: m.id,
      email: emailTrim || null,
      txn: `${m.id === 'upi' ? 'UPI' : m.id === 'cash' ? 'CASH' : 'PAY'}-${t.toString(36).toUpperCase().slice(-8)}`,
      paidAt: t,
    })
    setPhase('processing')
  }

  function payNextShare() {
    const next = unpaid.find((g) => g !== receipt?.payerIndex)
    if (next != null) setPayer(next)
    setPhase('bill')
  }

  function rate(stars) {
    if (rating) return
    setRating(stars)
    emit(EVENTS.RATING_SUBMITTED, { table: DEMO_TABLE, stars })
  }

  function resetDemo() {
    setTab((t) => ({ ...t, payments: [] }))
    setMode('full')
    setGuests(DEFAULT_GUESTS)
    setAssign(defaultAssign(lines, DEFAULT_GUESTS))
    setPayer(0)
    setTip(10)
    setCustomTip('')
    setMethod('upi')
    setEmail(DEFAULT_EMAIL)
    setPhase('bill')
    setReceipt(null)
    setRating(0)
  }

  const processing = phase === 'processing'
  const paid = phase === 'paid' && receipt
  const multiOrder = tab.orders.length > 1
  const tabIds = tab.orders.map((o) => shortId(o.id)).join(' + ')
  const viaGateway = method !== 'cash'

  return (
    <section id="checkout" className="section bg-char-900">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -bottom-40 left-[-12%] size-[36rem] rounded-full bg-ember-500/10 blur-3xl" />
        <div className="absolute top-24 right-[-8%] size-[22rem] rounded-full bg-ember-700/10 blur-3xl" />
      </div>

      <div className="container-x relative">
        <SectionHeader
          eyebrow="Pay & rate"
          icon={Wallet}
          title={
            <>
              Split it, tip it, pay it — <span className="text-ember-400">right from the table.</span>
            </>
          }
          lead="The itemized bill lives on every guest's phone. Split it however the table likes, add a tip, pay five different ways, and the receipt is in their inbox before they reach the door."
        />

        <div className="mt-14 grid gap-12 lg:mt-16 lg:grid-cols-12 lg:gap-10">
          {/* Copy column */}
          <div className="order-2 lg:order-1 lg:col-span-4">
            <ul className="space-y-7">
              <Feature icon={Split} title="Split it any way">
                Full bill, even split or item by item. Every guest sees exactly what they owe and pays their share from
                their own phone.
              </Feature>
              <Feature icon={Percent} title="Tip presets">
                0, 5, 10 or 15% — or a custom amount — worked out on the pre-tax subtotal.
              </Feature>
              <Feature icon={Wallet} title="Five ways to pay">
                Card, Apple Pay, Google Pay / UPI and bank transfer run through one payment-gateway integration — UPI
                intent on mobile, a dynamic QR for everyone else. Cash is confirmed by staff at the table.
              </Feature>
              <Feature icon={MailCheck} title="Receipts that send themselves">
                The moment a payment clears, transactional email delivers an itemized, GST-ready receipt to the guest's
                inbox.
              </Feature>
              <Feature icon={Star} title="One-tap rating">
                A single tap on a star goes straight to the manager. No survey links, no forms.
              </Feature>
            </ul>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <button type="button" onClick={resetDemo} className="btn-ghost px-5 py-2.5">
                <RotateCcw className="size-4" aria-hidden="true" />
                Reset demo
              </button>
              <p className="font-mono text-[10px] tracking-wider text-cream-200/45 uppercase">
                Demo only · no money moves, no email is sent
              </p>
            </div>
          </div>

          {/* Interactive checkout */}
          <div className="order-1 lg:order-2 lg:col-span-8">
            {billRequested && !settled && (
              <div
                role="status"
                className="mb-5 flex animate-slide-in items-start gap-3 rounded-2xl bg-ember-500/10 px-4 py-3 text-sm text-cream-100 ring-1 ring-ember-500/30"
              >
                <BellRing className="mt-0.5 size-4 shrink-0 text-ember-400" aria-hidden="true" />
                <p>
                  Table {DEMO_TABLE} asked for the bill — a server is on the way. Or settle it right here in seconds.
                </p>
              </div>
            )}

            <Reveal className="grid items-start gap-5 md:grid-cols-2">
              {paid ? (
                <ReceiptCard receipt={receipt} />
              ) : (
                <article className="card-cream @container p-5 sm:p-6" aria-label="Itemized bill">
                  <header className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="eyebrow text-ember-700">Itemized bill</p>
                      <h3 className="h-card mt-1.5">Table {DEMO_TABLE}</h3>
                      <p className="mt-0.5 text-xs text-char-600">
                        {RESTAURANT.name} · {multiOrder ? 'Tab' : 'Bill'} <span className="mono">{tabIds}</span>
                      </p>
                    </div>
                    <span className="chip chip-cream shrink-0">
                      <span className="size-1.5 rounded-full bg-herb-500" aria-hidden="true" />
                      Live tab
                    </span>
                  </header>

                  {/* Split mode */}
                  <fieldset className="mt-5" disabled={locked}>
                    <legend className="font-mono text-[10px] font-semibold tracking-widest text-char-600 uppercase">
                      Split the bill{locked ? ' · locked after the first payment' : ''}
                    </legend>
                    <div className={`mt-2 grid grid-cols-3 gap-1 rounded-full bg-char-900/[0.06] p-1 ${locked ? 'opacity-60' : ''}`}>
                      {SPLIT_MODES.map((s) => (
                        <label key={s.id} className="relative">
                          <input
                            type="radio"
                            name={`${uid}-split`}
                            value={s.id}
                            checked={mode === s.id}
                            onChange={() => setMode(s.id)}
                            className="peer sr-only"
                          />
                          <span
                            className={`block rounded-full px-1 py-2 text-center text-[11px] font-bold whitespace-nowrap text-char-600 transition peer-checked:bg-char-900 peer-checked:text-cream-50 peer-focus-visible:ring-2 peer-focus-visible:ring-ember-500 sm:text-xs ${
                              locked ? 'cursor-not-allowed' : 'cursor-pointer hover:text-char-900'
                            }`}
                          >
                            {s.label}
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  {split && (
                    <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-2 ring-1 ring-char-900/10">
                      <span id={`${uid}-guests`} className="text-sm font-semibold">
                        Guests at the table
                      </span>
                      <div className="flex items-center gap-2" role="group" aria-labelledby={`${uid}-guests`}>
                        <button
                          type="button"
                          onClick={() => changeGuests(-1)}
                          disabled={locked || guests <= MIN_GUESTS}
                          aria-label="Remove a guest"
                          className="grid size-8 cursor-pointer place-items-center rounded-full bg-char-900/5 text-char-900 transition hover:bg-char-900/10 disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <Minus className="size-4" aria-hidden="true" />
                        </button>
                        <output aria-live="polite" className="mono w-6 text-center text-lg font-semibold">
                          {guests}
                        </output>
                        <button
                          type="button"
                          onClick={() => changeGuests(1)}
                          disabled={locked || guests >= MAX_GUESTS}
                          aria-label="Add a guest"
                          className="grid size-8 cursor-pointer place-items-center rounded-full bg-char-900/5 text-char-900 transition hover:bg-char-900/10 disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <Plus className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Lines, grouped by order when the tab has more than one */}
                  <div className="mt-4 border-y border-char-900/10">
                    {tab.orders.map((o) => {
                      const group = lines.filter((l) => sameId(l.orderId, o.id))
                      return (
                        <div key={String(o.id)}>
                          {multiOrder && (
                            <p className="pt-3 font-mono text-[10px] font-semibold tracking-widest text-char-600 uppercase">
                              Order {shortId(o.id)}
                              {o.seeded ? ' · first round' : ' · added live'}
                            </p>
                          )}
                          <ul className="divide-y divide-char-900/10">
                            {group.map((l) => (
                              <BillLine
                                key={l.key}
                                line={l}
                                byItem={mode === 'items'}
                                guests={guests}
                                who={assignOf(l.key)}
                                locked={locked}
                                name={`${uid}-assign-${l.key}`}
                                onAssign={(v) => setAssign((a) => ({ ...a, [l.key]: v }))}
                              />
                            ))}
                          </ul>
                        </div>
                      )
                    })}
                  </div>

                  {/* Totals */}
                  <dl className="mt-4 space-y-1.5 text-sm">
                    <TotalRow label="Subtotal" value={subtotal} />
                    <TotalRow label="GST (5%)" value={tax} />
                    <TotalRow label={`Tip (${tipPct}%)`} value={tipAmt} />
                    <div className="flex items-baseline justify-between gap-3 border-t border-dashed border-char-900/20 pt-3">
                      <dt className="font-bold text-char-900">Total</dt>
                      <dd className="mono text-2xl font-semibold text-char-900">{formatINR(total)}</dd>
                    </div>
                    {locked && (
                      <>
                        <TotalRow label="Already paid" value={paidSum} />
                        <div className="flex items-baseline justify-between gap-3 font-bold">
                          <dt className="text-char-900">Still to pay</dt>
                          <dd className="mono text-char-900">{formatINR(remaining)}</dd>
                        </div>
                      </>
                    )}
                  </dl>

                  {/* Shares + who is paying */}
                  {split && (
                    <div className="mt-4 rounded-2xl bg-char-900/[0.04] p-3">
                      <fieldset>
                        <legend className="px-1 font-mono text-[10px] font-semibold tracking-widest text-char-600 uppercase">
                          {mode === 'even' ? 'Even split' : 'Each guest’s share'} · who’s paying now?
                        </legend>
                        <div className="mt-2 grid grid-cols-2 gap-2 @md:grid-cols-3">
                          {shares.map((amt, g) => {
                            const isPaid = paidBy[g] != null
                            const on = activePayer === g
                            return (
                              <label key={g} className="relative">
                                <input
                                  type="radio"
                                  name={`${uid}-payer`}
                                  checked={on}
                                  disabled={isPaid}
                                  onChange={() => setPayer(g)}
                                  className="peer sr-only"
                                />
                                <span
                                  className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 ring-1 transition peer-focus-visible:ring-2 peer-focus-visible:ring-ember-500 ${
                                    isPaid
                                      ? 'cursor-not-allowed bg-white/50 ring-char-900/5'
                                      : on
                                        ? 'cursor-pointer bg-white ring-2 ring-char-900'
                                        : 'cursor-pointer bg-white ring-char-900/10 hover:ring-char-900/30'
                                  }`}
                                >
                                  <span
                                    aria-hidden="true"
                                    className={`grid size-7 shrink-0 place-items-center rounded-full text-[11px] font-bold ${
                                      isPaid ? 'bg-herb-500 text-char-950' : GUEST_TONES[g]
                                    }`}
                                  >
                                    {isPaid ? <Check className="size-3.5" /> : GUEST_LETTERS[g]}
                                  </span>
                                  <span className="min-w-0 leading-tight">
                                    <span className="block text-[11px] text-char-600">
                                      Guest {GUEST_LETTERS[g]}
                                      {isPaid ? ' · paid' : on ? ' · paying' : ''}
                                    </span>
                                    <span className={`mono block text-sm font-bold ${isPaid ? 'text-char-600' : 'text-char-900'}`}>
                                      {formatINR(amt)}
                                    </span>
                                  </span>
                                </span>
                              </label>
                            )
                          })}
                        </div>
                      </fieldset>
                    </div>
                  )}
                  <p className="sr-only" aria-live="polite">
                    Total {formatINR(total)}. {payerLabel} pays {formatINR(payAmount)}.
                  </p>
                </article>
              )}

              {/* Payment panel */}
              <article className="card-dark @container p-5 sm:p-6" aria-label="Payment">
                <p className="sr-only" aria-live="polite">
                  {processing
                    ? viaGateway
                      ? 'Confirming payment with the gateway…'
                      : 'Waiting for staff to confirm the cash…'
                    : paid
                      ? `Paid ${formatINR(receipt.payAmount)} by ${receipt.method}. ${
                          receipt.email ? `Receipt emailed to ${receipt.email}.` : 'Receipt shown on screen.'
                        }`
                      : ''}
                </p>
                {paid ? (
                  <PaidPanel
                    receipt={receipt}
                    rating={rating}
                    onRate={rate}
                    onNext={payNextShare}
                    onReset={resetDemo}
                    headingRef={paidHeadingRef}
                  />
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-3">
                      <p className="eyebrow">Checkout</p>
                      <span className="chip bg-white/5 text-cream-200/80 ring-1 ring-white/10">
                        <Lock className="size-3" aria-hidden="true" />
                        Secure
                      </span>
                    </div>

                    {/* Tip presets */}
                    <div className="mt-5">
                      <p id={`${uid}-tip`} className="text-sm font-semibold text-cream-50">
                        Add a tip
                        {locked && <span className="font-normal text-cream-200/55"> · set by the first payment</span>}
                      </p>
                      <div role="group" aria-labelledby={`${uid}-tip`} className="mt-2.5 grid grid-cols-5 gap-1.5">
                        {TIP_PRESETS.map((p) => (
                          <button
                            key={p}
                            type="button"
                            aria-pressed={tip === p}
                            disabled={locked}
                            onClick={() => setTip(p)}
                            className={tipClass(tip === p)}
                          >
                            <span className="mono">{p}%</span>
                          </button>
                        ))}
                        <button
                          type="button"
                          aria-pressed={tip === 'custom'}
                          disabled={locked}
                          onClick={() => {
                            focusCustom.current = true
                            setTip('custom')
                          }}
                          className={`${tipClass(tip === 'custom')} text-xs`}
                        >
                          Custom
                        </button>
                      </div>
                      {tip === 'custom' && (
                        <label className="mt-2.5 flex items-center gap-3 rounded-xl bg-char-900 px-3.5 py-2 ring-1 ring-white/10 focus-within:ring-ember-500">
                          <span className="text-sm text-cream-200/70">Custom tip</span>
                          <input
                            ref={customTipRef}
                            type="number"
                            inputMode="decimal"
                            min="0"
                            max={MAX_CUSTOM_TIP}
                            step="1"
                            value={customTip}
                            disabled={locked}
                            onChange={(e) => setCustomTip(e.target.value)}
                            placeholder="12"
                            className="mono ml-auto w-16 bg-transparent text-right text-cream-50 outline-none placeholder:text-cream-200/30"
                          />
                          <span className="mono text-cream-200/70">%</span>
                        </label>
                      )}
                      <p className="mt-2 text-xs text-cream-200/60">
                        {tipPct}% on the <span className="mono">{formatINR(subtotal)}</span> food subtotal ={' '}
                        <span className="mono font-semibold text-cream-50">{formatINR(tipAmt)}</span>
                      </p>
                    </div>

                    {/* Payment methods */}
                    <fieldset className="mt-6">
                      <legend className="text-sm font-semibold text-cream-50">Pay with</legend>
                      <div className="mt-2.5 grid grid-cols-2 gap-2 @lg:grid-cols-3">
                        {METHODS.map((pm) => (
                          <MethodTile
                            key={pm.id}
                            method={pm}
                            name={`${uid}-method`}
                            checked={method === pm.id}
                            onChange={() => setMethod(pm.id)}
                          />
                        ))}
                      </div>
                    </fieldset>
                    <div key={method} className="mt-3 animate-slide-in rounded-2xl bg-char-900 p-4 ring-1 ring-white/[0.06]">
                      <MethodDetail method={method} amount={payAmount} billId={tab.orders[0]?.id} />
                    </div>

                    {/* Receipt email */}
                    <div className="mt-5">
                      <label htmlFor={`${uid}-email`} className="text-sm font-semibold text-cream-50">
                        Email my receipt
                      </label>
                      <div
                        className={`mt-2 flex items-center gap-2.5 rounded-xl bg-char-900 px-3.5 py-2.5 ring-1 focus-within:ring-2 ${
                          emailError ? 'ring-chili-400' : 'ring-white/10 focus-within:ring-ember-500'
                        }`}
                      >
                        <Mail className="size-4 shrink-0 text-cream-200/50" aria-hidden="true" />
                        <input
                          id={`${uid}-email`}
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          aria-invalid={emailError}
                          aria-describedby={`${uid}-email-hint`}
                          className="min-w-0 flex-1 bg-transparent text-sm text-cream-50 outline-none placeholder:text-cream-200/30"
                        />
                      </div>
                      <p
                        id={`${uid}-email-hint`}
                        className={`mt-1.5 text-xs ${emailError ? 'text-chili-400' : 'text-cream-200/55'}`}
                      >
                        {emailError
                          ? 'That email doesn’t look right.'
                          : emailTrim
                            ? 'Sent automatically the moment payment clears.'
                            : 'Add an email to get the receipt automatically.'}
                      </p>
                    </div>

                    {/* Pay */}
                    {split && activePayer != null && (
                      <p className="mt-5 text-xs text-cream-200/65">
                        Paying as <span className="font-semibold text-cream-50">{payerLabel}</span> ·{' '}
                        <span className="mono">{unpaid.length}</span> of <span className="mono">{guests}</span> shares
                        still open
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={pay}
                      disabled={processing || payAmount <= 0 || emailError}
                      className={`btn-primary w-full py-3.5 text-[15px] ${split ? 'mt-2' : 'mt-5'}`}
                    >
                      {processing ? (
                        <>
                          <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
                          {viaGateway ? 'Confirming with the gateway…' : 'Waiting for staff to confirm…'}
                        </>
                      ) : payAmount <= 0 ? (
                        `${payerLabel} has nothing to pay`
                      ) : (
                        <>
                          {m.cta(formatINR(payAmount))}
                          <ArrowRight className="size-4" aria-hidden="true" />
                        </>
                      )}
                    </button>
                    <p className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-[11px] text-cream-200/50">
                      {viaGateway ? (
                        <ShieldCheck className="size-3.5" aria-hidden="true" />
                      ) : (
                        <HandCoins className="size-3.5" aria-hidden="true" />
                      )}
                      {viaGateway
                        ? 'Processed by your payment gateway · demo, nothing is charged'
                        : 'Confirmed by staff at the table · demo, nothing is charged'}
                    </p>
                  </>
                )}
              </article>
            </Reveal>
            <TryHint className="mt-5">Pick a split, set a tip, choose how to pay — then pay and rate</TryHint>
          </div>
        </div>
      </div>
    </section>
  )
}

function tipClass(on) {
  return `grid h-10 cursor-pointer place-items-center rounded-xl text-sm font-bold ring-1 transition disabled:cursor-not-allowed disabled:opacity-50 ${
    on ? 'bg-ember-500 text-char-950 ring-ember-500' : 'bg-char-900 text-cream-200/85 ring-white/10 hover:ring-white/30'
  }`
}

function TotalRow({ label, value }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-char-600">{label}</dt>
      <dd className="mono text-char-900">{formatINR(value)}</dd>
    </div>
  )
}

function BillLine({ line, byItem, guests, who, locked, name, onAssign }) {
  return (
    <li className="py-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-char-900">
            <span className="mono mr-1.5 text-char-600">{line.qty}×</span>
            {line.name}
          </p>
          {line.meta && <p className="mt-0.5 text-xs text-char-600">{line.meta}</p>}
        </div>
        <span className="mono shrink-0 text-sm font-semibold">{formatINR(line.amount)}</span>
      </div>
      {byItem && (
        <fieldset className="mt-2" disabled={locked}>
          <legend className="sr-only">Who pays for {line.name}?</legend>
          <div className={`flex flex-wrap gap-1.5 ${locked ? 'opacity-60' : ''}`}>
            {Array.from({ length: guests }, (_, g) => (
              <AssignOption
                key={g}
                name={name}
                checked={who === g}
                onChange={() => onAssign(g)}
                tone={GUEST_TONES[g]}
                short={GUEST_LETTERS[g]}
                long={`Guest ${GUEST_LETTERS[g]}`}
              />
            ))}
            <AssignOption
              name={name}
              checked={who === 'all'}
              onChange={() => onAssign('all')}
              tone={SHARED_TONE}
              short="Shared"
              long="Shared by everyone"
            />
          </div>
        </fieldset>
      )}
    </li>
  )
}

function AssignOption({ name, checked, onChange, tone, short, long }) {
  return (
    <label className="relative">
      <input type="radio" name={name} checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        aria-hidden="true"
        className={`grid h-7 min-w-7 cursor-pointer place-items-center rounded-full px-2 text-[11px] font-bold transition peer-focus-visible:ring-2 peer-focus-visible:ring-ember-500 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-cream-100 peer-disabled:cursor-not-allowed ${
          checked ? tone : 'bg-white text-char-600 ring-1 ring-char-900/15 hover:ring-char-900/40'
        }`}
      >
        {short}
      </span>
      <span className="sr-only">{long}</span>
    </label>
  )
}

function MethodTile({ method, name, checked, onChange }) {
  const Icon = method.icon
  return (
    <label className={`relative ${method.wide ? 'col-span-2' : ''}`}>
      <input type="radio" name={name} value={method.id} checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        className={`flex h-full cursor-pointer items-center gap-2.5 rounded-2xl px-3 py-2.5 ring-1 transition peer-focus-visible:ring-2 peer-focus-visible:ring-ember-400 ${
          checked ? 'bg-ember-500/12 text-cream-50 ring-ember-500' : 'bg-char-900 text-cream-200/80 ring-white/10 hover:ring-white/25'
        }`}
      >
        <span
          className={`grid size-8 shrink-0 place-items-center rounded-lg ${
            checked ? 'bg-ember-500 text-char-950' : 'bg-white/5 text-cream-200'
          }`}
        >
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <span className="min-w-0 leading-tight">
          <span className="block text-[13px] font-semibold">{method.label}</span>
          {method.sub && <span className="mt-0.5 block text-[11px] text-cream-200/55">{method.sub}</span>}
        </span>
        {checked && <Check className="ml-auto size-4 shrink-0 text-ember-400" aria-hidden="true" />}
      </span>
    </label>
  )
}

function MethodDetail({ method, amount, billId }) {
  if (method === 'upi') {
    return (
      <div className="flex items-center gap-4">
        <DemoQR seed={`upi-${billId}-${amount}`} className="size-24 shrink-0 rounded-lg" />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-cream-50">Pay with any UPI app</p>
          <p className="mt-1 text-xs leading-relaxed text-cream-200/65">
            Scan the dynamic QR, or tap Pay on your phone to open your UPI app with{' '}
            <span className="mono text-cream-50">{formatINR(amount)}</span> pre-filled.
          </p>
          <p className="mono mt-2 truncate text-[11px] text-ember-300">spiceroute@demoupi · demo code</p>
        </div>
      </div>
    )
  }
  if (method === 'card') {
    return (
      <div className="flex gap-3">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-herb-400" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-cream-50">Card checkout</p>
          <p className="mt-1 text-xs leading-relaxed text-cream-200/65">
            Processed by your payment gateway on its own hosted checkout page — no card numbers are typed into this
            demo.
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {['Credit', 'Debit', 'Tap at table'].map((t) => (
              <span key={t} className="chip bg-white/5 text-cream-200/80 ring-1 ring-white/10">
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    )
  }
  if (method === 'apple') {
    return (
      <div className="flex flex-wrap items-center gap-4">
        <span
          aria-hidden="true"
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-cream-50 px-4 text-sm font-bold text-char-900 ring-1 ring-ember-500/40"
        >
          <Smartphone className="size-4 text-ember-600" />
          Continue with Apple Pay
        </span>
        <p className="min-w-0 flex-1 basis-40 text-xs leading-relaxed text-cream-200/65">
          Opens the wallet sheet on supported devices. Processed by your payment gateway.
        </p>
      </div>
    )
  }
  if (method === 'bank') {
    return <BankDetail amount={amount} reference={referenceFor(billId)} />
  }
  return (
    <div className="flex gap-3">
      <HandCoins className="mt-0.5 size-5 shrink-0 text-saffron-400" aria-hidden="true" />
      <div className="min-w-0">
        <p className="text-sm font-semibold text-cream-50">Staff confirm the cash</p>
        <p className="mt-1 text-xs leading-relaxed text-cream-200/65">
          Your server brings the bill folder and change to Table {DEMO_TABLE}, collects{' '}
          <span className="mono text-cream-50">{formatINR(amount)}</span> and confirms the cash payment on their console.
        </p>
      </div>
    </div>
  )
}

function BankDetail({ amount, reference }) {
  const [copied, setCopied] = useState(null)
  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(null), 2000)
    return () => clearTimeout(t)
  }, [copied])
  return (
    <div>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-1.5 text-sm">
        <dt className="text-cream-200/60">Payee</dt>
        <dd className="truncate text-cream-50">{RESTAURANT.name}</dd>
        <dt className="text-cream-200/60">Reference</dt>
        <dd className="flex min-w-0 items-center gap-2">
          <span className="mono truncate text-ember-300">{reference}</span>
          <button
            type="button"
            onClick={async () => setCopied({ ok: await copyText(reference), n: Date.now() })}
            aria-label="Copy reference code"
            className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-cream-200/70 transition hover:bg-white/10 hover:text-cream-50"
          >
            {copied?.ok ? (
              <Check className="size-3.5 text-herb-400" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
          </button>
        </dd>
        <dt className="text-cream-200/60">Amount</dt>
        <dd className="mono text-cream-50">{formatINR(amount)}</dd>
      </dl>
      <p className="mt-2.5 text-xs leading-relaxed text-cream-200/60">
        Bank details arrive in a payment link from your payment gateway; the reference matches the transfer to this
        table automatically.
      </p>
      <p className="sr-only" aria-live="polite">
        {copied ? (copied.ok ? 'Reference code copied.' : 'Couldn’t copy the reference code.') : ''}
      </p>
    </div>
  )
}

function PaidPanel({ receipt, rating, onRate, onNext, onReset, headingRef }) {
  const settled = receipt.remainingAfter <= 0
  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-4">
        <span className="grid size-12 shrink-0 animate-slide-in place-items-center rounded-full bg-herb-500 text-char-950">
          <Check className="size-6" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p ref={headingRef} tabIndex={-1} className="font-display text-2xl font-semibold text-cream-50 outline-none">
            Paid <span className="mono">{formatINR(receipt.payAmount)}</span>
          </p>
          <p className="truncate text-sm text-cream-200/65">
            {receipt.method} · <span className="mono">{receipt.txn}</span>
          </p>
        </div>
      </div>

      <p className="mt-5 flex items-start gap-2.5 rounded-xl bg-herb-500/10 px-3.5 py-3 text-sm text-cream-100 ring-1 ring-herb-500/25">
        <MailCheck className="mt-0.5 size-4 shrink-0 text-herb-400" aria-hidden="true" />
        <span className="min-w-0 break-words">
          {receipt.email ? (
            <>
              Receipt emailed to <strong className="font-semibold text-cream-50">{receipt.email}</strong>
            </>
          ) : (
            'Receipt ready on screen — add an email next time to get it in your inbox.'
          )}
        </span>
      </p>
      {receipt.methodId === 'cash' && (
        <p className="mt-3 text-xs text-cream-200/65">Cash confirmed by your server at the table.</p>
      )}

      {settled ? (
        <p className="mt-3 text-xs leading-relaxed text-cream-200/65">
          <span className="font-semibold text-herb-400">Table {DEMO_TABLE} is fully settled.</span> The staff map frees
          the table, and the next order starts a fresh tab.
        </p>
      ) : (
        <div className="mt-3 rounded-xl bg-white/[0.04] p-3.5 ring-1 ring-white/[0.06]">
          <p className="text-xs leading-relaxed text-cream-200/70">
            <span className="mono font-semibold text-cream-50">{formatINR(receipt.remainingAfter)}</span> still open on
            the table
            {receipt.others.length > 0 && (
              <>
                {' '}
                —{' '}
                {receipt.others.map((o, i) => (
                  <span key={o.g}>
                    {i > 0 && ' · '}
                    Guest {GUEST_LETTERS[o.g]} <span className="mono text-cream-50">{formatINR(o.amt)}</span>
                  </span>
                ))}
              </>
            )}
            . Each guest can pay from their own phone on the same table link.
          </p>
          <button type="button" onClick={onNext} className="btn-primary mt-3 px-4 py-2 text-xs">
            Pay the next share here
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="my-6 h-px bg-white/[0.06]" />
      <StarRating value={rating} onRate={onRate} />
      <button type="button" onClick={onReset} className="btn-ghost mt-6 self-center px-5 py-2.5">
        <RotateCcw className="size-4" aria-hidden="true" />
        Start over
      </button>
    </div>
  )
}

function ReceiptCard({ receipt }) {
  const when = new Date(receipt.paidAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
  const ids = receipt.orderIds.map((id) => shortId(id)).join(' + ')
  return (
    <article className="card-cream animate-slide-in overflow-hidden" aria-label="Emailed receipt preview">
      <div className="border-b border-char-900/10 bg-cream-200/70 px-5 py-4 text-xs sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 font-semibold text-char-900">
            <Mail className="size-4 text-ember-600" aria-hidden="true" />
            {receipt.email ? 'Inbox' : 'On-screen receipt'}
          </p>
          <span className="mono text-char-600">{when}</span>
        </div>
        <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1">
          <dt className="text-char-600">From</dt>
          <dd className="truncate font-semibold text-char-900">{RESTAURANT.name} &lt;receipts@embertable.app&gt;</dd>
          <dt className="text-char-600">To</dt>
          <dd className="truncate text-char-900">{receipt.email ?? '—'}</dd>
          <dt className="text-char-600">Subject</dt>
          <dd className="truncate text-char-900">
            Your receipt · Table {DEMO_TABLE} · {formatINR(receipt.payAmount)}
          </dd>
        </dl>
      </div>

      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-display text-xl font-semibold text-char-900">{RESTAURANT.name}</p>
            <p className="text-xs text-char-600">
              Table {DEMO_TABLE} · {receipt.orderIds.length > 1 ? 'Tab' : 'Bill'} <span className="mono">{ids}</span>
            </p>
          </div>
          <span className="chip shrink-0 bg-char-900 text-herb-400">
            <Check className="size-3" aria-hidden="true" /> Paid
          </span>
        </div>

        <ul className="mt-4 space-y-2 border-t border-char-900/10 pt-4 text-sm">
          {receipt.lines.map((l) => (
            <li key={l.key} className="flex items-baseline justify-between gap-3">
              <span className="min-w-0">
                <span className="mono mr-1.5 text-char-600">{l.qty}×</span>
                {l.name}
                {l.who != null && (
                  <span
                    className={`ml-2 inline-grid h-5 min-w-5 place-items-center rounded-full px-1.5 align-middle text-[10px] font-bold ${
                      l.who === 'all' ? SHARED_TONE : GUEST_TONES[l.who]
                    }`}
                  >
                    {l.who === 'all' ? 'Shared' : GUEST_LETTERS[l.who]}
                  </span>
                )}
              </span>
              <span className="mono shrink-0 text-char-900">{formatINR(l.amount)}</span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-1 border-t border-dashed border-char-900/20 pt-3 text-sm">
          <TotalRow label="Subtotal" value={receipt.subtotal} />
          <TotalRow label="GST (5%)" value={receipt.tax} />
          <TotalRow label={`Tip (${receipt.tipPct}%)`} value={receipt.tipAmt} />
          <div className="flex items-baseline justify-between gap-3 pt-1 font-bold">
            <dt className="text-char-900">Bill total</dt>
            <dd className="mono text-char-900">{formatINR(receipt.total)}</dd>
          </div>
        </dl>

        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-char-900 px-4 py-3 text-cream-50">
          <span className="min-w-0 text-sm">
            <span className="block font-semibold">{receipt.payerLabel} paid</span>
            <span className="block truncate text-xs text-cream-200/65">{receipt.method}</span>
          </span>
          <span className="mono shrink-0 text-lg font-semibold">{formatINR(receipt.payAmount)}</span>
        </div>
        {receipt.remainingAfter > 0 && (
          <p className="mt-3 text-center text-xs text-char-600">
            Still open on the table: <span className="mono font-semibold text-char-900">{formatINR(receipt.remainingAfter)}</span>
          </p>
        )}
        <p className="mt-4 text-center text-xs text-char-600">Thanks for dining with us — see you again soon.</p>
      </div>
    </article>
  )
}
