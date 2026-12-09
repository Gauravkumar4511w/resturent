// Menu tab: search, veg filter, category tabs, Popular strip, dishes, combos. The menu is live
// state — the owner can add, edit or sell out dishes (or AI-import a printed menu) while you look.
import { useMemo, useState } from 'react'
import { ChevronRight, Leaf, Search, X } from 'lucide-react'
import { menuItems, orderStage, sessionOrders, tableLabel } from '../../store/selectors.js'
import { navigate } from '../../ui/nav.js'
import { haptic } from '../../ui/hooks.js'
import { toast } from '../../ui/toast.js'
import { AppBar, Button, Chip, EmptyState, Screen, SectionTitle, Tabs } from '../../ui/kit.jsx'
import { addToCart, openCart, useCart } from '../cart/useCart.js'
import { dishQtyInCart } from '../cart/cart.js'
import { CartSpacer } from '../cart/CartBar.jsx'
import { TopActions } from '../parts.jsx'
import { ALL, COMBOS, groupByCategory, menuTabs, visibleCombos, visibleDishes } from './menuView.js'
import { DishRow, PopularCard } from './DishRow.jsx'
import DishSheet from './DishSheet.jsx'
import ComboCard from './ComboCard.jsx'

const STAGE_TEXT = { ordered: 'is with the kitchen', cooking: 'is cooking', ready: 'is ready — coming over' }

function SearchBox({ value, onChange }) {
  return (
    <div className="flex items-center gap-2 rounded-2xl bg-white px-3.5 shadow-[inset_0_1px_2px_rgb(29_25_21/0.06)] ring-1 ring-line-strong transition focus-within:ring-2 focus-within:ring-tomato-500">
      <Search className="size-[18px] shrink-0 text-ink-500" aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search dishes, drinks…"
        aria-label="Search the menu"
        enterKeyHint="search"
        className="h-12 w-full min-w-0 bg-transparent text-[15px] text-ink-900 outline-none placeholder:text-ink-400 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button type="button" onClick={() => onChange('')} aria-label="Clear search" className="-mr-1.5 grid size-10 shrink-0 cursor-pointer place-items-center rounded-full text-ink-700 hover:bg-canvas-2">
          <X className="size-[18px]" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

function OrderStrip({ s, sessionId }) {
  const open = sessionOrders(s, sessionId).filter((o) => !o.servedAt)
  if (!open.length) return null
  const o = open[open.length - 1]
  return (
    <button type="button" onClick={() => navigate('/c/order')} className="mb-3 flex w-full cursor-pointer items-center gap-3 rounded-2xl bg-ocean-50 px-3.5 py-3 text-left ring-1 ring-ocean-200 transition active:scale-[0.99]">
      <span className="relative flex size-2.5 shrink-0" aria-hidden="true">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-ocean-500 opacity-60" />
        <span className="relative inline-flex size-2.5 rounded-full bg-ocean-500" />
      </span>
      <span className="min-w-0 flex-1 text-[14px] font-semibold text-ink-800">
        Order {o.id} {STAGE_TEXT[orderStage(o)] ?? 'is on its way'}
        {open.length > 1 && <span className="text-ink-500"> · +{open.length - 1} more</span>}
      </span>
      <span className="inline-flex items-center text-[13px] font-bold text-ocean-700">
        Track
        <ChevronRight className="size-4" aria-hidden="true" />
      </span>
    </button>
  )
}

export default function MenuScreen({ c }) {
  const { s, table, session } = c
  const cart = useCart()
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState(ALL)
  const [vegOnly, setVegOnly] = useState(false)
  const [openDish, setOpenDish] = useState(null)

  const tabs = useMemo(() => menuTabs(s), [s])
  const activeTab = tabs.some((t) => t.id === tab) ? tab : ALL
  const searching = query.trim().length > 0
  const dishes = visibleDishes(s, { query, tab: activeTab, vegOnly })
  const combos = searching || activeTab === ALL || activeTab === COMBOS ? visibleCombos(s, { query, vegOnly }) : []
  const popular = !searching && activeTab === ALL ? menuItems(s).filter((d) => d.popular && (!vegOnly || d.veg)) : []
  const groups = activeTab === ALL && !searching ? groupByCategory(dishes, s.menu.categories) : [{ category: null, dishes }]
  const nothing = dishes.length === 0 && combos.length === 0

  const quickAdd = (dish) => {
    if (dish.spicy || dish.halfOk) {
      setOpenDish(dish.id)
      return
    }
    haptic(12)
    addToCart({ kind: 'dish', dishId: dish.id, qty: 1, portion: 'Full' })
    toast(`Added ${dish.name}`, { tone: 'success', action: { label: 'View cart', onClick: openCart } })
  }

  const list = (items) => (
    <ul className="space-y-2.5">
      {items.map((d) => (
        <DishRow key={d.id} dish={d} inCart={dishQtyInCart(cart, d.id)} onOpen={setOpenDish} onAdd={quickAdd} />
      ))}
    </ul>
  )

  return (
    <>
      <AppBar large kicker={`${s.restaurant.name} · ${tableLabel(table)}`} title="Tonight’s" accent="menu" actions={<TopActions c={c} />} />
      <Screen>
        {s.restaurant.open === false && (
          <div role="status" className="mb-3 rounded-2xl bg-saffron-50 px-4 py-3 text-[13.5px] leading-snug text-saffron-700 ring-1 ring-saffron-200">
            <strong className="font-bold">The kitchen isn’t taking new orders right now.</strong> You can still browse, call a waiter, play games and pay your bill.
          </div>
        )}
        <OrderStrip s={s} sessionId={session.id} />
        <SearchBox value={query} onChange={setQuery} />
        <div className="sticky -top-3 z-10 -mx-4 mt-2 bg-canvas/95 px-4 pt-2 backdrop-blur">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            <Chip selected={vegOnly} icon={Leaf} onClick={() => setVegOnly((v) => !v)}>
              Veg only
            </Chip>
            {searching && (
              <p className="text-[13px] font-semibold text-ink-500" aria-live="polite">
                {dishes.length + combos.length} {dishes.length + combos.length === 1 ? 'result' : 'results'} for “{query.trim()}”
              </p>
            )}
          </div>
          {!searching && <Tabs label="Menu sections" tabs={tabs} value={activeTab} onChange={setTab} className="-mx-1 border-b border-line/70" />}
        </div>

        {nothing ? (
          <EmptyState
            emoji={searching ? '🔍' : '🥗'}
            title={searching ? 'No dishes found' : 'Nothing here yet'}
            body={searching ? `We couldn’t find “${query.trim()}”${vegOnly ? ' in the veg dishes' : ''}. Try another word, like “paneer” or “naan”.` : vegOnly ? 'No veg dishes in this section — try another one.' : 'The restaurant hasn’t added dishes to this section yet.'}
            action={
              searching || vegOnly ? (
                <Button
                  variant="light"
                  onClick={() => {
                    setQuery('')
                    setVegOnly(false)
                  }}
                >
                  Show the whole menu
                </Button>
              ) : null
            }
          />
        ) : (
          <>
            {popular.length > 0 && (
              <>
                <SectionTitle>Popular tonight</SectionTitle>
                <ul className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-3" aria-label="Popular dishes">
                  {popular.map((d) => (
                    <PopularCard key={d.id} dish={d} onOpen={setOpenDish} />
                  ))}
                </ul>
              </>
            )}
            {groups.map((g) =>
              g.dishes.length ? (
                <section key={g.category ?? 'list'} aria-label={g.category ?? 'Dishes'}>
                  {g.category ? <SectionTitle>{g.category}</SectionTitle> : <div className="h-3" />}
                  {list(g.dishes)}
                </section>
              ) : null,
            )}
            {combos.length > 0 && (
              <section aria-label="Combos">
                <SectionTitle>Combos · save more</SectionTitle>
                <ul className="space-y-2.5">
                  {combos.map((cb) => (
                    <ComboCard key={cb.id} s={s} combo={cb} />
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
        <CartSpacer />
      </Screen>
      {openDish && <DishSheet s={s} dishId={openDish} onClose={() => setOpenDish(null)} />}
    </>
  )
}
