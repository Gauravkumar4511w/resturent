// One dish in the menu list, plus the Popular strip card and allergen pills.
import { Flame, Plus } from 'lucide-react'
import { ALLERGENS, formatINR, portionPrice } from '../../store/selectors.js'
import { Pill, VegMark } from '../../ui/kit.jsx'
import { cx } from '../../ui/tints.js'
import { isNewDish } from './menuView.js'

export function AllergenPills({ allergens, className = '' }) {
  if (!allergens?.length) return null
  return (
    <span className={cx('flex flex-wrap gap-1', className)}>
      <span className="sr-only">Contains: </span>
      {allergens.map((a, i) => (
        <span key={a} className="rounded-full bg-canvas-2 px-2 py-0.5 text-[11px] font-semibold text-ink-700 ring-1 ring-line">
          {ALLERGENS[a] ?? a}
          {i < allergens.length - 1 && <span className="sr-only">, </span>}
        </span>
      ))}
    </span>
  )
}

function AddButton({ dish, inCart, onAdd }) {
  if (!dish.available) return <Pill tint="neutral">Sold out</Pill>
  return (
    <button
      type="button"
      onClick={() => onAdd(dish)}
      aria-label={inCart ? `Add another ${dish.name} (${inCart} in cart)` : `Add ${dish.name}`}
      className="relative grid size-11 cursor-pointer place-items-center rounded-2xl bg-linear-to-b from-tomato-500 to-tomato-700 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_3px_0_var(--color-tomato-800)] transition active:translate-y-0.5"
    >
      <Plus className="size-5" strokeWidth={2.6} aria-hidden="true" />
      {inCart > 0 && (
        <span className="absolute -top-1.5 -right-1.5 grid min-w-5 place-items-center rounded-full bg-ink-900 px-1 text-[11px] leading-5 font-bold text-white ring-2 ring-canvas" aria-hidden="true">
          {inCart}
        </span>
      )}
    </button>
  )
}

export function DishRow({ dish, inCart = 0, onOpen, onAdd }) {
  const off = !dish.available
  return (
    <li className="flex items-start gap-2 rounded-3xl bg-white p-3 shadow-clay ring-1 ring-line/70">
      <button type="button" onClick={() => onOpen(dish.id)} className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 rounded-2xl text-left">
        <span className={cx('grid size-16 shrink-0 place-items-center rounded-2xl bg-canvas-2 text-[34px] ring-1 ring-line', off && 'opacity-50 grayscale')} aria-hidden="true">
          {dish.emoji}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <VegMark veg={dish.veg} />
            <span className={cx('truncate text-[15.5px] font-bold tracking-[-0.01em]', off ? 'text-ink-500' : 'text-ink-900')}>{dish.name}</span>
          </span>
          {(dish.popular || isNewDish(dish) || dish.spicy) && (
            <span className="mt-1 flex flex-wrap items-center gap-1">
              {dish.popular && <Pill tint="saffron">Popular</Pill>}
              {isNewDish(dish) && <Pill tint="plum">New</Pill>}
              {dish.spicy && (
                <span className="inline-flex items-center gap-0.5 text-[11.5px] font-semibold text-tomato-700">
                  <Flame className="size-3.5" aria-hidden="true" />
                  Spicy
                </span>
              )}
            </span>
          )}
          {dish.desc && <span className="mt-1 line-clamp-2 block text-[13px] leading-snug text-ink-500">{dish.desc}</span>}
          <AllergenPills allergens={dish.allergens} className="mt-1.5" />
          <span className="mt-1.5 flex items-baseline gap-2">
            <span className={cx('font-gmono text-[15px] font-bold', off ? 'text-ink-500 line-through' : 'text-ink-900')}>{formatINR(dish.price)}</span>
            {dish.halfOk && !off && <span className="text-[12px] text-ink-500">Half {formatINR(portionPrice(dish, 'Half'))}</span>}
            {off && <span className="text-[12.5px] font-semibold text-tomato-700">Sold out tonight</span>}
          </span>
        </span>
      </button>
      <div className="flex shrink-0 flex-col items-end pt-1">
        <AddButton dish={dish} inCart={inCart} onAdd={onAdd} />
      </div>
    </li>
  )
}

export function PopularCard({ dish, onOpen }) {
  const off = !dish.available
  return (
    <li className="w-[148px] shrink-0">
      <button type="button" onClick={() => onOpen(dish.id)} className="block w-full cursor-pointer rounded-3xl bg-white p-3 text-left shadow-clay ring-1 ring-line/70 transition active:scale-[0.98]">
        <span className={cx('grid h-20 place-items-center rounded-2xl bg-linear-to-b from-saffron-50 to-saffron-100 text-[40px]', off && 'opacity-50 grayscale')} aria-hidden="true">
          {dish.emoji}
        </span>
        <span className="mt-2 flex items-center gap-1.5">
          <VegMark veg={dish.veg} />
          <span className="truncate text-[14px] font-bold text-ink-900">{dish.name}</span>
        </span>
        <span className="mt-1 block font-gmono text-[13.5px] font-bold text-ink-700">{off ? 'Sold out' : formatINR(dish.price)}</span>
      </button>
    </li>
  )
}
