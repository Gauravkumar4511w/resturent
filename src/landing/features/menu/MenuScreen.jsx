// The menu screen inside the phone: search field, course tabs (WAI-ARIA tabs with
// arrow-key support), a live result count and the dish list / empty state.

import { useEffect, useRef } from 'react'
import { Flame, ListFilter, Search, SearchX, X } from 'lucide-react'
import { GuestAppBar } from '../../ui/primitives.jsx'
import { formatINR } from '../../../data/menu.js'
import VegMark from './VegMark.jsx'
import { ALL, MENU_TABS, dishCount, groupByCategory, splitMatches } from './menuSearch.js'
import { useFlipIn } from './useFlipIn.js'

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

function DishCard({ dish, query }) {
  return (
    <li data-flip className="origin-top">
      <div className="flex items-start gap-3 rounded-2xl bg-white p-2.5 shadow-clay ring-1 ring-line transition duration-300 hover:-translate-y-0.5 hover:ring-line-strong">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-linear-to-b from-canvas to-canvas-2 text-2xl ring-1 ring-line" aria-hidden="true">
          {dish.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5">
            <VegMark veg={dish.veg} />
            <span className="truncate text-[13px] font-bold text-ink-900">
              <Highlight text={dish.name} query={query} />
            </span>
          </p>
          <p className="mt-0.5 truncate text-[11px] text-ink-500">
            <Highlight text={dish.desc} query={query} />
          </p>
          <p className="mt-1.5 flex items-center gap-2">
            <span className="gmono text-[13px] font-bold text-ink-900">{formatINR(dish.price)}</span>
            {dish.popular && (
              <span className="inline-flex items-center gap-1 rounded-full bg-saffron-100 px-2 py-0.5 text-[10px] font-bold text-saffron-700">
                <Flame className="size-3" aria-hidden="true" />
                Popular
              </span>
            )}
          </p>
        </div>
      </div>
    </li>
  )
}

/** Keep the selected tab visible inside the horizontally scrolling tab row. */
function keepInView(scroller, el) {
  if (!scroller || !el) return
  const left = el.offsetLeft
  const right = left + el.offsetWidth
  if (left < scroller.scrollLeft + 12) scroller.scrollLeft = Math.max(0, left - 12)
  else if (right > scroller.scrollLeft + scroller.clientWidth - 12) scroller.scrollLeft = right - scroller.clientWidth + 12
}

export default function MenuScreen({
  uid,
  query,
  onQuery,
  category,
  onCategory,
  counts,
  dishes,
  status,
  inputRef,
}) {
  const tabsRef = useRef(null)
  const q = query.trim()
  const searching = q.length > 0
  const total = counts[ALL]
  const grouped = category === ALL
  const groups = grouped ? groupByCategory(dishes) : [{ category, dishes }]
  const listKey = `${category}|${q.toLowerCase()}`
  const listRef = useFlipIn(listKey)
  const tabId = (c) => `${uid}-tab-${c}`
  const panelId = `${uid}-panel`
  const inputId = `${uid}-search`

  useEffect(() => {
    keepInView(tabsRef.current, tabsRef.current?.querySelector('[aria-selected="true"]'))
  }, [category])

  const selectAndFocus = (c) => {
    onCategory(c)
    tabsRef.current?.querySelector(`[data-tab="${c}"]`)?.focus({ preventScroll: true })
  }
  const onTabKey = (e) => {
    const i = MENU_TABS.indexOf(category)
    const last = MENU_TABS.length - 1
    const next =
      e.key === 'ArrowRight'
        ? MENU_TABS[i === last ? 0 : i + 1]
        : e.key === 'ArrowLeft'
          ? MENU_TABS[i === 0 ? last : i - 1]
          : e.key === 'Home'
            ? MENU_TABS[0]
            : e.key === 'End'
              ? MENU_TABS[last]
              : null
    if (!next) return
    e.preventDefault()
    selectAndFocus(next)
  }
  const clear = () => {
    onQuery('')
    inputRef.current?.focus()
  }

  return (
    <div className="flex h-full flex-col bg-white">
      <GuestAppBar />

      <div className="px-4 pt-3">
        <label htmlFor={inputId} className="sr-only">
          Search dishes by name
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-500" aria-hidden="true" />
          <input
            id={inputId}
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Search dishes, e.g. naan"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="search"
            maxLength={40}
            className="w-full rounded-full bg-canvas-2 py-2.5 pr-10 pl-10 text-[13px] font-semibold text-ink-900 ring-1 ring-line-strong transition placeholder:text-ink-500 focus:bg-white [&::-webkit-search-cancel-button]:appearance-none"
          />
          {query && (
            <button
              type="button"
              onClick={clear}
              aria-label="Clear search"
              className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-ink-700 transition hover:bg-white hover:text-ink-900"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div
        ref={tabsRef}
        role="tablist"
        aria-label="Menu courses"
        onKeyDown={onTabKey}
        className="scroll-thin relative mt-2 flex shrink-0 gap-1.5 overflow-x-auto px-4 pt-1 pb-2.5"
      >
        {MENU_TABS.map((c) => {
          const on = c === category
          const n = counts[c]
          return (
            <button
              key={c}
              type="button"
              role="tab"
              id={tabId(c)}
              data-tab={c}
              aria-selected={on}
              aria-controls={panelId}
              tabIndex={on ? 0 : -1}
              onClick={() => onCategory(c)}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full py-1.5 pr-1.5 pl-3 text-xs font-bold transition ${
                on ? 'bg-ink-900 text-white shadow-[0_3px_0_#000]' : 'bg-white text-ink-700 ring-1 ring-line-strong hover:bg-canvas'
              }`}
            >
              {c}
              <span
                className={`gmono min-w-5 rounded-full px-1.5 py-px text-[10px] ${
                  on ? 'bg-white/20 text-white' : searching && n > 0 ? 'bg-saffron-200 text-ink-900' : 'bg-canvas-2 text-ink-500'
                }`}
              >
                <span className="sr-only">, </span>
                {n}
                <span className="sr-only">{searching ? (n === 1 ? ' match' : ' matches') : n === 1 ? ' dish' : ' dishes'}</span>
              </span>
            </button>
          )
        })}
      </div>

      <p aria-live="polite" className="flex min-w-0 items-center gap-1.5 border-y border-line bg-canvas px-4 py-2 text-[11px] font-semibold text-ink-700">
        {searching ? (
          <Search className="size-3.5 shrink-0 text-saffron-700" aria-hidden="true" />
        ) : (
          <ListFilter className="size-3.5 shrink-0 text-saffron-700" aria-hidden="true" />
        )}
        <span className="truncate">{status}</span>
      </p>

      {/* keyed so the list scrolls back to the top on every new search or tab */}
      <div
        key={listKey}
        ref={listRef}
        role="tabpanel"
        id={panelId}
        aria-labelledby={tabId(category)}
        tabIndex={0}
        className="scroll-thin min-h-0 flex-1 overflow-y-auto bg-canvas/60 px-3 pb-4"
      >
        {dishes.length === 0 ? (
          <div className="flex flex-col items-center px-2 py-10 text-center">
            <span className={`grid size-14 place-items-center rounded-2xl bg-linear-to-b from-saffron-50 to-saffron-100 text-saffron-700 shadow-clay ring-1 ring-saffron-200`}>
              <SearchX className="size-6" aria-hidden="true" />
            </span>
            <p className="mt-4 max-w-full text-sm font-bold break-words text-ink-900">
              {total === 0 ? `No dishes match ‘${q}’` : `No ${category.toLowerCase()} match ‘${q}’`}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-ink-500">
              {total === 0
                ? 'Check the spelling, or clear the search and browse a course.'
                : `${dishCount(total)} in other courses ${total === 1 ? 'matches' : 'match'}.`}
            </p>
            <div className="mt-5 flex flex-col items-stretch gap-3">
              {total > 0 && (
                <button type="button" onClick={() => selectAndFocus(ALL)} className="btn-clay btn-sm text-xs">
                  Show all {total} {total === 1 ? 'match' : 'matches'}
                </button>
              )}
              <button type="button" onClick={clear} className="btn-clay-light btn-sm text-xs">
                <X className="size-3.5" aria-hidden="true" />
                Clear search
              </button>
            </div>
          </div>
        ) : (
          groups.map((g) => (
            <div key={g.category}>
              {grouped && (
                <h3 className="gmono sticky top-0 z-[1] -mx-3 bg-white/90 px-4 pt-3 pb-1.5 text-[10px] font-bold tracking-widest text-ink-500 uppercase backdrop-blur">
                  {g.category}
                </h3>
              )}
              <ul className={`grid gap-2 ${grouped ? 'pt-1' : 'pt-3'}`}>
                {g.dishes.map((d) => (
                  <DishCard key={d.id} dish={d} query={query} />
                ))}
              </ul>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
