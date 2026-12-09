import { useEffect, useId, useRef, useState } from 'react'
import { ArrowRight, BadgePercent, Flame, Minus, Plus, Scale, ShoppingBag, TriangleAlert } from 'lucide-react'
import { FeatureSection, PhoneFrame, GuestAppBar, TryHint } from '../ui.jsx'
import { byId, formatINR } from '../../data/menu.js'
import { TABLE } from '../../data/table.js'
import { usePop } from '../../lib/motion.js'
import Steps from './ordering/Steps.jsx'
import { AllergenWarning, ComboCard, DishHeader, OrderSent, PortionPicker, SpicePicker } from './ordering/CustomizeParts.jsx'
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
} from './ordering/customize.js'

const POINTS = [
  {
    icon: TriangleAlert,
    title: 'Allergens, flagged up front',
    text: 'Dairy, nuts, gluten and the rest sit at the top of every dish, before anything goes in the order.',
  },
  {
    icon: Flame,
    title: 'Spice from Mild to Extra hot',
    text: 'The choice prints on the kitchen ticket, so nobody has to remember it.',
  },
  {
    icon: Scale,
    title: 'Half or Full',
    text: 'A Half portion costs 60% of Full. The price changes as you switch.',
  },
  {
    icon: BadgePercent,
    title: 'Combos that save',
    text: 'When a deal includes the dish, it shows up with the saving next to it.',
  },
]

function CustomizeDemo() {
  const uid = useId()
  const [dishId, setDishId] = useState('butter-chicken')
  const [spice, setSpice] = useState(DEFAULT_SPICE)
  const [portion, setPortion] = useState('full')
  const [qty, setQty] = useState(1)
  const [combo, setCombo] = useState(false)
  const [cart, setCart] = useState([])
  const [placed, setPlaced] = useState(null) // { no, lines, total }
  const [nextNo, setNextNo] = useState(FIRST_ORDER_NO)
  const [announcement, setAnnouncement] = useState('')

  const sheetRef = useRef(null)
  const sentHeadingRef = useRef(null)
  const addRef = useRef(null)
  const restoreFocus = useRef(false)

  const dish = byId[dishId]
  const deal = comboFor(dishId)
  const comboOn = combo && !!deal
  const line = makeLine(dish, { spice, portion, qty, combo: comboOn })
  const lineTotal = line.unit * qty
  const extras = comboOn ? comboExtraAllergens(deal, dish) : []
  const count = cartCount(cart)
  const total = cartTotal(cart)
  const countRef = usePop(count)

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

  const resetOptions = () => {
    setSpice(DEFAULT_SPICE)
    setPortion('full')
    setQty(1)
    setCombo(false)
  }

  const pickDish = (id) => {
    const d = byId[id]
    setDishId(id)
    resetOptions()
    if (placed) {
      restoreFocus.current = false // the visitor is on the dish chips; leave focus there
      setPlaced(null)
    }
    sheetRef.current?.scrollTo({ top: 0 })
    setAnnouncement(
      `Showing ${d.name}. ${d.allergens.length ? `Contains ${allergenLabels(d.allergens).join(', ')}.` : 'No common allergens listed.'}`,
    )
  }

  const add = () => {
    const next = addLine(cart, line)
    setCart(next)
    setAnnouncement(
      `Added ${qty} × ${line.name}. ${itemsLabel(cartCount(next))}, ${formatINR(cartTotal(next))}. Not sent to the kitchen yet.`,
    )
  }

  const place = () => {
    setPlaced({ no: nextNo, lines: cart, total })
    setNextNo((n) => n + 1)
    setCart([])
    setAnnouncement(`Order #${nextNo} sent to the kitchen.`)
  }

  const newOrder = () => {
    setPlaced(null)
    resetOptions()
    setAnnouncement('Ready for a new order.')
  }

  const step = count > 0 ? 2 : 0

  return (
    <div>
      <div className="mb-6 flex flex-col items-center gap-3">
        <TryHint>Pick a dish</TryHint>
        <div role="group" aria-label="Choose a dish to customize" className="flex flex-wrap justify-center gap-2">
          {CUSTOM_DISHES.map((d) => {
            const on = d.id === dishId
            return (
              <button
                key={d.id}
                type="button"
                aria-pressed={on}
                onClick={() => pickDish(d.id)}
                className={`chip cursor-pointer py-1.5 text-[13px] transition ${
                  on ? 'bg-ink-900 text-white' : 'bg-white text-ink-700 ring-1 ring-line-strong hover:bg-paper-2'
                }`}
              >
                <span aria-hidden="true">{d.emoji}</span>
                {d.name}
              </button>
            )
          })}
        </div>
      </div>

      <PhoneFrame label={`Dish options for ${dish.name} on a phone`} screenClassName="h-[640px]">
        <div className="relative flex h-full flex-col">
          <div inert={!!placed} aria-hidden={placed ? true : undefined} className="flex min-h-0 flex-1 flex-col">
            <GuestAppBar />
            <div ref={sheetRef} className="scroll-thin min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-5">
              <DishHeader dish={dish} />
              <AllergenWarning dish={dish} extras={extras} />
              <SpicePicker dish={dish} value={spice} onChange={setSpice} name={`${uid}-spice`} />
              <PortionPicker dish={dish} value={portion} onChange={setPortion} name={`${uid}-portion`} comboOn={comboOn} />
              <ComboCard dish={dish} deal={deal} on={comboOn} onToggle={() => setCombo((c) => !c)} />
            </div>

            {/* order dock */}
            <div className="border-t border-line bg-white px-3 pt-3 pb-3.5">
              {count > 0 && (
                <div className="mb-2.5 flex animate-pop-in items-center gap-2 rounded-2xl bg-ink-900 py-2 pr-2 pl-3.5 text-white">
                  <ShoppingBag className="size-4 shrink-0" aria-hidden="true" />
                  <p className="min-w-0 flex-1 truncate text-[13px] font-bold">
                    <span ref={countRef} className="mono inline-block">
                      {count}
                    </span>{' '}
                    {count === 1 ? 'item' : 'items'} · <span className="mono">{formatINR(total)}</span>
                  </p>
                  <button
                    type="button"
                    onClick={place}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-white px-3.5 py-2 text-xs font-extrabold text-ink-900 transition hover:bg-paper-2"
                  >
                    Place order
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
              <div className="flex items-center gap-2">
                <div role="group" aria-label="Quantity" className="flex shrink-0 items-center rounded-full bg-paper-2 p-1 ring-1 ring-line">
                  <button
                    type="button"
                    aria-label="One fewer"
                    aria-disabled={qty <= 1 || undefined}
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className={`grid size-7 cursor-pointer place-items-center rounded-full bg-white text-ink-900 shadow-soft transition ${qty <= 1 ? 'opacity-40' : 'hover:bg-paper'}`}
                  >
                    <Minus className="size-3.5" aria-hidden="true" />
                  </button>
                  <output aria-live="polite" className="mono w-6 text-center text-sm font-bold text-ink-900">
                    {qty}
                  </output>
                  <button
                    type="button"
                    aria-label="One more"
                    aria-disabled={qty >= MAX_QTY || undefined}
                    onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}
                    className={`grid size-7 cursor-pointer place-items-center rounded-full bg-white text-ink-900 shadow-soft transition ${qty >= MAX_QTY ? 'opacity-40' : 'hover:bg-paper'}`}
                  >
                    <Plus className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
                <button ref={addRef} type="button" onClick={add} className="btn-primary min-w-0 flex-1 gap-1.5 px-3 py-2.5 text-[13px] whitespace-nowrap">
                  Add to order
                  <span aria-hidden="true">·</span>
                  <span className="mono">{formatINR(lineTotal)}</span>
                </button>
              </div>
              {count === 0 && (
                <p className="mt-2 text-center text-[11px] text-ink-500">Nothing goes to the kitchen until you place the order.</p>
              )}
            </div>
          </div>

          {placed && <OrderSent order={placed} tableLabel={TABLE.label} headingRef={sentHeadingRef} onNewOrder={newOrder} />}
        </div>
      </PhoneFrame>

      <Steps steps={CUSTOM_STEPS} current={step} complete={!!placed} label="Order progress" className="mx-auto mt-8 max-w-sm" />
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  )
}

export default function DishCustomize() {
  return (
    <FeatureSection
      featureId="customize"
      band="white"
      title="Make it yours before it reaches the kitchen."
      lead="Every dish shows its allergens first. Guests set the spice, pick Half or Full, and take a combo when it saves money. The kitchen sees nothing until they tap Place order."
      points={POINTS}
      visual={<CustomizeDemo />}
    />
  )
}
