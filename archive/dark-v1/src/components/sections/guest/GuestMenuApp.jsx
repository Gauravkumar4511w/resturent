// Interactive mini menu app rendered inside <PhoneFrame> on the landing page.
// Guest flow: search → filter → customise (spice / portion / qty) → combos →
// review → Place order, which emits ORDER_PLACED for the staff console.

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  BadgePercent,
  Bean,
  Check,
  ChevronLeft,
  CupSoda,
  Egg,
  Fish,
  Flame,
  Milk,
  Minus,
  Nut,
  Plus,
  Search,
  Send,
  ShoppingBag,
  Soup,
  UtensilsCrossed,
  Wheat,
  X,
} from 'lucide-react'
import { ALLERGENS, CATEGORIES, COMBOS, MENU, PORTIONS, RESTAURANT, SPICE_LEVELS, formatINR } from '../../../data/menu.js'
import { DEMO_TABLE, EVENTS, emit, useLive } from '../../../lib/liveBus.js'
import { LiveDot } from '../../ui.jsx'
import {
  COMBO_PARTS,
  DEFAULT_PORTION,
  DEFAULT_SPICE,
  cartCount,
  cartTotal,
  makeOrderId,
  matchesCombo,
  matchesDish,
  portionById,
  portionPrice,
  toOrderItems,
} from './menuLogic.js'

const CATEGORY_ICON = {
  Starters: UtensilsCrossed,
  Tandoor: Flame,
  Curries: Soup,
  Breads: Wheat,
  Drinks: CupSoda,
  Combos: BadgePercent,
}
const ALLERGEN_ICON = { dairy: Milk, gluten: Wheat, nuts: Nut, egg: Egg, fish: Fish, soy: Bean }
const DISH_GROUPS = CATEGORIES.filter((c) => c !== 'All' && c !== 'Combos')
const PROMO = COMBOS[0]
const MAX_QTY = 20

const STATUS = {
  sent: { text: 'Sent to the staff console', sub: 'Your server confirms it and dispatches it to the kitchen.', stage: 0 },
  dispatched: { text: 'Dispatched to the kitchen', sub: 'Tandoor, Curry and Drinks stations each have their items.', stage: 0 },
  cooking: { text: 'Cooking now', sub: 'Follow the live countdown while you wait.', stage: 1 },
  ready: { text: `Ready — heading to ${DEMO_TABLE}`, sub: 'Your food is on its way to the table.', stage: 2 },
}

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

function VegMark({ veg, className = '' }) {
  return (
    <span
      role="img"
      aria-label={veg ? 'Vegetarian' : 'Non-vegetarian'}
      className={`grid size-3.5 shrink-0 place-items-center rounded-[3px] border-[1.5px] bg-white ${
        veg ? 'border-herb-500' : 'border-chili-500'
      } ${className}`}
    >
      {veg ? (
        <span className="size-1.5 rounded-full bg-herb-500" />
      ) : (
        <span className="size-0 border-x-[3.5px] border-b-[6px] border-x-transparent border-b-chili-500" />
      )}
    </span>
  )
}

function AllergenTags({ ids }) {
  if (!ids.length) {
    return (
      <p className="inline-flex items-center gap-1 rounded-full bg-herb-500/12 px-1.5 py-0.5 text-[9.5px] font-bold text-char-700 ring-1 ring-herb-500/30">
        <Check className="size-2.5 text-herb-500" strokeWidth={3} aria-hidden="true" />
        No major allergens
      </p>
    )
  }
  return (
    <ul aria-label="Allergens" className="flex flex-wrap gap-1">
      {ids.map((a) => {
        const Icon = ALLERGEN_ICON[a]
        return (
          <li
            key={a}
            className="inline-flex items-center gap-1 rounded-full bg-saffron-400/20 px-1.5 py-0.5 text-[9.5px] font-bold tracking-wide text-char-800 ring-1 ring-saffron-400/45"
          >
            {Icon && <Icon className="size-2.5" aria-hidden="true" />}
            {ALLERGENS[a]}
          </li>
        )
      })}
    </ul>
  )
}

function Stepper({ qty, onDec, onInc, decLabel, incLabel, min = 0, large = false }) {
  const btn = large ? 'size-9' : 'size-7'
  return (
    <div className="inline-flex items-center rounded-full bg-white ring-1 ring-char-900/15">
      <button
        type="button"
        onClick={onDec}
        disabled={qty <= min}
        aria-label={decLabel}
        className={`grid ${btn} cursor-pointer place-items-center rounded-full text-char-700 transition hover:bg-char-900/[0.06] disabled:cursor-not-allowed disabled:opacity-35`}
      >
        <Minus className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
      </button>
      <span className={`mono min-w-6 text-center font-semibold ${large ? 'text-sm' : 'text-[12.5px]'}`} aria-live="polite" aria-atomic="true">
        <span className="sr-only">Quantity </span>
        {qty}
      </span>
      <button
        type="button"
        onClick={onInc}
        disabled={qty >= MAX_QTY}
        aria-label={incLabel}
        className={`grid ${btn} cursor-pointer place-items-center rounded-full text-char-700 transition hover:bg-char-900/[0.06] disabled:cursor-not-allowed disabled:opacity-35`}
      >
        <Plus className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
      </button>
    </div>
  )
}

function WasPrice({ value, className = '' }) {
  return (
    <>
      <span className="sr-only">, was </span>
      <s className={`mono text-char-500 ${className}`}>{formatINR(value)}</s>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Menu list items                                                     */
/* ------------------------------------------------------------------ */

function DishCard({ dish, onOpen }) {
  const Icon = CATEGORY_ICON[dish.category] ?? UtensilsCrossed
  return (
    <li className="relative flex gap-3 rounded-2xl bg-white p-2.5 shadow-[0_1px_2px_rgb(0_0_0/0.05)] ring-1 ring-char-900/[0.07] transition hover:ring-ember-500/50 has-[button:focus-visible]:ring-2 has-[button:focus-visible]:ring-ember-500">
      <span
        aria-hidden="true"
        className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-char-900 text-ember-400"
      >
        <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgb(226_105_30/0.5),transparent_65%)]" />
        <Icon className="relative size-6" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-1.5">
          <VegMark veg={dish.veg} className="mt-[3px]" />
          <p className="min-w-0 flex-1 text-[13px] leading-snug font-bold text-char-900">
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={(e) => onOpen(dish, e.currentTarget)}
              className="cursor-pointer text-left after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none"
            >
              {dish.name}
              <span className="sr-only">, {formatINR(dish.price)}. Customise and add</span>
            </button>
          </p>
          <span className="mono shrink-0 text-[12.5px] font-semibold text-char-900" aria-hidden="true">
            {formatINR(dish.price)}
          </span>
        </div>
        <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-char-500">{dish.desc}</p>
        <div className="mt-1.5 flex items-center gap-1.5 pr-7">
          <AllergenTags ids={dish.allergens} />
          {dish.spicy && (
            <span className="text-ember-600">
              <Flame className="size-3" aria-hidden="true" />
              <span className="sr-only">Spice level adjustable</span>
            </span>
          )}
        </div>
      </div>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 bottom-2.5 grid size-6 place-items-center rounded-full bg-ember-500 text-char-950 shadow-sm"
      >
        <Plus className="size-3.5" strokeWidth={3} />
      </span>
    </li>
  )
}

function ComboCard({ combo, onAdd }) {
  const parts = COMBO_PARTS[combo.id]
  const stations = new Set(parts.map((p) => p.station)).size
  return (
    <li className="rounded-2xl bg-white p-3 shadow-[0_1px_2px_rgb(0_0_0/0.05)] ring-1 ring-char-900/[0.07]">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] leading-snug font-bold text-char-900">{combo.name}</p>
          <p className="text-[10.5px] text-char-500">
            {parts.length} dishes · cooked across {stations} stations
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-ember-500/12 px-2 py-0.5 text-[10px] font-bold text-ember-700 ring-1 ring-ember-500/30">
          {combo.tag}
        </span>
      </div>
      <ul aria-label={`Included in ${combo.name}`} className="mt-2.5 space-y-1 border-t border-dashed border-char-900/10 pt-2.5">
        {parts.map((p) => (
          <li key={p.id} className="flex items-center gap-2 text-[11.5px] text-char-800">
            <VegMark veg={p.veg} />
            <span className="min-w-0 flex-1 truncate">{p.name}</span>
            <span className="mono text-[9px] tracking-wider text-char-500 uppercase">{p.station}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex items-center gap-2">
        <span className="mono text-[15px] font-bold text-char-900">{formatINR(combo.price)}</span>
        <WasPrice value={combo.was} className="text-[11px]" />
        <button
          type="button"
          onClick={() => onAdd(combo)}
          aria-label={`Add combo ${combo.name}`}
          className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-full bg-char-900 px-3 py-1.5 text-[11.5px] font-bold text-cream-50 transition hover:bg-char-700"
        >
          <Plus className="size-3.5" strokeWidth={3} aria-hidden="true" />
          Add combo
        </button>
      </div>
    </li>
  )
}

function PromoBanner({ onAdd, onSeeAll }) {
  const parts = COMBO_PARTS[PROMO.id]
  return (
    <div className="relative overflow-hidden rounded-2xl bg-char-900 p-3.5 text-cream-50">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -right-10 size-36 rounded-full bg-ember-500/35 blur-2xl"
      />
      <div className="relative flex items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1.5 font-mono text-[9.5px] font-semibold tracking-[0.18em] text-ember-300 uppercase">
          <BadgePercent className="size-3" aria-hidden="true" />
          Combo deal · {PROMO.tag}
        </p>
        <button
          type="button"
          onClick={onSeeAll}
          className="cursor-pointer text-[10.5px] font-semibold text-cream-200/80 underline-offset-2 hover:text-cream-50 hover:underline"
        >
          All combos
        </button>
      </div>
      <p className="relative mt-1 font-display text-[17px] leading-tight font-semibold">{PROMO.name}</p>
      <p className="relative mt-0.5 text-[10.5px] leading-snug text-cream-300/75">{parts.map((p) => p.name).join(' · ')}</p>
      <div className="relative mt-2.5 flex items-center gap-2">
        <span className="mono text-[15px] font-bold text-ember-300">{formatINR(PROMO.price)}</span>
        <span className="sr-only">, was </span>
        <s className="mono text-[11px] text-cream-300/55">{formatINR(PROMO.was)}</s>
        <button
          type="button"
          onClick={() => onAdd(PROMO)}
          aria-label={`Add combo ${PROMO.name}`}
          className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-full bg-ember-500 px-3 py-1.5 text-[11.5px] font-bold text-char-950 transition hover:bg-ember-400"
        >
          <Plus className="size-3.5" strokeWidth={3} aria-hidden="true" />
          Add combo
        </button>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Customisation sheet (spice, portion, quantity)                      */
/* ------------------------------------------------------------------ */

function CustomiseSheet({ dish, onClose, onAdd }) {
  const [spice, setSpice] = useState(DEFAULT_SPICE)
  const [portionId, setPortionId] = useState(DEFAULT_PORTION)
  const [qty, setQty] = useState(1)
  const dialogRef = useRef(null)
  const titleId = useId()
  const unit = portionPrice(dish, portionId)

  useEffect(() => {
    dialogRef.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div className="absolute inset-0 z-20 flex flex-col justify-end">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-char-950/50 backdrop-blur-[1.5px]" />
      <div
        ref={dialogRef}
        role="dialog"
        aria-labelledby={titleId}
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.stopPropagation()
            onClose()
          }
        }}
        className="relative max-h-full animate-slide-in overflow-y-auto overscroll-contain rounded-t-[1.75rem] bg-cream-50 px-4 pt-2.5 pb-4 shadow-[0_-20px_40px_-20px_rgb(0_0_0/0.45)] focus-visible:outline-none"
      >
        <span aria-hidden="true" className="mx-auto mb-3 block h-1 w-10 rounded-full bg-char-900/15" />
        <div className="flex items-start gap-2">
          <VegMark veg={dish.veg} className="mt-[5px]" />
          <div className="min-w-0 flex-1">
            <h4 id={titleId} className="font-display text-[19px] leading-tight font-semibold text-char-900">
              {dish.name}
            </h4>
            <p className="mt-1 text-[11px] leading-snug text-char-500">{dish.desc}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customisation"
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-char-900/[0.06] text-char-700 transition hover:bg-char-900/10"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-2.5">
          <AllergenTags ids={dish.allergens} />
        </div>

        {dish.spicy && (
          <fieldset className="mt-4">
            <legend className="text-[10.5px] font-bold tracking-[0.14em] text-char-500 uppercase">Spice level</legend>
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {SPICE_LEVELS.map((lvl, i) => {
                const on = spice === lvl
                return (
                  <button
                    key={lvl}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setSpice(lvl)}
                    className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl py-2 text-[11px] font-semibold ring-1 transition ${
                      on ? 'bg-char-900 text-cream-50 ring-char-900' : 'bg-white text-char-700 ring-char-900/10 hover:ring-ember-500/50'
                    }`}
                  >
                    <span className="flex" aria-hidden="true">
                      {SPICE_LEVELS.slice(0, i + 1).map((s) => (
                        <Flame key={s} className={`-mx-px size-3 ${on ? 'text-ember-400' : 'text-ember-600'}`} />
                      ))}
                    </span>
                    {lvl}
                  </button>
                )
              })}
            </div>
          </fieldset>
        )}

        <fieldset className="mt-4">
          <legend className="text-[10.5px] font-bold tracking-[0.14em] text-char-500 uppercase">Portion size</legend>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {PORTIONS.map((p) => {
              const on = portionId === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setPortionId(p.id)}
                  className={`flex cursor-pointer flex-col items-center rounded-xl py-2 ring-1 transition ${
                    on ? 'bg-char-900 text-cream-50 ring-char-900' : 'bg-white text-char-700 ring-char-900/10 hover:ring-ember-500/50'
                  }`}
                >
                  <span className="text-[12px] font-semibold">{p.label}</span>
                  <span className={`mono text-[11px] ${on ? 'text-ember-300' : 'text-char-500'}`}>
                    {formatINR(portionPrice(dish, p.id))}
                  </span>
                </button>
              )
            })}
          </div>
        </fieldset>

        <div className="mt-4 flex items-center justify-between">
          <span className="text-[10.5px] font-bold tracking-[0.14em] text-char-500 uppercase">Quantity</span>
          <Stepper
            large
            min={1}
            qty={qty}
            onDec={() => setQty((q) => Math.max(1, q - 1))}
            onInc={() => setQty((q) => Math.min(MAX_QTY, q + 1))}
            decLabel="Decrease quantity"
            incLabel="Increase quantity"
          />
        </div>

        <button
          type="button"
          onClick={() => onAdd(dish, { spice, portionId, qty })}
          className="btn-primary mt-4 w-full"
        >
          Add to order · <span className="mono">{formatINR(unit * qty)}</span>
        </button>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Order review + confirmation                                         */
/* ------------------------------------------------------------------ */

function CartView({ cart, headingRef, onBack, onQty, onPlace }) {
  const count = cartCount(cart)
  const total = cartTotal(cart)
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 border-b border-char-900/[0.07] px-3 py-2.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to menu"
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-char-900/[0.06] text-char-800 transition hover:bg-char-900/10"
        >
          <ChevronLeft className="size-5" aria-hidden="true" />
        </button>
        <div className="min-w-0 flex-1">
          <h3 ref={headingRef} tabIndex={-1} className="font-display text-[18px] leading-tight font-semibold focus-visible:outline-none">
            Your order
          </h3>
          <p className="truncate text-[10.5px] text-char-500">
            {RESTAURANT.name} · Table {DEMO_TABLE}
          </p>
        </div>
      </div>

      {cart.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-char-900/[0.06] text-char-500">
            <ShoppingBag className="size-5" aria-hidden="true" />
          </span>
          <p className="mt-3 text-[13px] font-semibold">Your order is empty</p>
          <button type="button" onClick={onBack} className="btn-dark mt-4 text-[12.5px]">
            Browse the menu
          </button>
        </div>
      ) : (
        <>
          <ul aria-label="Items in your order" className="flex-1 divide-y divide-char-900/[0.07] overflow-y-auto overscroll-contain px-4">
            {cart.map((line) => (
              <li key={line.key} className="flex gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-[13px] font-bold text-char-900">
                    {line.kind === 'combo' ? (
                      <BadgePercent className="size-3.5 shrink-0 text-ember-600" aria-hidden="true" />
                    ) : (
                      <VegMark veg={line.veg} />
                    )}
                    <span className="truncate">
                      {line.kind === 'combo' && <span className="sr-only">Combo: </span>}
                      {line.name}
                    </span>
                  </p>
                  <p className="mt-0.5 text-[10.5px] leading-snug text-char-500">
                    {line.kind === 'combo'
                      ? COMBO_PARTS[line.id].map((p) => p.name).join(' · ')
                      : [line.spice && `${line.spice} spice`, `${line.portion} portion`].filter(Boolean).join(' · ')}
                  </p>
                  <p className="mono mt-0.5 text-[10.5px] text-char-500">{formatINR(line.unit)} each</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <span className="mono text-[13px] font-semibold">{formatINR(line.unit * line.qty)}</span>
                  <Stepper
                    qty={line.qty}
                    onDec={() => onQty(line.key, -1)}
                    onInc={() => onQty(line.key, 1)}
                    decLabel={`Remove one ${line.name}`}
                    incLabel={`Add one ${line.name}`}
                  />
                </div>
              </li>
            ))}
          </ul>
          <div className="border-t border-char-900/[0.07] bg-cream-100 px-4 pt-3 pb-4">
            <div className="flex items-baseline justify-between text-[12px] text-char-600">
              <span>Items</span>
              <span className="mono">{count}</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between text-[15px] font-bold text-char-900">
              <span>Total</span>
              <span className="mono">{formatINR(total)}</span>
            </div>
            <p className="mt-1 text-[10px] text-char-500">Pay when you're done — split, tip, card or UPI.</p>
            <button type="button" onClick={onPlace} className="btn-primary mt-3 w-full">
              <Send className="size-4" aria-hidden="true" />
              Place order · <span className="mono">{formatINR(total)}</span>
            </button>
          </div>
        </>
      )}
    </div>
  )
}

function PlacedView({ placed, headingRef, onNewOrder }) {
  const s = STATUS[placed.status] ?? STATUS.sent
  return (
    <div className="flex h-full flex-col items-center overflow-y-auto overscroll-contain px-5 pt-7 pb-5 text-center">
      <span className="grid size-16 animate-slide-in place-items-center rounded-full bg-herb-500 text-cream-50 shadow-[0_14px_30px_-12px_var(--color-herb-500)]">
        <Check className="size-8" strokeWidth={3} aria-hidden="true" />
      </span>
      <h3 ref={headingRef} tabIndex={-1} className="mt-4 font-display text-[22px] leading-tight font-semibold focus-visible:outline-none">
        Order <span className="mono">{placed.id}</span> placed
      </h3>
      <p
        aria-live="polite"
        className="mt-3 inline-flex items-center gap-2 rounded-full bg-char-900 px-3 py-1.5 text-[11.5px] font-semibold text-cream-50"
      >
        <LiveDot label="" />
        {s.text}
      </p>
      <p className="mt-2 text-[11.5px] leading-snug text-char-600">{s.sub}</p>

      <dl className="mt-5 grid w-full grid-cols-3 rounded-2xl bg-white py-3 text-left ring-1 ring-char-900/[0.07]">
        {[
          ['Table', DEMO_TABLE],
          ['Items', placed.count],
          ['Total', formatINR(placed.total)],
        ].map(([k, v], i) => (
          <div key={k} className={`px-3 ${i ? 'border-l border-char-900/[0.07]' : ''}`}>
            <dt className="text-[9.5px] font-bold tracking-[0.14em] text-char-500 uppercase">{k}</dt>
            <dd className="mono mt-0.5 text-[13px] font-semibold text-char-900">{v}</dd>
          </div>
        ))}
      </dl>

      <ol aria-label="Order stage" className="mt-4 flex w-full items-center gap-1.5">
        {['Ordered', 'Cooking', 'Ready'].map((label, i) => {
          const done = i <= s.stage
          return (
            <li key={label} className="flex flex-1 flex-col gap-1.5">
              <span className={`h-1.5 rounded-full ${done ? 'bg-ember-500' : 'bg-char-900/10'}`} aria-hidden="true" />
              <span className={`text-[10.5px] font-semibold ${done ? 'text-char-900' : 'text-char-500'}`}>
                {label}
                {i === s.stage && <span className="sr-only"> (current stage)</span>}
              </span>
            </li>
          )
        })}
      </ol>

      <div className="mt-auto w-full space-y-2 pt-6">
        <a href="#staff" className="btn-primary w-full">
          See it on the staff console
          <ArrowDown className="size-4" aria-hidden="true" />
        </a>
        <button
          type="button"
          onClick={onNewOrder}
          className="w-full cursor-pointer rounded-full px-4 py-2.5 text-[12.5px] font-semibold text-char-700 ring-1 ring-char-900/15 transition hover:bg-char-900/5"
        >
          Start a new order
        </button>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* The app                                                              */
/* ------------------------------------------------------------------ */

export default function GuestMenuApp() {
  const [view, setView] = useState('menu') // 'menu' | 'cart' | 'placed'
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [cart, setCart] = useState([])
  const [sheetDish, setSheetDish] = useState(null)
  const [placed, setPlaced] = useState(null)
  const [toast, setToast] = useState(null)

  const listRef = useRef(null)
  const headingRef = useRef(null)
  const sheetTriggerRef = useRef(null)
  const focusOnViewChange = useRef(false)
  const toastSeq = useRef(0)
  const searchId = useId()

  // Move focus to the new screen's heading — only after a user-initiated change
  // (never on mount, so the page doesn't jump).
  useEffect(() => {
    if (!focusOnViewChange.current) return
    focusOnViewChange.current = false
    headingRef.current?.focus({ preventScroll: true })
  }, [view])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2200)
    return () => clearTimeout(t)
  }, [toast])

  // Live status from the staff console / KDS for the order we just placed.
  useLive(EVENTS.ORDER_DISPATCHED, (d) =>
    setPlaced((p) => (p && d?.id === p.id && p.status === 'sent' ? { ...p, status: 'dispatched' } : p)),
  )
  useLive(EVENTS.ORDER_STAGE, (d) =>
    setPlaced((p) => (p && d?.id === p.id && (d.stage === 'cooking' || d.stage === 'ready') ? { ...p, status: d.stage } : p)),
  )

  const go = (next) => {
    focusOnViewChange.current = true
    setView(next)
  }
  const notify = (text) => {
    toastSeq.current += 1
    setToast({ id: toastSeq.current, text })
  }

  const q = query.trim().toLowerCase()
  const dishes = useMemo(
    () => MENU.filter((d) => (category === 'All' || d.category === category) && (!q || matchesDish(d, q))),
    [category, q],
  )
  const combos = useMemo(
    () => (category === 'Combos' || (category === 'All' && q) ? COMBOS.filter((c) => !q || matchesCombo(c, q)) : []),
    [category, q],
  )
  const count = cartCount(cart)
  const total = cartTotal(cart)

  const resultParts = []
  if (category !== 'Combos') resultParts.push(`${dishes.length} ${dishes.length === 1 ? 'dish' : 'dishes'}`)
  if (category === 'Combos' || combos.length) resultParts.push(`${combos.length} ${combos.length === 1 ? 'combo' : 'combos'}`)
  const resultText = `${resultParts.join(' and ')}${category !== 'All' ? ` in ${category}` : ''}${q ? ` matching “${query.trim()}”` : ''}`
  const empty = dishes.length === 0 && combos.length === 0

  const scrollListTop = () => listRef.current?.scrollTo({ top: 0 })
  const selectCategory = (c) => {
    setCategory(c)
    scrollListTop()
  }

  const openSheet = (dish, trigger) => {
    sheetTriggerRef.current = trigger
    setSheetDish(dish)
  }
  const closeSheet = () => {
    setSheetDish(null)
    sheetTriggerRef.current?.focus({ preventScroll: true })
  }

  const addDish = (dish, { spice, portionId, qty }) => {
    const s = dish.spicy ? spice : null
    const key = `${dish.id}|${s ?? '-'}|${portionId}`
    const line = {
      key,
      kind: 'dish',
      id: dish.id,
      name: dish.name,
      station: dish.station,
      veg: dish.veg,
      spice: s,
      portion: portionById[portionId].label,
      unit: portionPrice(dish, portionId),
      qty,
    }
    setCart((c) =>
      c.some((l) => l.key === key)
        ? c.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l))
        : [...c, line],
    )
    notify(`Added ${qty} × ${dish.name}`)
    closeSheet()
  }

  const addCombo = (combo) => {
    setCart((c) =>
      c.some((l) => l.key === combo.id)
        ? c.map((l) => (l.key === combo.id ? { ...l, qty: Math.min(MAX_QTY, l.qty + 1) } : l))
        : [...c, { key: combo.id, kind: 'combo', id: combo.id, name: combo.name, unit: combo.price, qty: 1 }],
    )
    notify(`Added ${combo.name}`)
  }

  const changeQty = (key, delta) => {
    const line = cart.find((l) => l.key === key)
    if (!line) return
    const next = Math.min(MAX_QTY, line.qty + delta)
    setCart((c) => (next <= 0 ? c.filter((l) => l.key !== key) : c.map((l) => (l.key === key ? { ...l, qty: next } : l))))
    // The row (and the button that had focus) disappears — keep focus in the app.
    if (next <= 0) headingRef.current?.focus({ preventScroll: true })
  }

  const placeOrder = () => {
    if (!cart.length) return
    const items = toOrderItems(cart)
    const orderTotal = items.reduce((s, i) => s + i.price * i.qty, 0)
    const order = { id: makeOrderId(), table: DEMO_TABLE, items, total: orderTotal, placedAt: Date.now() }
    emit(EVENTS.ORDER_PLACED, order)
    setPlaced({ id: order.id, total: orderTotal, count: cartCount(cart), status: 'sent' })
    setCart([])
    go('placed')
  }

  const newOrder = () => {
    setPlaced(null)
    setQuery('')
    setCategory('All')
    go('menu')
  }

  return (
    <div className="absolute inset-0 flex flex-col">
      {view === 'menu' && (
        <>
          {/* App bar — the QR link already told us which table we're at */}
          <header className="flex items-center gap-2.5 px-3.5 pt-3 pb-2">
            <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-xl bg-char-900 text-ember-400">
              <Flame className="size-4" strokeWidth={2.4} />
            </span>
            <div className="min-w-0 flex-1">
              <h3 ref={headingRef} tabIndex={-1} className="font-display text-[14.5px] leading-tight font-semibold focus-visible:outline-none">
                {RESTAURANT.name} <span className="text-ember-600">· Table {DEMO_TABLE}</span>
              </h3>
              <p className="text-[10px] text-char-500">Linked to your table · no login, no download</p>
            </div>
          </header>

          {/* Search */}
          <div className="px-3.5">
            <label htmlFor={searchId} className="sr-only">
              Search dishes
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-char-500" aria-hidden="true" />
              <input
                id={searchId}
                type="search"
                value={query}
                autoComplete="off"
                placeholder="Search dishes, e.g. paneer"
                onChange={(e) => {
                  setQuery(e.target.value)
                  scrollListTop()
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape' && query) {
                    e.preventDefault()
                    setQuery('')
                  }
                }}
                className="w-full rounded-xl bg-char-900/[0.05] py-2.5 pr-9 pl-9 text-base text-char-900 sm:text-[13px] ring-1 ring-char-900/10 transition outline-none placeholder:text-char-500 focus:bg-white focus:ring-2 focus:ring-ember-500 focus-visible:outline-none [&::-webkit-search-cancel-button]:appearance-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-1.5 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-char-500 transition hover:bg-char-900/[0.06] hover:text-char-900"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Category filters */}
          <div
            role="group"
            aria-label="Filter by category"
            className="flex shrink-0 gap-1.5 overflow-x-auto px-3.5 py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {CATEGORIES.map((c) => {
              const on = category === c
              const Icon = c === 'Combos' ? BadgePercent : null
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={on}
                  onClick={() => selectCategory(c)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-[12px] font-semibold transition ${
                    on
                      ? 'bg-char-900 text-cream-50 shadow-sm'
                      : 'bg-char-900/[0.05] text-char-700 ring-1 ring-char-900/10 hover:bg-char-900/10'
                  }`}
                >
                  {Icon && <Icon className={`size-3.5 ${on ? 'text-ember-400' : 'text-ember-600'}`} aria-hidden="true" />}
                  {c}
                </button>
              )
            })}
          </div>
          <p className="sr-only" aria-live="polite">
            {resultText}
          </p>

          {/* Dish list — scrolls inside the phone */}
          <div ref={listRef} className="flex-1 overflow-y-auto overscroll-contain px-3.5 pt-0.5 pb-24">
            {category === 'All' && !q && (
              <div className="mb-4">
                <PromoBanner onAdd={addCombo} onSeeAll={() => selectCategory('Combos')} />
              </div>
            )}

            {empty && (
              <div className="flex flex-col items-center px-4 py-10 text-center">
                <span className="grid size-11 place-items-center rounded-full bg-char-900/[0.06] text-char-500">
                  <Search className="size-5" aria-hidden="true" />
                </span>
                <p className="mt-3 text-[13px] font-semibold text-char-900">
                  {q ? `No dishes match “${query.trim()}”` : 'Nothing here yet'}
                  {category !== 'All' && ` in ${category}`}
                </p>
                <p className="mt-1 text-[11px] text-char-500">Try “tikka”, “lassi” or “naan”.</p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('')
                    setCategory('All')
                  }}
                  className="btn-dark mt-4 px-4 py-2 text-[12px]"
                >
                  Clear filters
                </button>
              </div>
            )}

            {combos.length > 0 && (
              <div className="mb-4">
                {category === 'All' && <GroupHeading>Combos</GroupHeading>}
                <ul className="space-y-2.5">
                  {combos.map((c) => (
                    <ComboCard key={c.id} combo={c} onAdd={addCombo} />
                  ))}
                </ul>
              </div>
            )}

            {category === 'All'
              ? DISH_GROUPS.map((g) => {
                  const list = dishes.filter((d) => d.category === g)
                  if (!list.length) return null
                  return (
                    <div key={g} className="mb-4">
                      <GroupHeading>{g}</GroupHeading>
                      <ul className="space-y-2.5">
                        {list.map((d) => (
                          <DishCard key={d.id} dish={d} onOpen={openSheet} />
                        ))}
                      </ul>
                    </div>
                  )
                })
              : dishes.length > 0 && (
                  <ul className="space-y-2.5">
                    {dishes.map((d) => (
                      <DishCard key={d.id} dish={d} onOpen={openSheet} />
                    ))}
                  </ul>
                )}
          </div>

          {/* Sticky cart bar */}
          <div className="absolute inset-x-3 bottom-3 z-10">
            {count > 0 ? (
              <button
                type="button"
                onClick={() => go('cart')}
                className="flex w-full animate-slide-in cursor-pointer items-center gap-3 rounded-2xl bg-char-900 px-4 py-3 text-left text-cream-50 shadow-[0_18px_40px_-14px_rgb(0_0_0/0.6)] transition hover:bg-char-800"
              >
                <span className="relative" aria-hidden="true">
                  <ShoppingBag className="size-5 text-ember-400" />
                  <span className="mono absolute -top-1.5 -right-2 grid h-4 min-w-4 place-items-center rounded-full bg-ember-500 px-1 text-[9px] font-bold text-char-950">
                    {count}
                  </span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-bold">Review order</span>
                  <span className="block text-[10.5px] text-cream-300/70">
                    {count} {count === 1 ? 'item' : 'items'} · Table {DEMO_TABLE}
                  </span>
                </span>
                <span className="mono text-[14px] font-semibold text-ember-300">{formatINR(total)}</span>
                <ArrowRight className="size-4 text-cream-300/70" aria-hidden="true" />
              </button>
            ) : (
              <p className="rounded-2xl bg-cream-100/95 px-4 py-2.5 text-center text-[11px] font-medium text-char-600 ring-1 ring-char-900/10 backdrop-blur">
                Tap any dish to pick spice &amp; portion
              </p>
            )}
          </div>
        </>
      )}

      {view === 'cart' && (
        <CartView cart={cart} headingRef={headingRef} onBack={() => go('menu')} onQty={changeQty} onPlace={placeOrder} />
      )}

      {view === 'placed' && placed && <PlacedView placed={placed} headingRef={headingRef} onNewOrder={newOrder} />}

      {sheetDish && view === 'menu' && (
        <CustomiseSheet key={sheetDish.id} dish={sheetDish} onClose={closeSheet} onAdd={addDish} />
      )}

      {/* Toast (always mounted so screen readers hear it) */}
      <div aria-live="polite" className="pointer-events-none absolute inset-x-0 bottom-[86px] z-30 flex justify-center px-4">
        {toast && (
          <p
            key={toast.id}
            className="inline-flex animate-slide-in items-center gap-1.5 rounded-full bg-herb-500 px-3 py-1.5 text-[11.5px] font-semibold text-char-950 shadow-lg"
          >
            <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
            {toast.text}
          </p>
        )}
      </div>
    </div>
  )
}

function GroupHeading({ children }) {
  return (
    <h4 className="mb-2 font-mono text-[10px] font-semibold tracking-[0.2em] text-char-500 uppercase">{children}</h4>
  )
}
