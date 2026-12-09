// Building blocks of the dish detail sheet in the DishCustomize demo.

import { ArrowRight, Check, Clock, Flame, Plus, TriangleAlert } from 'lucide-react'
import { ALLERGENS, PORTIONS, formatINR, portionPrice } from '../../../data/menu.js'
import { GuestAppBar } from '../../ui.jsx'
import VegMark from './VegMark.jsx'
import { ALLERGEN_ICONS, SPICE_OPTIONS, allergenLabels, comboDishNames } from './customize.js'

const FOCUS_WITHIN = 'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-tomato-500'

export function DishHeader({ dish }) {
  return (
    <>
      <div className="relative grid h-32 place-items-center rounded-3xl bg-basil-50 ring-1 ring-basil-100">
        <span key={dish.id} className="animate-pop-in text-6xl" aria-hidden="true">
          {dish.emoji}
        </span>
        {dish.popular && (
          <span className="chip absolute top-3 left-3 bg-white px-2.5 text-[11px] text-saffron-700 ring-1 ring-saffron-100">
            <Flame className="size-3" aria-hidden="true" />
            Popular
          </span>
        )}
        <span className="chip absolute top-3 right-3 bg-white px-2.5 text-[11px] text-ink-700 ring-1 ring-line">
          <Clock className="size-3" aria-hidden="true" />
          <span className="mono">{dish.minutes}</span> min
        </span>
      </div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <VegMark veg={dish.veg} />
            <h3 className="font-display text-xl leading-tight font-bold text-ink-900">{dish.name}</h3>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-ink-500">{dish.desc}</p>
        </div>
        <p className="mono shrink-0 pt-0.5 text-sm font-bold text-ink-900">{formatINR(dish.price)}</p>
      </div>
    </>
  )
}

/** Allergen warning — shown above every option so it's seen before anything is added. */
export function AllergenWarning({ dish, extras }) {
  const ids = [...dish.allergens, ...extras.map((e) => e.id)]
  const labels = allergenLabels(ids)
  if (ids.length === 0) {
    return (
      <div className="mt-4 rounded-2xl bg-basil-50 p-3.5 text-[13px] font-bold text-ink-900 ring-1 ring-basil-100">
        No common allergens listed
      </div>
    )
  }
  return (
    <div className="mt-4 rounded-2xl border-l-4 border-saffron-400 bg-saffron-50 p-3.5 ring-1 ring-saffron-200">
      <p className="flex items-start gap-2 text-[13px] leading-snug font-extrabold text-ink-900">
        <TriangleAlert className="mt-px size-4 shrink-0 text-saffron-700" aria-hidden="true" />
        <span>
          <span className="sr-only">Allergen warning: </span>
          Contains {labels.join(' · ')}
        </span>
      </p>
      <ul aria-label="Allergens" className="mt-2.5 flex flex-wrap gap-1.5">
        {ids.map((id) => {
          const Icon = ALLERGEN_ICONS[id]
          return (
            <li key={id} className="chip bg-white px-2.5 text-[11px] font-bold text-saffron-700 ring-1 ring-saffron-200">
              {Icon && <Icon className="size-3.5" aria-hidden="true" />}
              {ALLERGENS[id]}
            </li>
          )
        })}
      </ul>
      {extras.length > 0 && (
        <p className="mt-2 text-[11px] leading-snug text-ink-700">
          The combo adds {extras.map((e) => `${e.label} (${e.from})`).join(', ')}.
        </p>
      )}
      <p className="mt-2 text-[11px] text-ink-500">Severe allergy? Tell your waiter as well.</p>
    </div>
  )
}

export function SpicePicker({ dish, value, onChange, name }) {
  return (
    <fieldset className="mt-5">
      <legend className="text-[13px] font-extrabold text-ink-900">Spice level</legend>
      {dish.spicy ? (
        <div className="mt-2 grid grid-cols-4 gap-1.5">
          {SPICE_OPTIONS.map((o) => (
            <label
              key={o.label}
              className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl bg-white px-1 py-2 text-center ring-1 ring-line-strong transition hover:bg-paper has-[:checked]:bg-tomato-50 has-[:checked]:ring-2 has-[:checked]:ring-tomato-500 ${FOCUS_WITHIN}`}
            >
              <input
                type="radio"
                name={name}
                value={o.label}
                checked={value === o.label}
                onChange={() => onChange(o.label)}
                className="sr-only"
              />
              <span className="flex" aria-hidden="true">
                {SPICE_OPTIONS.map((n) => (
                  <Flame
                    key={n.heat}
                    className={`size-3 ${n.heat <= o.heat ? 'text-tomato-600' : 'text-ink-300'}`}
                    fill={n.heat <= o.heat ? 'currentColor' : 'none'}
                  />
                ))}
              </span>
              <span className="text-[11px] leading-tight font-bold text-ink-900">{o.label}</span>
            </label>
          ))}
        </div>
      ) : (
        <p className="well mt-2 px-3 py-2.5 text-xs text-ink-700">Not a spicy dish, so there’s no spice choice.</p>
      )}
    </fieldset>
  )
}

export function PortionPicker({ dish, value, onChange, name, comboOn }) {
  const locked = !dish.halfOk || comboOn
  return (
    <fieldset className="mt-5">
      <legend className="text-[13px] font-extrabold text-ink-900">Portion</legend>
      {locked ? (
        <div className="well mt-2 flex items-center justify-between gap-3 px-3 py-2.5">
          <span className="text-xs font-bold text-ink-900">{comboOn ? 'Full, as part of the combo' : 'Full only'}</span>
          {!comboOn && <span className="mono text-xs font-bold text-ink-900">{formatINR(dish.price)}</span>}
        </div>
      ) : (
        <div className="mt-2 grid grid-cols-2 gap-1 rounded-2xl bg-paper-2 p-1 ring-1 ring-line">
          {PORTIONS.map((p) => (
            <label
              key={p.id}
              className={`flex cursor-pointer flex-col items-center rounded-xl py-2 transition has-[:checked]:bg-white has-[:checked]:shadow-soft has-[:checked]:ring-1 has-[:checked]:ring-line-strong ${FOCUS_WITHIN}`}
            >
              <input
                type="radio"
                name={name}
                value={p.id}
                checked={value === p.id}
                onChange={() => onChange(p.id)}
                className="sr-only"
              />
              <span className="text-[13px] font-extrabold text-ink-900">{p.label}</span>
              <span className="mono text-[11px] font-semibold text-ink-500">{formatINR(portionPrice(dish, p.id))}</span>
            </label>
          ))}
        </div>
      )}
    </fieldset>
  )
}

export function ComboCard({ dish, deal, on, onToggle }) {
  if (!deal) {
    return (
      <div className="well mt-5 px-3.5 py-3">
        <p className="mono text-[10px] font-bold tracking-widest text-ink-500 uppercase">Combo deals</p>
        <p className="mt-1 text-xs text-ink-700">No combo deal includes {dish.name}.</p>
      </div>
    )
  }
  return (
    <div className={`mt-5 rounded-2xl p-3.5 transition ${on ? 'bg-basil-50 ring-2 ring-basil-500' : 'bg-white ring-1 ring-line-strong'}`}>
      <p className="mono text-[10px] font-bold tracking-widest text-basil-700 uppercase">Make it a combo</p>
      <div className="mt-2 flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-saffron-100 text-xl" aria-hidden="true">
          {deal.emoji}
        </span>
        <div className="min-w-0">
          <p className="text-[13px] font-extrabold text-ink-900">{deal.name}</p>
          <p className="mt-0.5 text-[11px] leading-snug text-ink-500">{comboDishNames(deal).join(' + ')}</p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="mono text-sm font-bold text-ink-900">{formatINR(deal.price)}</span>
        <span className="text-[11px] text-ink-500">
          was <s className="mono">{formatINR(deal.was)}</s>
        </span>
        <span className="ml-auto rounded-full bg-basil-100 px-2 py-0.5 text-[10px] font-bold text-basil-700">
          Save <span className="mono">{formatINR(deal.was - deal.price)}</span>
        </span>
      </div>
      <button
        type="button"
        aria-pressed={on}
        onClick={onToggle}
        className={`mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full py-2 text-xs font-extrabold transition ${
          on ? 'bg-basil-600 text-white hover:bg-basil-700' : 'bg-white text-basil-700 ring-1 ring-basil-500 hover:bg-basil-50'
        }`}
      >
        {on ? <Check className="size-3.5" strokeWidth={3} aria-hidden="true" /> : <Plus className="size-3.5" aria-hidden="true" />}
        Make it a combo
      </button>
    </div>
  )
}

/** Shown over the sheet after "Place order". */
export function OrderSent({ order, tableLabel, headingRef, onNewOrder }) {
  return (
    <div className="absolute inset-0 z-10 flex animate-pop-in flex-col bg-white">
      <GuestAppBar />
      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-5 pt-7 pb-4">
        <div className="text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-basil-600 text-white ring-8 ring-basil-50">
            <Check className="size-8" strokeWidth={3} aria-hidden="true" />
          </span>
          <h3 ref={headingRef} tabIndex={-1} className="mt-5 font-display text-xl font-bold text-ink-900">
            Order sent to the kitchen
          </h3>
          <p className="mono mt-1 text-sm font-bold text-basil-700">
            #{order.no} · {tableLabel}
          </p>
        </div>
        <ul className="well mt-5 divide-y divide-line px-3.5">
          {order.lines.map((l) => (
            <li key={l.key} className="flex items-start gap-2.5 py-2.5">
              <span className="text-lg leading-none" aria-hidden="true">
                {l.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-ink-900">
                  <span className="mono">{l.qty}×</span> {l.name}
                </p>
                {l.detail && <p className="mt-0.5 text-[11px] text-ink-500">{l.detail}</p>}
              </div>
              <span className="mono shrink-0 text-xs font-bold text-ink-900">{formatINR(l.unit * l.qty)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 flex justify-between px-1 text-sm font-extrabold text-ink-900">
          <span>Order total</span>
          <span className="mono">{formatINR(order.total)}</span>
        </p>
        <p className="mt-3 text-center text-[11px] leading-relaxed text-ink-500">Spice, portion and combo choices print on the kitchen ticket.</p>
      </div>
      <div className="border-t border-line p-3">
        <button type="button" onClick={onNewOrder} className="btn-ink w-full px-3 py-2.5 text-xs">
          New order
        </button>
        <a
          href="#tracking"
          className="mt-1.5 flex items-center justify-center gap-1 rounded-full py-1.5 text-xs font-bold text-ink-700 underline-offset-2 transition hover:text-ink-900 hover:underline"
        >
          See how live tracking works
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  )
}
