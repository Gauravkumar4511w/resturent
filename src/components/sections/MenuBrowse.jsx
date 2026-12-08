import { useId, useRef, useState } from 'react'
import { Flame, Leaf, ListFilter, Search, SearchX, X } from 'lucide-react'
import { FeatureSection, GuestAppBar, PhoneFrame, TryHint } from '../ui.jsx'
import { formatINR } from '../../data/menu.js'
import VegMark from './ordering/VegMark.jsx'
import {
  ALL,
  MENU_TABS,
  SUGGESTIONS,
  groupByCategory,
  normalize,
  resultStatus,
  splitMatches,
  tabCount,
  visibleDishes,
} from './ordering/menuSearch.js'

const POINTS = [
  {
    icon: Search,
    title: 'Search as you type',
    text: 'Type part of a dish name, like “naan” or “paneer”. Results cover every category, so nobody has to guess where a dish lives.',
  },
  {
    icon: ListFilter,
    title: 'One tap between categories',
    text: 'Starters, Mains, Breads, Drinks and Desserts sit in a row at the top of the menu.',
  },
  {
    icon: Leaf,
    title: 'The basics on every row',
    text: 'Price, a one-line description, a veg or non-veg mark, and the dishes other guests order most.',
  },
]

/** Wraps the parts of `text` that match the search in <mark>. */
function Highlight({ text, query }) {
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

function DishRow({ dish, query }) {
  return (
    <li className="flex items-start gap-3 py-3">
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-paper-2 text-2xl ring-1 ring-line" aria-hidden="true">
        {dish.emoji}
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        <p className="flex items-center gap-1.5">
          <VegMark veg={dish.veg} />
          <span className="truncate text-[13px] font-bold text-ink-900">
            <Highlight text={dish.name} query={query} />
          </span>
        </p>
        <p className="mt-1 truncate text-[11px] text-ink-500">
          <Highlight text={dish.desc} query={query} />
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1 pt-0.5">
        <span className="mono text-[13px] font-bold text-ink-900">{formatINR(dish.price)}</span>
        {dish.popular && (
          <span className="inline-flex items-center gap-1 rounded-full bg-saffron-100 px-2 py-0.5 text-[10px] font-bold text-saffron-700">
            <Flame className="size-3" aria-hidden="true" />
            Popular
          </span>
        )}
      </div>
    </li>
  )
}

function MenuDemo() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(ALL)
  const inputRef = useRef(null)
  const inputId = useId()

  const q = query.trim()
  const searching = q.length > 0
  const dishes = visibleDishes(query, category)
  const grouped = searching || category === ALL
  const groups = grouped ? groupByCategory(dishes) : [{ category, dishes }]
  const status = resultStatus(query, category, dishes.length)

  const pickCategory = (c) => {
    setCategory(c)
    setQuery('')
  }
  const clear = () => {
    setQuery('')
    inputRef.current?.focus()
  }

  return (
    <div>
      <PhoneFrame label="Menu search on a phone">
        <div className="flex h-full flex-col">
          <GuestAppBar />

          <div className="px-4 pt-3">
            <label htmlFor={inputId} className="sr-only">
              Search dishes
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-500" aria-hidden="true" />
              <input
                id={inputId}
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search dishes"
                autoComplete="off"
                spellCheck={false}
                enterKeyHint="search"
                maxLength={40}
                className="w-full rounded-full bg-paper-2 py-2.5 pr-10 pl-10 text-[13px] font-semibold text-ink-900 ring-1 ring-line-strong transition placeholder:text-ink-500 focus:bg-white [&::-webkit-search-cancel-button]:appearance-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={clear}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-ink-500 transition hover:bg-white hover:text-ink-900"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <div role="group" aria-label="Menu categories" className="scroll-thin mt-1.5 flex shrink-0 gap-2 overflow-x-auto px-4 pt-1.5 pb-2.5">
            {MENU_TABS.map((c) => {
              const on = !searching && c === category
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={on}
                  onClick={() => pickCategory(c)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                    on ? 'bg-ink-900 text-white' : 'bg-white text-ink-700 ring-1 ring-line-strong hover:bg-paper-2'
                  }`}
                >
                  {c}
                  <span className={`mono text-[10px] ${on ? 'text-white/80' : 'text-ink-500'}`} aria-hidden="true">
                    {tabCount[c]}
                  </span>
                </button>
              )
            })}
          </div>

          <p
            aria-live="polite"
            className="flex min-w-0 items-center gap-1.5 border-y border-line bg-paper px-4 py-2 text-[11px] font-semibold text-ink-700"
          >
            {searching ? (
              <Search className="size-3.5 shrink-0 text-saffron-700" aria-hidden="true" />
            ) : (
              <ListFilter className="size-3.5 shrink-0 text-saffron-700" aria-hidden="true" />
            )}
            <span className="truncate">{status}</span>
          </p>

          {/* keyed so the list scrolls back to the top on every new search or tab */}
          <div key={`${category}|${normalize(query)}`} className="scroll-thin min-h-0 flex-1 overflow-y-auto px-4">
            {dishes.length === 0 ? (
              <div className="flex flex-col items-center px-2 py-12 text-center">
                <span className="grid size-14 place-items-center rounded-2xl bg-saffron-50 text-saffron-700 ring-1 ring-saffron-100">
                  <SearchX className="size-6" aria-hidden="true" />
                </span>
                <p className="mt-4 max-w-full text-sm font-bold break-words text-ink-900">No dishes match ‘{q}’</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-500">Check the spelling, or clear the search and browse a category.</p>
                <button type="button" onClick={clear} className="btn-secondary mt-5 px-4 py-2 text-xs">
                  <X className="size-3.5" aria-hidden="true" />
                  Clear search
                </button>
              </div>
            ) : (
              groups.map((g) => (
                <div key={g.category}>
                  {grouped && (
                    <h3 className="mono sticky top-0 z-[1] -mx-4 bg-white/95 px-4 pt-3 pb-1 text-[10px] font-bold tracking-widest text-ink-500 uppercase backdrop-blur">
                      {g.category}
                    </h3>
                  )}
                  <ul className="divide-y divide-line">
                    {g.dishes.map((d) => (
                      <DishRow key={d.id} dish={d} query={query} />
                    ))}
                  </ul>
                </div>
              ))
            )}
          </div>
        </div>
      </PhoneFrame>

      <div className="mt-7 flex flex-col items-center gap-3">
        <TryHint>Try a search</TryHint>
        <div className="flex flex-wrap justify-center gap-2">
          {SUGGESTIONS.map((s) => {
            const on = normalize(query) === s
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                onClick={() => setQuery(s)}
                className={`chip cursor-pointer py-1.5 text-[13px] transition ${
                  on ? 'bg-saffron-300 text-ink-900 ring-1 ring-saffron-400' : 'bg-white text-ink-700 ring-1 ring-line-strong hover:bg-paper-2'
                }`}
              >
                Try “{s}”
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default function MenuBrowse() {
  return (
    <FeatureSection
      featureId="menu"
      band="paper"
      reverse
      title="Search by name, or browse by course."
      lead="The whole menu sits on the guest’s phone. Type part of a dish name, or flip between Starters, Mains, Breads and Drinks."
      points={POINTS}
      visual={<MenuDemo />}
    />
  )
}
