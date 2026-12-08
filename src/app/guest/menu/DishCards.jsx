// Rows and cards of the menu list. Each one has a full-size "open details" button
// (stretched over the card) plus a separate quick "Add" button on top of it.

import { Check, Plus } from 'lucide-react'
import { formatINR } from '../../../data/menu.js'
import { usePopOnIncrease } from './motion.js'
import { AllergenChips, EmojiTile, Highlight, PopularTag, VegMark } from './parts.jsx'
import { CATEGORY_TILE, COMBO_TILE, comboAllergens, comboDishNames, comboSaving, comboVeg } from './menuData.js'

// The button text sits in the heading; its ::after covers the whole card, so the
// card is one big tap target and keyboard focus draws a ring around the card.
const OPEN_BTN =
  'cursor-pointer text-left after:absolute after:inset-0 after:z-0 focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-tomato-500 focus-visible:after:ring-inset'

function AddButton({ label, onClick, count }) {
  const ref = usePopOnIncrease(count)
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-label={label}
      className="relative z-10 inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-white px-3.5 py-2 text-[13px] font-extrabold text-tomato-700 shadow-soft ring-1 ring-tomato-200 transition hover:bg-tomato-50 active:scale-95"
    >
      <Plus className="size-4" strokeWidth={3} aria-hidden="true" />
      Add
    </button>
  )
}

function InCart({ count }) {
  if (!count) return null
  return (
    <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-basil-700">
      <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
      {count} in your order
    </p>
  )
}

/** One dish in the list. */
export function DishRow({ dish, query = '', inCart = 0, showCategory = false, onOpen, onQuickAdd }) {
  return (
    <li className="relative flex gap-3.5 px-4 py-4 transition-colors hover:bg-paper">
      <EmojiTile emoji={dish.emoji} tone={CATEGORY_TILE[dish.category]} />
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-2">
          <VegMark veg={dish.veg} className="mt-[4px]" />
          <h3 className="min-w-0 text-[15px] leading-snug font-bold text-ink-900">
            <button type="button" onClick={onOpen} aria-haspopup="dialog" className={OPEN_BTN}>
              <Highlight text={dish.name} query={query} />
            </button>
          </h3>
        </div>
        {showCategory && <p className="mono mt-0.5 text-[10px] font-bold tracking-widest text-ink-500 uppercase">{dish.category}</p>}
        <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-ink-500">
          <Highlight text={dish.desc} query={query} />
        </p>
        <AllergenChips ids={dish.allergens} className="mt-2" />
        <div className="mt-2.5 flex items-center gap-2">
          <p className="mono text-[15px] font-bold text-ink-900">{formatINR(dish.price)}</p>
          {dish.popular && <PopularTag />}
          <span className="flex-1" />
          <AddButton label={`Add ${dish.name}`} count={inCart} onClick={onQuickAdd} />
        </div>
        <InCart count={inCart} />
      </div>
    </li>
  )
}

function Saving({ combo }) {
  return (
    <span className="inline-flex items-center rounded-full bg-basil-100 px-2 py-0.5 text-[11px] font-bold text-basil-700">
      Save&nbsp;<span className="mono">{formatINR(comboSaving(combo))}</span>
    </span>
  )
}

/** One combo deal in the list (Combos tab and search results). */
export function ComboRow({ combo, query = '', inCart = 0, onOpen, onQuickAdd }) {
  return (
    <li className="relative flex gap-3.5 px-4 py-4 transition-colors hover:bg-paper">
      <EmojiTile emoji={combo.emoji} tone={COMBO_TILE} />
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-2">
          <VegMark veg={comboVeg(combo)} className="mt-[4px]" />
          <h3 className="min-w-0 text-[15px] leading-snug font-bold text-ink-900">
            <button type="button" onClick={onOpen} aria-haspopup="dialog" className={OPEN_BTN}>
              <Highlight text={combo.name} query={query} />
            </button>
          </h3>
        </div>
        <p className="mt-1 text-[13px] leading-snug text-ink-500">
          <Highlight text={comboDishNames(combo).join(' + ')} query={query} />
        </p>
        <AllergenChips ids={comboAllergens(combo)} className="mt-2" />
        <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="mono text-[15px] font-bold text-ink-900">{formatINR(combo.price)}</p>
          <p className="text-xs text-ink-500">
            <span className="sr-only">Usually </span>
            <s className="mono">{formatINR(combo.was)}</s>
          </p>
          <Saving combo={combo} />
          <span className="flex-1" />
          <AddButton label={`Add ${combo.name}`} count={inCart} onClick={onQuickAdd} />
        </div>
        <InCart count={inCart} />
      </div>
    </li>
  )
}

/** Compact combo card for the horizontal strip at the top of "All". */
export function ComboStripCard({ combo, inCart = 0, onOpen, onQuickAdd }) {
  const dishes = comboDishNames(combo)
  return (
    <li className="relative flex w-[16.5rem] shrink-0 snap-start flex-col rounded-3xl bg-linear-to-br from-saffron-50 to-white p-4 ring-1 ring-saffron-200 transition hover:ring-saffron-400">
      <div className="flex items-start gap-3">
        <EmojiTile emoji={combo.emoji} tone="bg-white ring-saffron-200" size="sm" />
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] leading-snug font-bold text-ink-900">
            <button type="button" onClick={onOpen} aria-haspopup="dialog" className={`${OPEN_BTN} after:rounded-3xl`}>
              {combo.name}
            </button>
          </h3>
          <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-ink-500">{dishes.join(' + ')}</p>
        </div>
      </div>
      <div className="mt-auto flex items-end gap-2 pt-3">
        <div className="min-w-0">
          <p className="flex items-baseline gap-1.5">
            <span className="mono text-[15px] font-bold text-ink-900">{formatINR(combo.price)}</span>
            <span className="text-xs text-ink-500">
              <span className="sr-only">Usually </span>
              <s className="mono">{formatINR(combo.was)}</s>
            </span>
          </p>
          <div className="mt-1">
            <Saving combo={combo} />
          </div>
        </div>
        <span className="flex-1" />
        <AddButton label={`Add ${combo.name}`} count={inCart} onClick={onQuickAdd} />
      </div>
      <InCart count={inCart} />
    </li>
  )
}
