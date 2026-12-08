// Dish details: allergen warning first, then spice, portion, quantity and the
// combo deals that include the dish.

import { useId, useState } from 'react'
import { Clock, Flame, Plus } from 'lucide-react'
import { PORTIONS, formatINR, portionPrice } from '../../../data/menu.js'
import Sheet from '../../ui/Sheet.jsx'
import { toast } from '../../ui/toast.js'
import { useGuest } from '../guestContext.js'
import { AllergenBox, EmojiTile, PopularTag, QtyStepper, VegMark } from './parts.jsx'
import {
  CATEGORY_TILE,
  DEFAULT_SPICE,
  SPICE_OPTIONS,
  addedText,
  allergenText,
  comboDishNames,
  comboExtraAllergens,
  comboLine,
  comboSaving,
  combosWith,
  dishLine,
  dishQtyInCart,
} from './menuData.js'

// Keyboard focus ring for the visually hidden radios' labels.
const FOCUS_WITHIN = 'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-tomato-500'

function SpicePicker({ value, onChange }) {
  const name = useId()
  return (
    <fieldset className="mt-6">
      <legend className="text-sm font-extrabold text-ink-900">Spice level</legend>
      <div className="mt-2.5 grid grid-cols-4 gap-2">
        {SPICE_OPTIONS.map((o) => (
          <label
            key={o.label}
            className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl bg-white px-1 py-2.5 text-center ring-1 ring-line-strong transition hover:bg-paper has-[:checked]:bg-tomato-50 has-[:checked]:ring-2 has-[:checked]:ring-tomato-500 ${FOCUS_WITHIN}`}
          >
            <input type="radio" name={name} value={o.label} checked={value === o.label} onChange={() => onChange(o.label)} className="sr-only" />
            <span className="flex" aria-hidden="true">
              {SPICE_OPTIONS.map((n) => (
                <Flame
                  key={n.heat}
                  className={`size-3.5 ${n.heat <= o.heat ? 'text-tomato-600' : 'text-ink-300'}`}
                  fill={n.heat <= o.heat ? 'currentColor' : 'none'}
                />
              ))}
            </span>
            <span className="text-xs leading-tight font-bold text-ink-900">{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function PortionPicker({ dish, value, onChange }) {
  const name = useId()
  return (
    <fieldset className="mt-6">
      <legend className="text-sm font-extrabold text-ink-900">Portion</legend>
      <div className="mt-2.5 grid grid-cols-2 gap-1 rounded-2xl bg-paper-2 p-1 ring-1 ring-line">
        {PORTIONS.map((p) => (
          <label
            key={p.id}
            className={`flex cursor-pointer flex-col items-center rounded-xl py-2.5 transition hover:bg-white/60 has-[:checked]:bg-white has-[:checked]:shadow-soft has-[:checked]:ring-1 has-[:checked]:ring-line-strong ${FOCUS_WITHIN}`}
          >
            <input type="radio" name={name} value={p.id} checked={value === p.id} onChange={() => onChange(p.id)} className="sr-only" />
            <span className="text-sm font-extrabold text-ink-900">{p.label}</span>
            <span className="mono text-xs font-semibold text-ink-700">{formatINR(portionPrice(dish, p.id))}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function ComboSuggestion({ dish, combo, onAdd }) {
  const extra = comboExtraAllergens(combo, dish)
  return (
    <div className="rounded-2xl bg-white p-3.5 ring-1 ring-basil-200">
      <div className="flex items-start gap-3">
        <EmojiTile emoji={combo.emoji} tone="bg-saffron-100 ring-saffron-200" size="sm" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-extrabold text-ink-900">{combo.name}</p>
          <p className="mt-0.5 text-xs leading-snug text-ink-500">{comboDishNames(combo).join(' + ')}</p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="mono text-sm font-bold text-ink-900">{formatINR(combo.price)}</span>
        <span className="text-xs text-ink-500">
          instead of <s className="mono">{formatINR(combo.was)}</s>
        </span>
        <span className="ml-auto rounded-full bg-basil-100 px-2 py-0.5 text-[11px] font-bold text-basil-700">
          Save <span className="mono">{formatINR(comboSaving(combo))}</span>
        </span>
      </div>
      {extra.length > 0 && (
        <p className="mt-2 text-xs leading-snug text-ink-700">
          <span className="font-bold text-saffron-700">Also contains</span> {extra.map((e) => `${allergenText([e.id])} (${e.from})`).join(', ')}.
        </p>
      )}
      <button
        type="button"
        onClick={onAdd}
        className="mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-white py-2.5 text-sm font-extrabold text-basil-700 ring-1 ring-basil-500 transition hover:bg-basil-50 active:scale-[0.98]"
      >
        <Plus className="size-4" strokeWidth={3} aria-hidden="true" />
        Add the combo · <span className="mono">{formatINR(combo.price)}</span>
      </button>
    </div>
  )
}

/** Bottom sheet for one dish. Mount a fresh one per opening (key) so options reset. */
export default function DishSheet({ dish, open, onClose }) {
  const g = useGuest()
  const [spice, setSpice] = useState(DEFAULT_SPICE)
  const [portionId, setPortionId] = useState('full')
  const [qty, setQty] = useState(1)
  if (!dish) return null

  const line = dishLine(dish, { qty, portionId, spice })
  const total = line.unit * qty
  const combos = combosWith(dish.id)
  const inCart = dishQtyInCart(g.cart, dish.id)

  const add = () => {
    g.addToCart(line)
    toast(addedText(line), { tone: 'success' })
    onClose()
  }
  const addCombo = (combo) => {
    g.addToCart(comboLine(combo))
    toast(`Added ${combo.name}`, { tone: 'success' })
    onClose()
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={dish.name}
      subtitle={`${dish.veg ? 'Vegetarian' : 'Non-vegetarian'} · ${dish.category}`}
      footer={
        <button type="button" onClick={add} className="btn-primary w-full py-3.5 text-[15px]">
          Add to order · <span className="mono">{formatINR(total)}</span>
        </button>
      }
    >
      <AllergenBox ids={dish.allergens} />

      <div className="mt-5 flex gap-4">
        <EmojiTile emoji={dish.emoji} tone={CATEGORY_TILE[dish.category]} size="lg" />
        <div className="min-w-0 flex-1">
          <p className="text-sm leading-relaxed text-ink-700">{dish.desc}</p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-ink-700 ring-1 ring-line-strong">
              <VegMark veg={dish.veg} />
              <span aria-hidden="true">{dish.veg ? 'Veg' : 'Non-veg'}</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-ink-700 ring-1 ring-line-strong">
              <Clock className="size-3" aria-hidden="true" />
              About <span className="mono">{dish.minutes}</span> min
            </span>
            {dish.popular && <PopularTag />}
          </div>
          {inCart > 0 && <p className="mt-2 text-xs font-bold text-basil-700">{inCart} already in your order</p>}
        </div>
      </div>

      {dish.spicy && <SpicePicker value={spice} onChange={setSpice} />}
      {dish.halfOk && <PortionPicker dish={dish} value={portionId} onChange={setPortionId} />}

      <div className="mt-6 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-extrabold text-ink-900">Quantity</p>
          <p className="mono text-xs text-ink-500">{formatINR(line.unit)} each</p>
        </div>
        <QtyStepper value={qty} onChange={setQty} label={`Quantity of ${dish.name}`} />
      </div>

      {combos.length > 0 && (
        <section aria-labelledby={`combo-${dish.id}`} className="mt-6 rounded-3xl bg-basil-50 p-3 ring-1 ring-basil-100">
          <h3 id={`combo-${dish.id}`} className="px-1 pt-0.5 text-sm font-extrabold text-basil-700">
            Make it a combo
          </h3>
          <p className="px-1 pt-0.5 pb-2.5 text-xs text-ink-700">
            {combos.length === 1 ? 'This deal includes' : 'These deals include'} {dish.name}.{dish.spicy ? ' Combo dishes come at Medium spice.' : ''}
          </p>
          <div className="space-y-2">
            {combos.map((c) => (
              <ComboSuggestion key={c.id} dish={dish} combo={c} onAdd={() => addCombo(c)} />
            ))}
          </div>
        </section>
      )}
    </Sheet>
  )
}
