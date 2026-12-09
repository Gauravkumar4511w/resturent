// Dish details bottom sheet: allergen warning, spice level, Half/Full, quantity, notes → Add.
import { useState } from 'react'
import { ShieldAlert, ShoppingBag } from 'lucide-react'
import { ALLERGENS, SPICE_LEVELS, formatINR, portionPrice } from '../../store/selectors.js'
import { toast } from '../../ui/toast.js'
import { Button, Pill, Segmented, Sheet, Stepper, TextField, VegMark } from '../../ui/kit.jsx'
import { cx } from '../../ui/tints.js'
import { addToCart, openCart } from '../cart/useCart.js'
import { isNewDish } from './menuView.js'

function Field({ label, children }) {
  return (
    <div className="mt-5">
      <p className="mb-2 text-[13px] font-bold text-ink-800">{label}</p>
      {children}
    </div>
  )
}

const CHILIES = { Mild: '🌶️', Medium: '🌶️🌶️', Hot: '🌶️🌶️🌶️', 'Extra hot': '🔥🔥' }

function SpicePicker({ value, onChange }) {
  return (
    <div role="radiogroup" aria-label="Spice level" className="grid grid-cols-4 gap-2">
      {SPICE_LEVELS.map((l) => {
        const on = l === value
        return (
          <button
            key={l}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(l)}
            className={cx('flex h-16 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl px-1 transition active:scale-95', on ? 'bg-tomato-50 text-tomato-800 ring-2 ring-tomato-500' : 'bg-white text-ink-700 ring-1 ring-line-strong hover:bg-canvas-2')}
          >
            <span className="text-[12px] leading-none" aria-hidden="true">
              {CHILIES[l] ?? '🌶️'}
            </span>
            <span className="text-[12.5px] leading-none font-bold whitespace-nowrap">{l}</span>
          </button>
        )
      })}
    </div>
  )
}

export default function DishSheet({ s, dishId, onClose }) {
  const dish = s.menu.items[dishId]
  const [spice, setSpice] = useState('Medium')
  const [portion, setPortion] = useState('Full')
  const [qty, setQty] = useState(1)
  const [note, setNote] = useState('')

  const gone = !dish || dish.archived
  const ok = !gone && dish.available
  const usePortion = dish?.halfOk ? portion : 'Full'
  const unit = gone ? 0 : portionPrice(dish, usePortion)

  const add = () => {
    if (!ok) return
    addToCart({ kind: 'dish', dishId, qty, portion: usePortion, ...(dish.spicy ? { spice } : {}), note })
    toast(`Added ${qty > 1 ? `${qty} × ` : ''}${dish.name}`, { tone: 'success', action: { label: 'View cart', onClick: openCart } })
    onClose()
  }

  if (gone) {
    return (
      <Sheet open onClose={onClose} title="Dish unavailable">
        <p className="py-4 text-[15px] text-ink-700" role="status">
          This dish was just taken off the menu by the restaurant. Have a look at something else!
        </p>
      </Sheet>
    )
  }

  const allergens = dish.allergens.map((a) => ALLERGENS[a] ?? a)

  return (
    <Sheet
      open
      onClose={onClose}
      title={dish.name}
      footer={
        <Button block size="lg" icon={ShoppingBag} disabled={!ok} onClick={add}>
          {ok ? `Add · ${formatINR(unit * qty)}` : 'Sold out tonight'}
        </Button>
      }
    >
      <div className={cx('grid h-36 place-items-center rounded-3xl bg-linear-to-b from-[#fff5ef] to-[#ffe4d8] text-[72px] ring-1 ring-tomato-100', !ok && 'opacity-60 grayscale')} aria-hidden="true">
        {dish.emoji}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <VegMark veg={dish.veg} />
        <span className="text-[13px] font-semibold text-ink-700">{dish.veg ? 'Vegetarian' : 'Non-vegetarian'}</span>
        {dish.popular && <Pill tint="saffron">Popular</Pill>}
        {isNewDish(dish) && <Pill tint="plum">New tonight</Pill>}
        {!ok && <Pill tint="tomato">Sold out</Pill>}
      </div>
      {dish.desc && <p className="mt-2 text-[15px] leading-relaxed text-ink-700">{dish.desc}</p>}
      <p className="mt-2 font-gmono text-[18px] font-bold text-ink-900">
        {formatINR(dish.price)}
        {dish.halfOk && <span className="ml-2 font-geist text-[13px] font-semibold text-ink-500">Half {formatINR(portionPrice(dish, 'Half'))}</span>}
      </p>

      {allergens.length > 0 && (
        <div className="mt-4 flex gap-3 rounded-2xl bg-saffron-50 p-3.5 ring-1 ring-saffron-200" role="note">
          <ShieldAlert className="mt-0.5 size-5 shrink-0 text-saffron-700" aria-hidden="true" />
          <div>
            <p className="text-[14px] font-bold text-ink-900">Contains {allergens.join(', ')}</p>
            <p className="mt-0.5 text-[13px] leading-snug text-ink-700">Allergic to anything? Tell your waiter before you order.</p>
          </div>
        </div>
      )}

      {ok && (
        <>
          {dish.spicy && (
            <Field label="Spice level">
              <SpicePicker value={spice} onChange={setSpice} />
            </Field>
          )}
          {dish.halfOk && (
            <Field label="Portion">
              <Segmented
                label="Portion"
                value={portion}
                onChange={setPortion}
                options={[
                  { id: 'Half', label: `Half · ${formatINR(portionPrice(dish, 'Half'))}` },
                  { id: 'Full', label: `Full · ${formatINR(dish.price)}` },
                ]}
              />
            </Field>
          )}
          <Field label="Quantity">
            <div className="flex items-center justify-between gap-3">
              <Stepper value={qty} onChange={setQty} min={1} max={20} label={`Quantity of ${dish.name}`} />
              <span className="font-gmono text-[15px] font-bold text-ink-700" aria-live="polite">
                {qty} × {formatINR(unit)}
              </span>
            </div>
          </Field>
          <TextField className="mt-5" label="Notes for the kitchen (optional)" placeholder="e.g. no onion, less oil" value={note} onChange={(e) => setNote(e.target.value)} maxLength={80} />
        </>
      )}
    </Sheet>
  )
}
