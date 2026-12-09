// Building blocks of the dish sheet inside the phone (DishCustomize).

import { ArrowRight, Check, Clock, Flame, Plus, TriangleAlert } from 'lucide-react'
import { GuestAppBar, IconTile } from '../../ui/primitives.jsx'
import { TINT3 } from '../../ui/tints.js'
import { ALLERGENS, PORTIONS, byId, formatINR, portionPrice } from '../../../data/menu.js'
import VegMark from '../menu/VegMark.jsx'
import { ALLERGEN_ICONS, SPICE_OPTIONS, allergenLabels, comboDishNames } from './customize.js'

const FOCUS_WITHIN = 'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-tomato-500'

/** Background of each spice segment once "lit" (complete strings for Tailwind). */
const HEAT_BG = {
  1: 'bg-tomato-50',
  2: 'bg-tomato-100',
  3: 'bg-tomato-200',
  4: 'bg-tomato-300',
}

const listWords = (words) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`)

export function DishHero({ dish }) {
  return (
    <div>
      <div className="relative grid h-32 place-items-center overflow-hidden rounded-3xl bg-linear-to-br from-basil-50 via-white to-saffron-50 ring-1 ring-basil-100">
        <span aria-hidden="true" className="absolute bottom-5 h-4 w-24 rounded-[100%] bg-ink-900/15 blur-md" />
        <span key={dish.id} className="relative animate-pop-in text-6xl" aria-hidden="true">
          {dish.emoji}
        </span>
        {dish.popular && (
          <span className="pill absolute top-3 left-3 bg-white px-2.5 text-[11px] font-bold text-saffron-700 shadow-clay ring-1 ring-saffron-200">
            <Flame className="size-3" aria-hidden="true" />
            Popular
          </span>
        )}
        <span className="pill absolute top-3 right-3 bg-white px-2.5 text-[11px] font-bold text-ink-700 shadow-clay ring-1 ring-line">
          <Clock className="size-3" aria-hidden="true" />
          <span className="gmono">{dish.minutes}</span> min
        </span>
      </div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <VegMark veg={dish.veg} />
            <h3 className="text-lg leading-tight font-extrabold tracking-tight text-ink-900">{dish.name}</h3>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-ink-500">{dish.desc}</p>
        </div>
        <p className="gmono shrink-0 pt-0.5 text-sm font-bold text-ink-900">{formatINR(dish.price)}</p>
      </div>
    </div>
  )
}

/** Allergen warning — first thing under the dish, before any option. */
export function AllergenPanel({ dish, extras }) {
  const ids = [...dish.allergens, ...extras.map((e) => e.id)]
  if (ids.length === 0) {
    return (
      <p className="mt-4 flex items-center gap-2 rounded-2xl bg-basil-50 p-3.5 text-[13px] font-bold text-ink-900 ring-1 ring-basil-200">
        <Check className="size-4 text-basil-700" strokeWidth={3} aria-hidden="true" />
        No common allergens listed
      </p>
    )
  }
  return (
    <div className="mt-4 overflow-hidden rounded-2xl bg-saffron-50 ring-1 ring-saffron-200">
      <p className="flex items-center gap-2 bg-saffron-200/70 px-3.5 py-2 text-[12px] font-extrabold text-ink-900">
        <TriangleAlert className="size-4 shrink-0 text-saffron-700" aria-hidden="true" />
        Allergen warning
      </p>
      <div className="p-3.5">
        <ul aria-label="Allergens in this order" className="flex flex-wrap gap-3">
          {ids.map((id) => {
            const Icon = ALLERGEN_ICONS[id]
            return (
              <li key={id} className="flex flex-col items-center gap-1">
                {Icon && <IconTile icon={Icon} tint="saffron" size="sm" />}
                <span className="text-[11px] font-bold text-ink-900">{ALLERGENS[id]}</span>
              </li>
            )
          })}
        </ul>
        <p className="mt-3 text-[11px] leading-snug text-ink-700">
          Contains {listWords(allergenLabels(ids))}.
          {extras.length > 0 && ` The combo adds ${extras.map((e) => `${e.label} (${e.from})`).join(', ')}.`} Severe allergy? Tell your waiter as
          well.
        </p>
      </div>
    </div>
  )
}

/** Spice level as a heat meter: four radio segments that light up to the chosen level. */
export function SpiceChoice({ dish, value, onChange, name }) {
  const heat = SPICE_OPTIONS.find((o) => o.label === value)?.heat ?? 0
  return (
    <fieldset className="mt-5">
      <legend className="text-[13px] font-extrabold text-ink-900">Spice level</legend>
      {dish.spicy ? (
        <div className="mt-2 grid grid-cols-4 gap-1 rounded-2xl bg-canvas-2 p-1 ring-1 ring-line">
          {SPICE_OPTIONS.map((o) => (
            <label
              key={o.label}
              className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl px-0.5 py-2 text-center transition duration-300 has-[:checked]:shadow-clay has-[:checked]:ring-2 has-[:checked]:ring-tomato-600 ${
                o.heat <= heat ? HEAT_BG[o.heat] : 'bg-white/70 hover:bg-white'
              } ${FOCUS_WITHIN}`}
            >
              <input type="radio" name={name} value={o.label} checked={value === o.label} onChange={() => onChange(o.label)} className="sr-only" />
              <span className="flex h-3" aria-hidden="true">
                {Array.from({ length: o.heat }, (_, i) => (
                  <Flame key={i} className="size-3 text-tomato-700" fill="currentColor" />
                ))}
              </span>
              <span className="text-[11px] leading-tight font-bold text-ink-900">{o.label}</span>
            </label>
          ))}
        </div>
      ) : (
        <p className="mt-2 rounded-xl bg-canvas px-3 py-2.5 text-xs text-ink-700 ring-1 ring-line">Not a spicy dish, so there’s no spice choice.</p>
      )}
    </fieldset>
  )
}

/** Half or Full, with each price on the option. */
export function PortionChoice({ dish, value, onChange, name, comboOn }) {
  const locked = !dish.halfOk || comboOn
  return (
    <fieldset className="mt-5">
      <legend className="text-[13px] font-extrabold text-ink-900">Portion</legend>
      {locked ? (
        <p className="mt-2 flex items-center justify-between gap-3 rounded-xl bg-canvas px-3 py-2.5 ring-1 ring-line">
          <span className="text-xs font-bold text-ink-900">{comboOn ? 'Full, as part of the combo' : 'Full only'}</span>
          {!comboOn && <span className="gmono text-xs font-bold text-ink-900">{formatINR(dish.price)}</span>}
        </p>
      ) : (
        <div className="mt-2 grid grid-cols-2 gap-2">
          {PORTIONS.map((p) => (
            <label
              key={p.id}
              className={`flex cursor-pointer items-center gap-3 rounded-2xl bg-white p-2.5 ring-1 ring-line-strong transition hover:bg-canvas has-[:checked]:bg-basil-50 has-[:checked]:shadow-clay has-[:checked]:ring-2 has-[:checked]:ring-basil-600 ${FOCUS_WITHIN}`}
            >
              <input type="radio" name={name} value={p.id} checked={value === p.id} onChange={() => onChange(p.id)} className="sr-only" />
              <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-canvas-2 ring-1 ring-line">
                <span className={`rounded-full bg-linear-to-b from-saffron-200 to-saffron-400 ${p.id === 'half' ? 'size-3.5' : 'size-6'}`} />
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] font-extrabold text-ink-900">{p.label}</span>
                <span className="gmono block text-[11px] font-semibold text-ink-700">{formatINR(portionPrice(dish, p.id))}</span>
              </span>
            </label>
          ))}
        </div>
      )}
    </fieldset>
  )
}

/** The combo deal that includes this dish: its dishes as a deck of cards that fans out when added. */
export function ComboDeck({ dish, deal, on, onToggle }) {
  if (!deal) {
    return (
      <div className="mt-5 rounded-2xl bg-canvas px-3.5 py-3 ring-1 ring-line">
        <p className="gmono text-[10px] font-bold tracking-widest text-ink-500 uppercase">Combo deals</p>
        <p className="mt-1 text-xs text-ink-700">No combo deal includes {dish.name}.</p>
      </div>
    )
  }
  const n = deal.items.length
  return (
    <div className={`mt-5 rounded-2xl p-3.5 transition duration-300 ${on ? 'bg-basil-50 ring-2 ring-basil-600' : 'bg-white shadow-clay ring-1 ring-line'}`}>
      <div className="flex items-center justify-between gap-2">
        <p className="gmono text-[10px] font-bold tracking-widest text-basil-700 uppercase">Combo deal</p>
        {on ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-basil-600 px-2 py-0.5 text-[10px] font-bold text-white">
            <Check className="size-3" strokeWidth={3} aria-hidden="true" />
            Added
          </span>
        ) : (
          <span className="rounded-full bg-basil-100 px-2 py-0.5 text-[10px] font-bold text-basil-700">
            Save <span className="gmono">{formatINR(deal.was - deal.price)}</span>
          </span>
        )}
      </div>

      {/* the combo's dishes as a stacked deck that fans out in 3D */}
      <div
        aria-hidden="true"
        className={`relative mt-3 h-[86px] w-full ${on ? '[--fan:1]' : '[--fan:0.14] hover:[--fan:0.55]'}`}
        style={{ perspective: '520px' }}
      >
        {deal.items.map((id, i) => {
          const off = i - (n - 1) / 2
          const main = id === dish.id
          return (
            <span
              key={id}
              className={`absolute top-1 left-1/2 -ml-[26px] grid h-[70px] w-[52px] place-items-center rounded-xl bg-white text-2xl shadow-[0_12px_18px_-10px_rgb(29_25_21/0.45)] transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${
                main ? 'ring-2 ring-basil-600' : 'ring-1 ring-line'
              }`}
              style={{
                zIndex: main ? 10 : i,
                transform: `translateX(calc(var(--fan) * ${off * 44}px)) translateY(calc(var(--fan) * ${Math.abs(off) * 6}px)) rotateZ(calc(var(--fan) * ${off * 9}deg)) rotateY(calc(var(--fan) * ${off * -16}deg))`,
              }}
            >
              {byId[id].emoji}
            </span>
          )
        })}
      </div>

      <p className="mt-2 text-[13px] font-extrabold text-ink-900">{deal.name}</p>
      <p className="mt-0.5 text-[11px] leading-snug text-ink-700">{comboDishNames(deal).join(' + ')}</p>
      <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
        <span className="gmono text-sm font-bold text-ink-900">{formatINR(deal.price)}</span>
        <span className="text-[11px] text-ink-700">
          was <s className="gmono">{formatINR(deal.was)}</s>
        </span>
      </p>
      <button type="button" aria-pressed={on} onClick={onToggle} className={`btn-sm mt-3 w-full text-xs ${on ? 'btn-clay-ink' : 'btn-clay-light'}`}>
        {on ? <Check className="size-3.5" strokeWidth={3} aria-hidden="true" /> : <Plus className="size-3.5" aria-hidden="true" />}
        Add the combo deal
      </button>
    </div>
  )
}

/** Shown over the sheet after "Place order". */
export function OrderConfirm({ order, tableLabel, headingRef, onNewOrder }) {
  return (
    <div className="absolute inset-0 z-10 flex animate-pop-in flex-col bg-white">
      <GuestAppBar />
      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-4 pt-6 pb-4">
        <div className="text-center">
          <span className={`mx-auto grid size-16 place-items-center rounded-full ${TINT3.basil.tile}`}>
            <Check className="size-8" strokeWidth={3} aria-hidden="true" />
          </span>
          <h3 ref={headingRef} tabIndex={-1} className="mt-5 text-xl font-extrabold tracking-tight text-ink-900">
            Order sent to the kitchen
          </h3>
          <p className="gmono mt-1 text-sm font-bold text-basil-700">
            #{order.no} · {tableLabel}
          </p>
        </div>
        <div className="mt-5 rounded-2xl bg-canvas ring-1 ring-line">
          <p className="gmono border-b border-dashed border-line-strong px-3.5 py-2 text-[10px] font-bold tracking-widest text-ink-500 uppercase">
            Kitchen ticket
          </p>
          <ul className="divide-y divide-line px-3.5">
            {order.lines.map((l) => (
              <li key={l.key} className="flex items-start gap-2.5 py-2.5">
                <span className="text-lg leading-none" aria-hidden="true">
                  {l.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-ink-900">
                    <span className="gmono">{l.qty}×</span> {l.name}
                  </p>
                  {l.detail && <p className="mt-0.5 text-[11px] text-ink-700">{l.detail}</p>}
                </div>
                <span className="gmono shrink-0 text-xs font-bold text-ink-900">{formatINR(l.unit * l.qty)}</span>
              </li>
            ))}
          </ul>
          <p className="flex justify-between border-t border-dashed border-line-strong px-3.5 py-2.5 text-sm font-extrabold text-ink-900">
            <span>Order total</span>
            <span className="gmono">{formatINR(order.total)}</span>
          </p>
        </div>
        <p className="mt-3 text-center text-[11px] leading-relaxed text-ink-700">Spice, portion and combo choices print on the kitchen ticket.</p>
      </div>
      <div className="border-t border-line p-3">
        <button type="button" onClick={onNewOrder} className="btn-clay-ink btn-sm w-full text-xs">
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
