// Form pieces for the dish editor: emoji picker, category picker, allergen chips.
import { useId } from 'react'
import { ChevronDown } from 'lucide-react'
import { Chip, TextField } from '../../ui/kit.jsx'
import { cx } from '../../ui/tints.js'
import { ALLERGENS } from '../../store/selectors.js'
import { FOOD_EMOJI, NEW_CATEGORY } from '../lib/dish.js'

export function FieldLabel({ children, id, as: Tag = 'p' }) {
  return (
    <Tag id={id} className="mb-1.5 block text-[13px] font-bold text-ink-800">
      {children}
    </Tag>
  )
}

/** Grid of food emoji as a radio group. */
export function EmojiPicker({ value, onChange }) {
  const id = useId()
  return (
    <div>
      <FieldLabel id={id}>Picture</FieldLabel>
      <div role="radiogroup" aria-labelledby={id} className="grid grid-cols-8 gap-1.5 rounded-2xl bg-white p-2 ring-1 ring-line-strong">
        {FOOD_EMOJI.map((e) => {
          const on = e === value
          return (
            <button
              key={e}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={`Emoji ${e}`}
              onClick={() => onChange(e)}
              className={cx('grid aspect-square min-h-9 cursor-pointer place-items-center rounded-xl text-[22px] transition active:scale-90', on ? 'bg-tomato-100 ring-2 ring-tomato-500' : 'hover:bg-canvas-2')}
            >
              <span aria-hidden="true">{e}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** Pick an existing category, or choose “New category…” and type one. */
export function CategoryPicker({ categories, value, newValue, onChange, onNewChange, error }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-bold text-ink-800">
        Category
      </label>
      <div className={cx('relative rounded-2xl bg-white ring-1 transition focus-within:ring-2 focus-within:ring-tomato-500', error && value !== NEW_CATEGORY ? 'ring-tomato-500' : 'ring-line-strong')}>
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="w-full cursor-pointer appearance-none bg-transparent py-3 pr-10 pl-3.5 text-[15px] text-ink-900 outline-none">
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
          <option value={NEW_CATEGORY}>+ New category…</option>
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-ink-500" aria-hidden="true" />
      </div>
      {value === NEW_CATEGORY && <TextField className="mt-2" label="New category name" placeholder="e.g. South Indian" value={newValue} onChange={(e) => onNewChange(e.target.value)} error={error} maxLength={30} autoFocus />}
      {error && value !== NEW_CATEGORY && <p className="mt-1.5 text-[12.5px] font-semibold text-tomato-700">{error}</p>}
    </div>
  )
}

/** Allergen toggle chips. */
export function AllergenChips({ value, onChange }) {
  const id = useId()
  const toggle = (a) => onChange(value.includes(a) ? value.filter((x) => x !== a) : [...value, a])
  return (
    <div>
      <FieldLabel id={id}>Allergens</FieldLabel>
      <div role="group" aria-labelledby={id} className="flex flex-wrap gap-2">
        {Object.entries(ALLERGENS).map(([key, label]) => (
          <Chip key={key} selected={value.includes(key)} onClick={() => toggle(key)}>
            {label}
          </Chip>
        ))}
      </div>
      <p className="mt-1.5 text-[12.5px] text-ink-500">{value.length ? 'Diners see these on the dish.' : 'None — tap any the dish contains.'}</p>
    </div>
  )
}
