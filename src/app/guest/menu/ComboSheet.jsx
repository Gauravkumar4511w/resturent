// Combo deal details: allergens (with the dish each comes from), what's included,
// the saving, quantity and "Add to order".

import { useState } from 'react'
import { formatINR } from '../../../data/menu.js'
import Sheet from '../../ui/Sheet.jsx'
import { toast } from '../../ui/toast.js'
import { useGuest } from '../guestContext.js'
import { AllergenBox, EmojiTile, QtyStepper, VegMark } from './parts.jsx'
import { COMBO_TILE, addedText, comboAllergenSources, comboAllergens, comboDishes, comboLine, comboQtyInCart, comboSaving, comboVeg } from './menuData.js'

/** Bottom sheet for one combo deal. Mount a fresh one per opening (key) so the quantity resets. */
export default function ComboSheet({ combo, open, onClose }) {
  const g = useGuest()
  const [qty, setQty] = useState(1)
  if (!combo) return null

  const dishes = comboDishes(combo)
  const spicy = dishes.filter((d) => d.spicy)
  const inCart = comboQtyInCart(g.cart, combo.id)

  const add = () => {
    const line = comboLine(combo, qty)
    g.addToCart(line)
    toast(addedText(line), { tone: 'success' })
    onClose()
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={combo.name}
      subtitle={`Combo deal · ${dishes.length} dishes · ${comboVeg(combo) ? 'Vegetarian' : 'Includes non-veg'}`}
      footer={
        <button type="button" onClick={add} className="btn-primary w-full py-3.5 text-[15px]">
          Add to order · <span className="mono">{formatINR(combo.price * qty)}</span>
        </button>
      }
    >
      <AllergenBox ids={comboAllergens(combo)} sources={comboAllergenSources(combo)} />

      <div className="mt-5 flex items-center gap-4">
        <EmojiTile emoji={combo.emoji} tone={COMBO_TILE} size="lg" />
        <div className="min-w-0">
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className="mono text-2xl font-bold text-ink-900">{formatINR(combo.price)}</span>
            <span className="text-sm text-ink-500">
              instead of <s className="mono">{formatINR(combo.was)}</s>
            </span>
          </p>
          <p className="mt-1 inline-flex rounded-full bg-basil-100 px-2.5 py-0.5 text-xs font-bold text-basil-700">
            You save&nbsp;<span className="mono">{formatINR(comboSaving(combo))}</span>
          </p>
          {inCart > 0 && <p className="mt-2 text-xs font-bold text-basil-700">{inCart} already in your order</p>}
        </div>
      </div>

      <h3 className="mt-6 text-sm font-extrabold text-ink-900">What’s included</h3>
      <ul className="well mt-2.5 divide-y divide-line px-3.5">
        {dishes.map((d) => (
          <li key={d.id} className="flex items-center gap-3 py-2.5">
            <span className="text-xl" aria-hidden="true">
              {d.emoji}
            </span>
            <VegMark veg={d.veg} />
            <span className="min-w-0 flex-1 text-sm font-bold text-ink-900">{d.name}</span>
            <span className="text-xs text-ink-500">
              <span className="sr-only">Usually </span>
              <span className="mono">{formatINR(d.price)}</span>
            </span>
          </li>
        ))}
        <li className="flex items-center justify-between py-2.5 text-sm">
          <span className="font-bold text-ink-700">Bought separately</span>
          <s className="mono text-ink-500">{formatINR(combo.was)}</s>
        </li>
      </ul>

      {spicy.length > 0 && (
        <p className="mt-3 text-xs leading-relaxed text-ink-700">
          {spicy.map((d) => d.name).join(' and ')} {spicy.length === 1 ? 'comes' : 'come'} at Medium spice. Want it milder or hotter? Add a note when you place
          the order.
        </p>
      )}

      <div className="mt-6 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-extrabold text-ink-900">Quantity</p>
          <p className="mono text-xs text-ink-500">{formatINR(combo.price)} each</p>
        </div>
        <QtyStepper value={qty} onChange={setQty} label={`Quantity of ${combo.name}`} />
      </div>
    </Sheet>
  )
}
