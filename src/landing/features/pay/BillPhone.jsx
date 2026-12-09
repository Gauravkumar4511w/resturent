import { ChevronDown, Lock } from 'lucide-react'
import { useState } from 'react'
import { TIP_PRESETS, formatINR } from '../../../data/menu.js'
import { GUESTS, ORDER_ID, ORDER_ITEMS, TABLE, TAX_RATE } from '../../../data/table.js'
import { useCountUp } from '../../../lib/motion.js'
import { GuestAppBar, Phone3D } from '../../ui/primitives.jsx'
import { TINTS } from '../../ui/tints.js'
import { METHOD_INFO, MINI_LABEL, PEOPLE_OPTIONS, SPLIT_MODES, tipFor } from './bill.js'
import ChoiceGroup from './ChoiceGroup.jsx'
import Shares from './Shares.jsx'
import { DoneSheet, ProcessingSheet, TransferSheet } from './Sheets.jsx'
import Wallet from './Wallet.jsx'

const GUEST_BY_ID = Object.fromEntries(GUESTS.map((g) => [g.id, g]))
const TIP_OPTIONS = TIP_PRESETS.map((p) => ({ value: p, label: `${p}%` }))

/** Checkout for Table 5 on the guest's phone: bill → split → tip → method → pay. */
export default function BillPhone({ pay }) {
  const { uid, mode, setMode, people, setPeople, tipPct, setTipPct, method, setMethod, phase, paid, bill, yours } = pay
  const [itemsOpen, setItemsOpen] = useState(false)
  const shownTotal = useCountUp(bill.total)
  const shownShare = useCountUp(yours.amount)
  const sheetTitleId = `${uid}-sheet`
  const showItems = itemsOpen || mode === 'items'

  return (
    <Phone3D tilt={false} className="transform-3d" label="Guest phone: split and pay the bill" path="/bill" screenClassName="h-[640px]">
      <div className="flex h-full flex-col">
        <GuestAppBar title="Your bill" subtitle={`${TABLE.label} · Order ${ORDER_ID}`} />
        <p className="sr-only" aria-live="polite">
          {pay.announce}
        </p>
        <div className="relative min-h-0 flex-1">
          <div className="flex h-full flex-col" inert={phase !== 'bill'}>
            <div className="scroll-thin min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 pt-3 pb-6">
              {/* Itemized bill */}
              <section aria-labelledby={`${uid}-items`} className="rounded-2xl bg-canvas p-3 ring-1 ring-line">
                <div className="flex items-center justify-between gap-2">
                  <h3 id={`${uid}-items`} className={MINI_LABEL}>
                    Order {ORDER_ID} · {ORDER_ITEMS.length} items
                  </h3>
                  {mode !== 'items' && (
                    <button
                      type="button"
                      aria-expanded={showItems}
                      aria-controls={`${uid}-itemlist`}
                      onClick={() => setItemsOpen((o) => !o)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full text-[11.5px] font-bold text-ocean-700 hover:underline"
                    >
                      {showItems ? 'Hide items' : 'Show items'}
                      <ChevronDown className={`size-3.5 transition-transform ${showItems ? 'rotate-180' : ''}`} aria-hidden="true" />
                    </button>
                  )}
                </div>
                <ul id={`${uid}-itemlist`} hidden={!showItems} className="mt-1.5 divide-y divide-line">
                  {ORDER_ITEMS.map((item) => (
                    <li key={item.id} className="flex items-center gap-2 py-1.5 text-[12.5px]">
                      <span aria-hidden="true">{item.emoji}</span>
                      <span className="min-w-0 flex-1 truncate font-semibold text-ink-800">
                        {item.name}
                        {item.portion === 'Half' && <span className="font-medium text-ink-500"> · Half</span>}
                      </span>
                      {mode === 'items' && <WhoTag guestId={item.guest} />}
                      <span className="gmono shrink-0 text-ink-500">×{item.qty}</span>
                      <span className="gmono w-14 shrink-0 text-right font-semibold text-ink-900">{formatINR(item.total)}</span>
                    </li>
                  ))}
                </ul>
                <dl className="mt-2 space-y-1 border-t border-dashed border-line-strong pt-2 text-[12px] text-ink-700">
                  <Row label="Subtotal" value={bill.subtotal} />
                  <Row label={`GST ${Math.round(TAX_RATE * 100)}%`} value={bill.tax} />
                  <Row label={`Tip ${tipPct}%`} value={bill.tip} />
                  <div className="flex items-baseline justify-between border-t border-line-strong pt-1.5 text-ink-900">
                    <dt className="text-[13px] font-extrabold">Total</dt>
                    <dd className="gmono text-xl font-extrabold tracking-tight">{formatINR(shownTotal)}</dd>
                  </div>
                </dl>
              </section>

              {/* Split */}
              <ChoiceGroup
                className="mt-5"
                legend="Split the bill"
                name={`${uid}-split`}
                value={mode}
                onChange={setMode}
                options={SPLIT_MODES}
                listClassName="grid grid-cols-3 gap-1 rounded-2xl bg-canvas-2 p-1 ring-1 ring-line"
                optionClass={(on) =>
                  `rounded-xl px-1 py-2 text-center text-[12px] leading-tight font-bold ${
                    on ? 'bg-white text-ink-900 shadow-[0_2px_0_var(--color-line-strong),0_6px_12px_-6px_rgb(29_25_21/0.3)]' : 'text-ink-700 hover:text-ink-900'
                  }`
                }
              />
              {mode === 'equal' && (
                <ChoiceGroup
                  className="mt-3"
                  legend="Split between"
                  name={`${uid}-people`}
                  value={people}
                  onChange={setPeople}
                  options={PEOPLE_OPTIONS}
                  listClassName="flex flex-wrap gap-1.5"
                  optionClass={(on) =>
                    `grid h-8 place-items-center rounded-full px-3 text-[12px] font-bold ${
                      on ? 'bg-ocean-600 text-white shadow-[0_2px_0_var(--color-ocean-700)]' : 'bg-white text-ink-900 ring-1 ring-line-strong hover:bg-canvas'
                    }`
                  }
                />
              )}
              <Shares shares={bill.shares} paid={paid} label="Who pays what" className="mt-2" />

              {/* Tip */}
              <ChoiceGroup
                className="mt-5"
                legend="Tip for the staff"
                name={`${uid}-tip`}
                value={tipPct}
                onChange={setTipPct}
                options={TIP_OPTIONS}
                listClassName="grid grid-cols-5 gap-1.5"
                optionClass={(on) =>
                  `flex flex-col items-center rounded-xl py-2 ${
                    on
                      ? 'bg-ocean-50 ring-2 ring-ocean-600 -translate-y-0.5 shadow-[0_4px_0_var(--color-ocean-200)]'
                      : 'bg-white ring-1 ring-line-strong hover:bg-canvas'
                  }`
                }
                renderOption={(o) => (
                  <>
                    <span className="text-[13px] font-extrabold text-ink-900">{o.label}</span>
                    <span className="gmono text-[10px] text-ink-500">{formatINR(tipFor(bill.subtotal, o.value))}</span>
                  </>
                )}
              />

              {/* Payment method: 3D wallet */}
              <div className="mt-5">
                <Wallet name={`${uid}-method`} value={method} onChange={setMethod} />
              </div>
            </div>

            {/* Pay bar */}
            <div className="border-t border-line bg-white px-4 pt-3 pb-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[12px] font-semibold text-ink-500">{mode === 'full' ? 'You pay for the table' : 'Your share'}</span>
                <span className="gmono text-lg font-extrabold text-ink-900">{formatINR(shownShare)}</span>
              </div>
              <button ref={pay.payBtn} type="button" onClick={pay.startPayment} className="btn-clay mt-2 w-full px-4 text-sm whitespace-normal">
                {METHOD_INFO[method].cta(formatINR(yours.amount))}
              </button>
              <p className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-[11px] leading-snug font-semibold text-ink-500">
                <Lock className="size-3 shrink-0" aria-hidden="true" />
                Pay at the table. Demo only — no money moves.
              </p>
            </div>
          </div>

          {phase !== 'bill' && (
            <div className="absolute inset-0 z-10 flex flex-col justify-end">
              <div className="absolute inset-0 bg-ink-900/25" aria-hidden="true" />
              <div
                role="group"
                aria-labelledby={sheetTitleId}
                className="relative flex max-h-[calc(100%-1rem)] animate-pop-in flex-col rounded-t-[1.75rem] bg-white shadow-float"
              >
                <span className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-line-strong" aria-hidden="true" />
                <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-5 pt-3 pb-5">
                  {phase === 'transfer' && (
                    <TransferSheet
                      amount={yours.amount}
                      copied={pay.copied}
                      onCopy={pay.copyReference}
                      onBack={pay.back}
                      onConfirm={pay.startPayment}
                      titleRef={pay.sheetTitle}
                      titleId={sheetTitleId}
                    />
                  )}
                  {phase === 'processing' && <ProcessingSheet method={method} amount={yours.amount} titleRef={pay.sheetTitle} titleId={sheetTitleId} />}
                  {phase === 'done' && (
                    <DoneSheet
                      method={paid.you ?? method}
                      amount={yours.amount}
                      bill={bill}
                      paid={paid}
                      settled={pay.settled}
                      onSimulate={pay.simulate}
                      onReset={pay.reset}
                      titleRef={pay.sheetTitle}
                      titleId={sheetTitleId}
                    />
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Phone3D>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex items-baseline justify-between">
      <dt>{label}</dt>
      <dd className="gmono">{formatINR(value)}</dd>
    </div>
  )
}

/** Who ordered a line: a tiny initials dot, or "All" for shared plates. */
function WhoTag({ guestId }) {
  if (guestId === 'shared') {
    return (
      <span className="shrink-0 rounded-full bg-canvas-2 px-1.5 py-px text-[9px] font-bold text-ink-700 ring-1 ring-line">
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
