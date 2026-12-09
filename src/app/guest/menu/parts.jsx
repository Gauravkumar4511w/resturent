// Small building blocks shared by the menu list, the dish / combo sheets and the cart.

import { Flame, Minus, Plus, ShieldCheck, TriangleAlert } from 'lucide-react'
import { ALLERGENS } from '../../../data/menu.js'
import { ALLERGEN_ICONS, MAX_QTY, allergenText, sortAllergens, splitMatches } from './menuData.js'

/** Indian-menu veg / non-veg mark: dot in a square (veg) or triangle in a square (non-veg). */
export function VegMark({ veg, className = '' }) {
  return (
    <span
      title={veg ? 'Vegetarian' : 'Non-vegetarian'}
      className={`inline-grid size-3.5 shrink-0 place-items-center rounded-[3px] border-[1.5px] bg-white ${veg ? 'border-basil-600' : 'border-tomato-700'} ${className}`}
    >
      {veg ? (
        <span className="size-1.5 rounded-full bg-basil-600" aria-hidden="true" />
      ) : (
        <span className="size-0 border-x-[3.5px] border-b-[6px] border-x-transparent border-b-tomato-700" aria-hidden="true" />
      )}
      <span className="sr-only">{veg ? 'Vegetarian' : 'Non-vegetarian'}</span>
    </span>
  )
}

/** Wraps the parts of `text` that match the search in <mark>. */
export function Highlight({ text, query }) {
  return splitMatches(text, query).map((p, i) =>
    p.hit ? (
      <mark key={i} className="rounded-[3px] bg-saffron-200 px-px text-ink-900">
        {p.text}
      </mark>
    ) : (
      <span key={i}>{p.text}</span>
    ),
  )
}

export function PopularTag() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-tomato-50 px-2 py-0.5 text-[11px] font-bold text-tomato-700 ring-1 ring-tomato-100">
      <Flame className="size-3" aria-hidden="true" />
      Popular
    </span>
  )
}

/** Warning-styled allergen chips for list rows: ⚠ [Dairy] [Nuts]. */
export function AllergenChips({ ids, className = '' }) {
  const list = sortAllergens(ids)
  if (!list.length) return null
  return (
    <div className={`flex items-start gap-1 ${className}`}>
      <TriangleAlert className="mt-[3px] size-3.5 shrink-0 text-saffron-700" aria-hidden="true" />
      <ul aria-label="Contains" className="flex min-w-0 flex-wrap gap-1">
        {list.map((id) => {
          const Icon = ALLERGEN_ICONS[id]
          return (
            <li
              key={id}
              className="inline-flex items-center gap-1 rounded-full bg-saffron-50 px-2 py-0.5 text-[11px] font-bold text-saffron-700 ring-1 ring-saffron-200"
            >
              {Icon && <Icon className="size-3" aria-hidden="true" />}
              {ALLERGENS[id]}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/**
 * The allergen warning at the top of the dish / combo sheet.
 * `sources` (optional): { allergenId: 'Dish A, Dish B' } — shows which dish brings it.
 */
export function AllergenBox({ ids, sources, note }) {
  const list = sortAllergens(ids)
  if (!list.length) {
    return (
      <div className="flex items-start gap-2.5 rounded-2xl bg-basil-50 p-3.5 ring-1 ring-basil-200">
        <ShieldCheck className="mt-px size-4 shrink-0 text-basil-700" aria-hidden="true" />
        <p className="text-[13px] leading-snug text-ink-700">
          <span className="font-extrabold text-ink-900">No common allergens listed.</span> Severe allergy? Tell your waiter as well.
        </p>
      </div>
    )
  }
  return (
    <div className="rounded-2xl border-l-4 border-saffron-400 bg-saffron-50 p-3.5 ring-1 ring-saffron-200">
      <p className="flex items-start gap-2 text-sm leading-snug font-extrabold text-ink-900">
        <TriangleAlert className="mt-px size-4 shrink-0 text-saffron-700" aria-hidden="true" />
        <span>
          <span className="sr-only">Allergen warning: </span>
          Contains {allergenText(list)}
        </span>
      </p>
      <ul aria-label="Allergens" className={`mt-2.5 ${sources ? 'space-y-1.5' : 'flex flex-wrap gap-1.5'}`}>
        {list.map((id) => {
          const Icon = ALLERGEN_ICONS[id]
          const chip = (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-saffron-700 ring-1 ring-saffron-200">
              {Icon && <Icon className="size-3.5" aria-hidden="true" />}
              {ALLERGENS[id]}
            </span>
          )
          return sources ? (
            <li key={id} className="flex items-start gap-2">
              {chip}
              <span className="min-w-0 pt-1 text-xs leading-snug text-ink-700">
                <span className="sr-only">from </span>
                {sources[id]}
              </span>
            </li>
          ) : (
            <li key={id} className="flex">
              {chip}
            </li>
          )
        })}
      </ul>
      <p className="mt-2.5 text-xs text-ink-700">{note ?? 'Severe allergy? Tell your waiter as well.'}</p>
    </div>
  )
}

/**
 * − qty + stepper. `label` names the group for screen readers ("Quantity of Butter Chicken").
 * size: 'lg' (sheets) | 'sm' (cart rows)
 */
export function QtyStepper({ value, onChange, label, min = 1, max = MAX_QTY, size = 'lg' }) {
  // Buttons carry the item name too ("Increase quantity of Butter Chicken"), so a list of buttons
  // or a voice command can tell one cart row's stepper from another's.
  const what = label ? label.charAt(0).toLowerCase() + label.slice(1) : 'quantity'
  const btn =
    size === 'lg'
      ? 'size-11 text-ink-900 hover:bg-paper-2 disabled:text-ink-300 disabled:hover:bg-transparent'
      : 'size-9 text-ink-900 hover:bg-paper-2 disabled:text-ink-300 disabled:hover:bg-transparent'
  return (
    <div role="group" aria-label={label} className="inline-flex items-center rounded-full bg-white ring-1 ring-line-strong">
      <button
        type="button"
        aria-label={`Decrease ${what}`}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className={`grid cursor-pointer place-items-center rounded-full transition disabled:cursor-not-allowed ${btn}`}
      >
        <Minus className="size-4" strokeWidth={2.5} aria-hidden="true" />
      </button>
      <output aria-live="polite" className={`mono text-center font-extrabold text-ink-900 ${size === 'lg' ? 'w-9 text-base' : 'w-7 text-sm'}`}>
        {value}
      </output>
      <button
        type="button"
        aria-label={`Increase ${what}`}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className={`grid cursor-pointer place-items-center rounded-full transition disabled:cursor-not-allowed ${btn}`}
      >
        <Plus className="size-4" strokeWidth={2.5} aria-hidden="true" />
      </button>
    </div>
  )
}

/** Big decorative emoji tile. `tone` is a full class string (CATEGORY_TILE / COMBO_TILE). */
export function EmojiTile({ emoji, tone, size = 'md' }) {
  const s = size === 'lg' ? 'size-20 rounded-3xl text-5xl' : size === 'sm' ? 'size-12 rounded-2xl text-2xl' : 'size-[4.5rem] rounded-2xl text-4xl'
  return (
    <span className={`grid shrink-0 place-items-center ring-1 ${s} ${tone}`} aria-hidden="true">
      {emoji}
    </span>
  )
}
