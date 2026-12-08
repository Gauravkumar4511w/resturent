import { Lock } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { PAYMENT_METHODS, TIP_PRESETS, formatINR } from '../../../data/menu.js'
import { GUESTS, ORDER_ID, ORDER_ITEMS, TABLE, TAX_RATE } from '../../../data/table.js'
import { copyText } from '../../../lib/clipboard.js'
import { prefersReducedMotion } from '../../../lib/motion.js'
import { TINTS } from '../../../lib/tints.js'
import { GuestAppBar, PhoneFrame } from '../../ui.jsx'
import {
  METHOD_INFO,
  METHOD_LABEL,
  PEOPLE_OPTIONS,
  PROCESSING_MS,
  REFERENCE,
  SIM_METHOD,
  SPLIT_MODES,
  computeBill,
} from './bill.js'
import ChoiceGroup from './ChoiceGroup.jsx'
import MethodMark from './MethodMark.jsx'
import { DoneSheet, ProcessingSheet, TransferSheet } from './PaySheets.jsx'
import ShareList from './ShareList.jsx'
import { MINI_LABEL } from './styles.js'

const GUEST_BY_ID = Object.fromEntries(GUESTS.map((g) => [g.id, g]))
const TIP_OPTIONS = TIP_PRESETS.map((p) => ({ value: p, label: `${p}%` }))
const METHOD_OPTIONS = PAYMENT_METHODS.map((m) => ({ value: m.id, label: m.label }))
const LEGEND = `${MINI_LABEL} mb-2`

/**
 * Checkout for Table 5 on the guest's phone: itemized bill → split → tip → method → pay.
 * phase: 'bill' | 'transfer' (bank details) | 'processing' | 'done'
 */
export default function BillPhone() {
  const uid = useId()
  const [mode, setMode] = useState('equal')
  const [people, setPeople] = useState(4)
  const [tipPct, setTipPct] = useState(10)
  const [method, setMethod] = useState('card')
  const [phase, setPhase] = useState('bill')
  const [paid, setPaid] = useState({}) // guestId -> payment method id
  const [copied, setCopied] = useState(false)
  const [announce, setAnnounce] = useState('')
  const [itemsOpen, setItemsOpen] = useState(false)
  const timer = useRef(null)
  const payBtn = useRef(null)
  const sheetTitle = useRef(null)
  const lastPhase = useRef(phase)

  useEffect(() => () => clearTimeout(timer.current), [])

  // Move focus with the flow: into each sheet as it opens, back to Pay when it closes.
  useEffect(() => {
    if (lastPhase.current === phase) return
    lastPhase.current = phase
    const el = phase === 'bill' ? payBtn.current : sheetTitle.current
    el?.focus({ preventScroll: true })
  }, [phase])

  const bill = computeBill({ mode, people, tipPct })
  const yours = bill.shares[0]
  const settled = bill.shares.every((s) => paid[s.guest.id])
  const sheetTitleId = `${uid}-sheet`

  function finish(m, amount) {
    const info = METHOD_INFO[m]
    setPaid({ you: m })
    setPhase('done')
    const allDone = bill.shares.length === 1
    setAnnounce(`${info.title}. ${formatINR(amount)} paid. ${info.follow}${allDone ? ' Table 5 is settled.' : ''}`)
  }

  function startPayment() {
    if (method === 'bank' && phase === 'bill') {
      setCopied(false)
      setPhase('transfer')
      setAnnounce(`Bank transfer details for ${formatINR(yours.amount)}. Reference ${REFERENCE}.`)
      return
    }
    const m = method
    const amount = yours.amount
    if (prefersReducedMotion()) {
      finish(m, amount)
      return
    }
    setPhase('processing')
    setAnnounce(METHOD_INFO[m].working)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => finish(m, amount), PROCESSING_MS)
  }

  function simulate(id) {
    const m = SIM_METHOD[id]
    const share = bill.shares.find((s) => s.guest.id === id)
    const next = { ...paid, [id]: m }
    setPaid(next)
    const nowSettled = bill.shares.every((s) => next[s.guest.id])
    setAnnounce(
      `${share.guest.name} paid ${formatINR(share.amount)} with ${METHOD_LABEL[m]}.${nowSettled ? ' Table 5 is settled.' : ''}`,
    )
  }

  function reset() {
    clearTimeout(timer.current)
    setPaid({})
    setCopied(false)
    setPhase('bill')
    setAnnounce('Started over. Nothing is paid yet.')
  }

  async function copyReference() {
    const ok = await copyText(REFERENCE)
    setCopied(ok)
    setAnnounce(ok ? 'Reference copied.' : `Couldn’t copy. The reference is ${REFERENCE}.`)
  }

  // Collapsed by default so split, tip and payment options sit near the top of the screen.
  const showAllItems = itemsOpen || mode === 'items'
  const visibleItems = showAllItems ? ORDER_ITEMS : ORDER_ITEMS.slice(0, 3)

  return (
    <PhoneFrame label="Guest phone: split and pay the bill" path="/bill" screenClassName="h-[640px]">
      <div className="flex h-full flex-col">
        <GuestAppBar title="Your bill" subtitle={`${TABLE.label} · Order ${ORDER_ID}`} />
        <p className="sr-only" aria-live="polite">
          {announce}
        </p>
        <div className="relative min-h-0 flex-1">
          <div className="flex h-full flex-col" inert={phase !== 'bill'}>
            <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-4 pt-3 pb-5">
              {/* Itemized bill */}
              <div>
                <div className="flex items-baseline justify-between">
                  <h3 id={`${uid}-items`} className={MINI_LABEL}>
                    Order {ORDER_ID}
                  </h3>
                  <span className="text-[11px] font-semibold text-ink-500">{ORDER_ITEMS.length} items</span>
                </div>
                <ul id={`${uid}-itemlist`} className="mt-1 divide-y divide-line">
                  {visibleItems.map((item) => (
                    <li key={item.id} className="flex items-center gap-2 py-1.5 text-[12.5px]">
                      <span aria-hidden="true">{item.emoji}</span>
                      <span className="min-w-0 flex-1 truncate font-semibold text-ink-800">
                        {item.name}
                        {item.portion === 'Half' && <span className="font-medium text-ink-500"> · Half</span>}
                      </span>
                      {mode === 'items' && <WhoTag guestId={item.guest} />}
                      <span className="mono shrink-0 text-ink-500">×{item.qty}</span>
                      <span className="mono w-14 shrink-0 text-right font-semibold text-ink-900">{formatINR(item.total)}</span>
                    </li>
                  ))}
                </ul>
                {mode !== 'items' && (
                  <button
                    type="button"
                    aria-expanded={showAllItems}
                    aria-controls={`${uid}-itemlist`}
                    onClick={() => setItemsOpen((o) => !o)}
                    className="mt-0.5 mb-1 text-[11.5px] font-bold text-ocean-700 underline-offset-2 hover:underline"
                  >
                    {showAllItems ? 'Show fewer items' : `Show all ${ORDER_ITEMS.length} items`}
                  </button>
                )}
                <dl className="mt-1 space-y-1 border-t border-line-strong pt-2 text-[12px]">
                  <TotalRow label="Subtotal" value={bill.subtotal} />
                  <TotalRow label={`GST ${Math.round(TAX_RATE * 100)}%`} value={bill.tax} />
                  <TotalRow label={`Tip ${tipPct}%`} value={bill.tip} />
                  <div className="flex items-baseline justify-between pt-1 text-[14px] font-extrabold text-ink-900">
                    <dt>Total</dt>
                    <dd className="mono">{formatINR(bill.total)}</dd>
                  </div>
                </dl>
              </div>

              {/* Split */}
              <ChoiceGroup
                className="mt-6"
                legend="Split the bill"
                legendClassName={LEGEND}
                name={`${uid}-split`}
                value={mode}
                onChange={setMode}
                options={SPLIT_MODES}
                listClassName="grid grid-cols-3 gap-1 rounded-2xl bg-paper-2 p-1 ring-1 ring-line"
                optionClass={(on) =>
                  `rounded-xl px-1 py-2 text-center text-[12px] leading-tight font-bold ${
                    on ? 'bg-white text-ink-900 shadow-soft ring-1 ring-line' : 'text-ink-700 hover:text-ink-900'
                  }`
                }
              />
              {mode === 'equal' && (
                <ChoiceGroup
                  className="mt-3"
                  legend="Split between"
                  legendClassName={LEGEND}
                  name={`${uid}-people`}
                  value={people}
                  onChange={setPeople}
                  options={PEOPLE_OPTIONS}
                  listClassName="flex flex-wrap gap-1.5"
                  optionClass={(on) =>
                    `grid h-8 place-items-center rounded-full px-3 text-[12px] font-bold ${
                      on ? 'bg-ocean-600 text-white' : 'bg-white text-ink-900 ring-1 ring-line-strong hover:bg-paper-2'
                    }`
                  }
                />
              )}
              <ShareList shares={bill.shares} paid={paid} className="mt-2" />

              {/* Tip */}
              <ChoiceGroup
                className="mt-6"
                legend="Tip for the staff"
                legendClassName={LEGEND}
                name={`${uid}-tip`}
                value={tipPct}
                onChange={setTipPct}
                options={TIP_OPTIONS}
                listClassName="grid grid-cols-5 gap-1.5"
                optionClass={(on) =>
                  `flex flex-col items-center rounded-xl py-2 ${
                    on ? 'bg-ocean-50 ring-2 ring-ocean-600' : 'bg-white ring-1 ring-line-strong hover:bg-paper-2'
                  }`
                }
                renderOption={(o) => (
                  <>
                    <span className="text-[13px] font-extrabold text-ink-900">{o.label}</span>
                    <span className="mono text-[10px] text-ink-500">{formatINR((bill.subtotal * o.value) / 100)}</span>
                  </>
                )}
              />

              {/* Payment method */}
              <ChoiceGroup
                className="mt-6"
                legend="Pay with"
                legendClassName={LEGEND}
                name={`${uid}-method`}
                value={method}
                onChange={setMethod}
                options={METHOD_OPTIONS}
                listClassName="space-y-1.5"
                optionClass={(on) =>
                  `flex items-center gap-3 rounded-2xl p-2 pr-3 ${
                    on ? 'bg-ocean-50 ring-2 ring-ocean-600' : 'bg-white ring-1 ring-line-strong hover:bg-paper-2'
                  }`
                }
                renderOption={(o, on) => (
                  <>
                    <MethodMark id={o.value} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] leading-tight font-bold text-ink-900">{o.label}</span>
                      <span className="block text-[11px] leading-snug text-ink-500">{METHOD_INFO[o.value].sub}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={`grid size-4 shrink-0 place-items-center rounded-full ring-2 ${on ? 'ring-ocean-600' : 'ring-ink-400'}`}
                    >
                      {on && <span className="size-2 rounded-full bg-ocean-600" />}
                    </span>
                  </>
                )}
              />
            </div>

            {/* Sticky pay bar */}
            <div className="border-t border-line bg-white px-4 pt-3 pb-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[12px] font-semibold text-ink-500">
                  {mode === 'full' ? 'You pay for the table' : 'Your share'}
                </span>
                <span className="mono text-lg font-extrabold text-ink-900">{formatINR(yours.amount)}</span>
              </div>
              <button ref={payBtn} type="button" onClick={startPayment} className="btn-primary mt-2 w-full px-4">
                {METHOD_INFO[method].cta(formatINR(yours.amount))}
              </button>
              <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[11px] leading-snug font-semibold text-ink-500">
                <Lock className="size-3 shrink-0" aria-hidden="true" />
                Pay at the table. No waiting for the card machine.
              </p>
            </div>
          </div>

          {phase !== 'bill' && (
            <div className="absolute inset-0 z-10 flex flex-col justify-end">
              <div className="absolute inset-0 bg-ink-900/25" aria-hidden="true" />
              <div
                role="group"
                aria-labelledby={sheetTitleId}
                className="relative flex max-h-[calc(100%-1rem)] animate-pop-in flex-col rounded-t-[1.75rem] bg-white shadow-lift"
              >
                <span className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-line-strong" aria-hidden="true" />
                <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-5 pt-3 pb-5">
                  {phase === 'transfer' && (
                    <TransferSheet
                      amount={yours.amount}
                      copied={copied}
                      onCopy={copyReference}
                      onBack={() => {
                        setPhase('bill')
                        setAnnounce('Back to the bill.')
                      }}
                      onConfirm={startPayment}
                      titleRef={sheetTitle}
                      titleId={sheetTitleId}
                    />
                  )}
                  {phase === 'processing' && (
                    <ProcessingSheet method={method} amount={yours.amount} titleRef={sheetTitle} titleId={sheetTitleId} />
                  )}
                  {phase === 'done' && (
                    <DoneSheet
                      method={paid.you ?? method}
                      amount={yours.amount}
                      bill={bill}
                      paid={paid}
                      settled={settled}
                      onSimulate={simulate}
                      onReset={reset}
                      titleRef={sheetTitle}
                      titleId={sheetTitleId}
                    />
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </PhoneFrame>
  )
}

function TotalRow({ label, value }) {
  return (
    <div className="flex items-baseline justify-between text-ink-700">
      <dt>{label}</dt>
      <dd className="mono">{formatINR(value)}</dd>
    </div>
  )
}

/** Who ordered a line: a tiny initials dot, or "All" for shared plates. */
function WhoTag({ guestId }) {
  if (guestId === 'shared') {
    return (
      <span className="shrink-0 rounded-full bg-paper-2 px-1.5 py-px text-[9px] font-bold text-ink-700 ring-1 ring-line">
        All<span className="sr-only">, shared</span>
      </span>
    )
  }
  const g = GUEST_BY_ID[guestId]
  return (
    <span className={`grid size-5 shrink-0 place-items-center rounded-full text-[8px] font-extrabold ${TINTS[g.tint].solid}`}>
      <span aria-hidden="true">{g.initials}</span>
      <span className="sr-only">, ordered by {g.name}</span>
    </span>
  )
}
