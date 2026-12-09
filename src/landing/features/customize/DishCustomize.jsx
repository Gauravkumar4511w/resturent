// 03 · Dish info & customization (D3.1–D3.5).
// Pick a dish; the sheet in the 3D phone shows allergens first, then spice, Half/Full
// (price updates live) and the combo deal (its dishes fan out as a 3D deck). Add to
// the order, then place it. Beside the phone, an exploded 3D stack shows every choice
// as a layer of the kitchen ticket, and presses flat when the line is added.

import { useEffect, useId, useRef, useState } from 'react'
import {
  ArrowRight,
  BadgePercent,
  ChefHat,
  Flame,
  Minus,
  Plus,
  Scale,
  ShoppingBag,
  TriangleAlert,
  UtensilsCrossed,
} from 'lucide-react'
import { FeatureBlock, FloatCard, GuestAppBar, Phone3D, Tilt } from '../../ui/primitives.jsx'
import { PORTIONS, byId, formatINR } from '../../../data/menu.js'
import { TABLE } from '../../../data/table.js'
import { prefersReducedMotion, useCountUp, usePop } from '../../../lib/motion.js'
import StepTrack from '../qr/StepTrack.jsx'
import LayerStack from './LayerStack.jsx'
import { AllergenPanel, ComboDeck, DishHero, OrderConfirm, PortionChoice, SpiceChoice } from './SheetParts.jsx'
import {
  CUSTOM_DISHES,
  CUSTOM_STEPS,
  DEFAULT_SPICE,
  FIRST_ORDER_NO,
  MAX_QTY,
  addLine,
  allergenLabels,
  cartCount,
  cartTotal,
  comboExtraAllergens,
  comboFor,
  itemsLabel,
  makeLine,
} from './customize.js'

const POINTS = [
  {
    icon: TriangleAlert,
    title: 'Allergens, flagged first',
    text: 'Dairy, nuts, gluten and the rest sit at the top of every dish, before any option.',
  },
  {
    icon: Flame,
    title: 'Spice from Mild to Extra hot',
    text: 'The choice prints on the kitchen ticket, so nobody has to remember it.',
  },
  {
    icon: Scale,
    title: 'Half or Full',
    text: 'A Half portion costs 60% of Full, and the price changes as you switch.',
  },
  {
    icon: BadgePercent,
    title: 'Combos that save',
    text: 'When a deal includes the dish, it shows up with the saving and what’s in it.',
  },
]

// Floating callouts sit beside the phone (never over its screen; only where the stage has room)
// and step aside while the visitor uses it.
const FLOAT_FADE = 'transition-opacity duration-300 group-hover/phone:opacity-0 group-focus-within/phone:opacity-0'

const FOCUS_WITHIN = 'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-tomato-500'
const STEPPER_BTN =
  'grid size-7 cursor-pointer place-items-center rounded-full bg-white text-ink-900 shadow-clay ring-1 ring-line transition hover:bg-canvas aria-disabled:cursor-not-allowed aria-disabled:opacity-40'

function CustomizeDemo() {
  const uid = useId()
  const [dishId, setDishId] = useState('butter-chicken')
  const [spice, setSpice] = useState(DEFAULT_SPICE)
  const [portion, setPortion] = useState('full')
  const [qty, setQty] = useState(1)
  const [combo, setCombo] = useState(false)
  const [touched, setTouched] = useState(false)
  const [cart, setCart] = useState([])
  const [placed, setPlaced] = useState(null) // { no, lines, total }
  const [nextNo, setNextNo] = useState(FIRST_ORDER_NO)
  const [announcement, setAnnouncement] = useState('')
  const [lift, setLift] = useState(null) // { id, n } — layer that just changed
  const [pressed, setPressed] = useState(0) // bumps on every add → stack presses flat briefly
  const [flatNow, setFlatNow] = useState(false)

  const sheetRef = useRef(null)
  const sentHeadingRef = useRef(null)
  const addRef = useRef(null)
  const restoreFocus = useRef(false)

  const dish = byId[dishId]
  const deal = comboFor(dishId)
  const comboOn = combo && !!deal
  const line = makeLine(dish, { spice, portion, qty, combo: comboOn })
  const lineTotal = line.unit * qty
  const shownTotal = useCountUp(lineTotal, 450)
  const extras = comboOn ? comboExtraAllergens(deal, dish) : []
  const allergenIds = [...dish.allergens, ...extras.map((e) => e.id)]
  const count = cartCount(cart)
  const total = cartTotal(cart)
  const countRef = usePop(count)

  // Lifted layer drops back after a moment.
  useEffect(() => {
    if (!lift) return
    const t = setTimeout(() => setLift(null), 750)
    return () => clearTimeout(t)
  }, [lift])

  // After "Add", the stack presses flat for a beat, then springs back.
  useEffect(() => {
    if (!pressed) return
    const t = setTimeout(() => setFlatNow(false), 900)
    return () => clearTimeout(t)
  }, [pressed])

  // Keep keyboard focus in place when the confirmation opens and closes.
  useEffect(() => {
    if (placed) {
      sentHeadingRef.current?.focus({ preventScroll: true })
      restoreFocus.current = true
    } else if (restoreFocus.current) {
      restoreFocus.current = false
      addRef.current?.focus({ preventScroll: true })
    }
  }, [placed])

  // Lift the changed layer out of the 3D stack (a still stack under reduced motion).
  const bump = (id) => {
    if (!prefersReducedMotion()) setLift((l) => ({ id, n: (l?.n ?? 0) + 1 }))
  }
  const choose = (id, fn) => (v) => {
    fn(v)
    setTouched(true)
    bump(id)
  }

  const resetOptions = () => {
    setSpice(DEFAULT_SPICE)
    setPortion('full')
    setQty(1)
    setCombo(false)
    setTouched(false)
  }

  const pickDish = (id) => {
    const d = byId[id]
    setDishId(id)
    resetOptions()
    bump('dish')
    if (placed) {
      restoreFocus.current = false // the visitor is on the dish choices; leave focus there
      setPlaced(null)
    }
    sheetRef.current?.scrollTo({ top: 0 })
    setAnnouncement(
      `Showing ${d.name}. ${d.allergens.length ? `Allergen warning: contains ${allergenLabels(d.allergens).join(', ')}.` : 'No common allergens listed.'}`,
    )
  }

  const toggleCombo = () => {
    const on = !comboOn
    setCombo(on)
    setTouched(true)
    bump('combo')
    if (on) {
      const ex = comboExtraAllergens(deal, dish)
      setAnnouncement(
        `${deal.name} added for ${formatINR(deal.price)}.${ex.length ? ` It also contains ${ex.map((e) => e.label).join(', ')}.` : ''}`,
      )
    } else {
      setAnnouncement(`Combo removed. Back to ${dish.name} on its own.`)
    }
  }

  const add = () => {
    const next = addLine(cart, line)
    setCart(next)
    setTouched(true)
    if (!prefersReducedMotion()) {
      setFlatNow(true)
      setPressed((p) => p + 1)
    }
    setAnnouncement(
      `Added ${qty} × ${line.name}${line.detail ? ` (${line.detail})` : ''}. ${itemsLabel(cartCount(next))}, ${formatINR(cartTotal(next))}. Not sent to the kitchen yet.`,
    )
  }

  const place = () => {
    setPlaced({ no: nextNo, lines: cart, total })
    setNextNo((n) => n + 1)
    setCart([])
    setAnnouncement(`Order #${nextNo} sent to the kitchen for ${TABLE.label}.`)
  }

  const newOrder = () => {
    setPlaced(null)
    resetOptions()
    setAnnouncement('Ready for a new order.')
  }

  const portionLabel = PORTIONS.find((p) => p.id === portion)?.label ?? 'Full'
  const layers = [
    { id: 'dish', icon: UtensilsCrossed, kicker: 'Dish', value: dish.name, tone: 'dish' },
    {
      id: 'allergens',
      icon: TriangleAlert,
      kicker: 'Allergens',
      value: allergenIds.length ? allergenLabels(allergenIds).join(' · ') : 'None listed',
      tone: 'allergens',
    },
    { id: 'spice', icon: Flame, kicker: 'Spice', value: dish.spicy ? spice : 'Not spicy', tone: 'spice' },
    {
      id: 'portion',
      icon: Scale,
      kicker: 'Portion',
      value: comboOn ? 'Full · in the combo' : dish.halfOk ? `${portionLabel} · ${formatINR(line.unit)}` : 'Full only',
      tone: 'portion',
    },
    {
      id: 'combo',
      icon: BadgePercent,
      kicker: 'Combo',
      value: comboOn ? deal.name : deal ? 'Not added' : 'None for this dish',
      tone: comboOn ? 'combo' : 'ghost',
    },
  ]
  const tag = placed
    ? { text: `Sent to the kitchen · #${placed.no}`, tone: 'sent' }
    : flatNow
      ? { text: `Added to the order · ${itemsLabel(count)}`, tone: 'added' }
      : null

  const step = placed ? 3 : count > 0 ? 2 : touched ? 1 : 0

  return (
    <div className="@container">
      {/* dish picker */}
      <fieldset className="mx-auto mb-10 max-w-3xl">
        <legend className="sr-only">Choose a dish to customize</legend>
        <div className="flex flex-wrap justify-center gap-2.5">
          {CUSTOM_DISHES.map((d) => (
            <label
              key={d.id}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full bg-white py-1.5 pr-4 pl-1.5 text-sm font-bold text-ink-800 shadow-clay ring-1 ring-line transition hover:-translate-y-0.5 has-[:checked]:bg-ink-900 has-[:checked]:text-white has-[:checked]:shadow-[0_4px_0_#000] has-[:checked]:ring-ink-900 ${FOCUS_WITHIN}`}
            >
              <input type="radio" name={`${uid}-dish`} value={d.id} checked={d.id === dishId} onChange={() => pickDish(d.id)} className="sr-only" />
              <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-canvas-2 text-lg">
                {d.emoji}
              </span>
              {d.name}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid items-center gap-10 @min-[46rem]:grid-cols-[minmax(0,380px)_minmax(0,1fr)] @min-[64rem]:grid-cols-[minmax(0,560px)_minmax(0,1fr)]">
        {/* the phone */}
        <div className="relative mx-auto w-full max-w-[330px] @min-[64rem]:mr-0">
          <Tilt restX={4} restY={12} max={6} className="group/phone relative">
            <Phone3D tilt={false} className="transform-3d" label={`Dish options for ${dish.name} on a phone`} screenClassName="h-[640px]">
              <div className="relative flex h-full flex-col bg-white">
                <div inert={!!placed} aria-hidden={placed ? true : undefined} className="flex min-h-0 flex-1 flex-col">
                  <GuestAppBar />
                  <div ref={sheetRef} className="scroll-thin min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 pt-4 pb-5">
                    <DishHero dish={dish} />
                    <AllergenPanel dish={dish} extras={extras} />
                    <SpiceChoice dish={dish} value={spice} onChange={choose('spice', setSpice)} name={`${uid}-spice`} />
                    <PortionChoice dish={dish} value={portion} onChange={choose('portion', setPortion)} name={`${uid}-portion`} comboOn={comboOn} />
                    <ComboDeck dish={dish} deal={deal} on={comboOn} onToggle={toggleCombo} />
                  </div>

                  {/* order dock */}
                  <div className="border-t border-line bg-white px-3 pt-2.5 pb-3">
                    {count > 0 && (
                      <div className="mb-2.5 flex animate-pop-in items-center gap-2 rounded-2xl bg-basil-50 py-1.5 pr-1.5 pl-3 ring-1 ring-basil-200">
                        <ShoppingBag className="size-4 shrink-0 text-basil-700" aria-hidden="true" />
                        <p className="min-w-0 flex-1 truncate text-[13px] font-bold text-ink-900">
                          <span ref={countRef} className="gmono inline-block">
                            {count}
                          </span>{' '}
                          {count === 1 ? 'item' : 'items'} · <span className="gmono">{formatINR(total)}</span>
                        </p>
                        <button type="button" onClick={place} className="btn-clay-ink btn-sm shrink-0 px-3 py-2 text-xs">
                          Place order
                          <ArrowRight className="size-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                    <div className="mb-2 flex items-baseline justify-between gap-3 px-1">
                      <p className="min-w-0 truncate text-[11px] font-semibold text-ink-700">{line.detail || line.name}</p>
                      <p className="gmono shrink-0 text-[15px] font-extrabold text-ink-900">
                        <span className="sr-only">Price: </span>
                        {formatINR(shownTotal)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div role="group" aria-label="Quantity" className="flex shrink-0 items-center rounded-full bg-canvas-2 p-1 ring-1 ring-line">
                        <button
                          type="button"
                          aria-label="One fewer"
                          aria-disabled={qty <= 1 || undefined}
                          onClick={() => qty > 1 && setQty(qty - 1)}
                          className={STEPPER_BTN}
                        >
                          <Minus className="size-3.5" aria-hidden="true" />
                        </button>
                        <output aria-live="polite" className="gmono w-6 text-center text-sm font-bold text-ink-900">
                          {qty}
                        </output>
                        <button
                          type="button"
                          aria-label="One more"
                          aria-disabled={qty >= MAX_QTY || undefined}
                          onClick={() => qty < MAX_QTY && setQty(qty + 1)}
                          className={STEPPER_BTN}
                        >
                          <Plus className="size-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <button ref={addRef} type="button" onClick={add} className="btn-clay btn-sm min-w-0 flex-1 px-3 text-[13px]">
                        <Plus className="size-4" aria-hidden="true" />
                        Add to order
                      </button>
                    </div>
                    {count === 0 && (
                      <p className="mt-2 text-center text-[11px] text-ink-700">Nothing goes to the kitchen until you place the order.</p>
                    )}
                  </div>
                </div>

                {placed && <OrderConfirm order={placed} tableLabel={TABLE.label} headingRef={sentHeadingRef} onNewOrder={newOrder} />}
              </div>
            </Phone3D>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden transform-3d @min-[64rem]:block">
              <FloatCard
                icon={TriangleAlert}
                tint="saffron"
                title="Allergens come first"
                sub="Before any option"
                z={60}
                className={`absolute top-[18%] right-[calc(100%+6px)] w-[200px] ${FLOAT_FADE}`}
              />
              <FloatCard
                icon={ChefHat}
                tint="basil"
                title="On the kitchen ticket"
                sub="Spice, portion and combo"
                z={40}
                delay="-2.8s"
                className={`absolute right-[calc(100%+6px)] bottom-[22%] w-[200px] ${FLOAT_FADE}`}
              />
            </div>
          </Tilt>
        </div>

        {/* exploded layers of the line being built */}
        <div className="hidden min-w-0 @min-[46rem]:block">
          <LayerStack layers={layers} lifted={lift?.id} flat={flatNow || !!placed} tag={tag} />
          <p className="mx-auto -mt-2 max-w-sm text-center text-sm leading-relaxed text-ink-700">
            Every choice is a layer of the kitchen ticket, and all of them are set before the order goes in.
          </p>
        </div>
      </div>

      {/* progress + status */}
      <div className="glass mx-auto mt-12 max-w-2xl rounded-3xl px-3 py-5 sm:px-6">
        <StepTrack steps={CUSTOM_STEPS} current={Math.min(step, 2)} complete={step === 3} label="Order progress" />
        <p aria-live="polite" className="mt-4 min-h-5 text-center text-sm leading-relaxed font-semibold break-words text-ink-700">
          {announcement || `Set up ${dish.name}, then add it to the order. Nothing goes to the kitchen until you place it.`}
        </p>
      </div>
    </div>
  )
}

export default function DishCustomize() {
  return (
    <FeatureBlock
      featureId="customize"
      title={
        <>
          Make it yours <em className="accent">before it reaches the kitchen.</em>
        </>
      }
      lead="Every dish shows its allergens first. Guests set the spice, pick Half or Full and add a combo when it saves money. The kitchen sees nothing until they tap Place order."
      points={POINTS}
      hint="Pick a dish, set it up, place the order"
    >
      <CustomizeDemo />
    </FeatureBlock>
  )
}
