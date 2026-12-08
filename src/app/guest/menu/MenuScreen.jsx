// Guest Menu tab: live search, category tabs (+ Combos), dish rows with allergen
// warnings and quick add, and the dish / combo detail sheets.

import { useEffect, useId, useRef, useState } from 'react'
import { ArrowRight, ListFilter, Search, SearchX, X } from 'lucide-react'
import { COMBOS, byId, formatINR } from '../../../data/menu.js'
import { prefersReducedMotion } from '../../../lib/motion.js'
import { toast } from '../../ui/toast.js'
import GuestHeader from '../GuestHeader.jsx'
import { useGuest } from '../guestContext.js'
import { ComboRow, ComboStripCard, DishRow } from './DishCards.jsx'
import DishSheet from './DishSheet.jsx'
import ComboSheet from './ComboSheet.jsx'
import { afterRender, useDebounced } from './focus.js'
import {
  ALL,
  COMBOS_TAB,
  MAX_SAVING,
  MENU_TABS,
  SUGGESTIONS,
  TAB_EMOJI,
  addedText,
  browse,
  comboById,
  comboLine,
  comboQtyInCart,
  dishLine,
  dishQtyInCart,
  groupByCategory,
  searchMenu,
  statusText,
  tabCount,
} from './menuData.js'

function Section({ title, count, note, children }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="pt-5">
      <div className="px-4">
        <h2 id={id} className="flex items-baseline gap-2 font-display text-lg font-bold tracking-tight text-ink-900">
          {title}
          {count != null && (
            <span className="mono text-xs font-semibold text-ink-500" aria-hidden="true">
              {count}
            </span>
          )}
        </h2>
        {note && <p className="mt-0.5 text-sm text-ink-500">{note}</p>}
      </div>
      <div className="mt-1">{children}</div>
    </section>
  )
}

function SearchField({ inputRef, query, setQuery, onClear }) {
  const id = useId()
  return (
    <div className="px-4 pb-2.5">
      <label htmlFor={id} className="sr-only">
        Search the menu
      </label>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-ink-500" aria-hidden="true" />
        <input
          id={id}
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur()
          }}
          placeholder="Search dishes, e.g. naan"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          maxLength={40}
          className="w-full rounded-full bg-paper-2 py-2.5 pr-11 pl-10 text-base font-semibold text-ink-900 ring-1 ring-line-strong transition placeholder:font-medium placeholder:text-ink-500 focus:bg-white focus:ring-2 focus:ring-tomato-500 focus:outline-none [&::-webkit-search-cancel-button]:appearance-none"
        />
        {query && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear search"
            className="absolute top-1/2 right-1.5 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-ink-700 transition hover:bg-white hover:text-ink-900"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  )
}

function CategoryTabs({ tabsRef, category, searching, onPick }) {
  return (
    <div ref={tabsRef} role="group" aria-label="Menu categories" className="scroll-thin flex gap-2 overflow-x-auto px-4 pb-3">
      {MENU_TABS.map((c) => {
        const on = !searching && c === category
        return (
          <button
            key={c}
            type="button"
            aria-pressed={on}
            onClick={() => onPick(c)}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-bold transition ${
              on ? 'bg-ink-900 text-white shadow-soft' : 'bg-white text-ink-700 ring-1 ring-line-strong hover:bg-paper-2 hover:text-ink-900'
            }`}
          >
            <span aria-hidden="true">{TAB_EMOJI[c]}</span>
            {c}
            <span className={`mono text-[11px] ${on ? 'text-white' : 'text-ink-500'}`} aria-hidden="true">
              {tabCount[c]}
            </span>
          </button>
        )
      })}
    </div>
  )
}

function EmptySearch({ query, onClear, onSuggest }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="grid size-16 place-items-center rounded-2xl bg-saffron-50 text-saffron-700 ring-1 ring-saffron-200">
        <SearchX className="size-7" aria-hidden="true" />
      </span>
      <p className="mt-4 max-w-full text-base font-bold break-words text-ink-900">No dishes match ‘{query}’</p>
      <p className="mt-1 text-sm text-ink-500">Check the spelling, or try one of these.</p>
      <ul className="mt-4 flex flex-wrap justify-center gap-2">
        {SUGGESTIONS.map((s) => (
          <li key={s}>
            <button type="button" onClick={(e) => onSuggest(s, e)} className="chip chip-neutral cursor-pointer py-1.5 text-[13px] hover:bg-white hover:text-ink-900">
              {s}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={onClear} className="btn-secondary mt-5 px-5 py-2.5">
        <X className="size-4" aria-hidden="true" />
        Clear search
      </button>
    </div>
  )
}

export default function MenuScreen() {
  const g = useGuest()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(ALL)
  // One detail sheet at a time; `n` re-mounts it per opening so its options start fresh.
  const [sheet, setSheet] = useState({ n: 0, kind: null, id: null, open: false })
  const inputRef = useRef(null)
  const tabsRef = useRef(null)

  const q = query.trim()
  const searching = q.length > 0
  const { dishes, combos } = searching ? searchMenu(query) : browse(category)
  const status = statusText(query, category, dishes.length, combos.length)
  const announced = useDebounced(status)

  // A new category, or starting / ending a search, starts the list at the top.
  useEffect(() => {
    if (window.scrollY > 0) window.scrollTo({ top: 0 })
  }, [category, searching])

  // Keep the chosen category pill in view inside the scrolling strip.
  useEffect(() => {
    const el = tabsRef.current?.querySelector('[aria-pressed="true"]')
    el?.scrollIntoView?.({ block: 'nearest', inline: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }, [category])

  const pick = (c) => {
    setCategory(c)
    setQuery('')
  }
  const clear = () => {
    setQuery('')
    inputRef.current?.focus()
  }
  // The suggestion button disappears with the empty state; keyboard users go back to the field.
  const suggest = (s, e) => {
    setQuery(s)
    if (e.detail === 0) inputRef.current?.focus()
  }
  // "See all" lives in the strip that is about to unmount: move focus to the Combos pill.
  const seeAllCombos = () => {
    pick(COMBOS_TAB)
    afterRender(() => tabsRef.current?.querySelector('[aria-pressed="true"]')?.focus())
  }

  const openDish = (id) => setSheet((s) => ({ n: s.n + 1, kind: 'dish', id, open: true }))
  const openCombo = (id) => setSheet((s) => ({ n: s.n + 1, kind: 'combo', id, open: true }))
  const closeSheet = () => setSheet((s) => ({ ...s, open: false }))

  const quickAdd = (line) => {
    g.addToCart(line)
    toast(addedText(line), { tone: 'success' })
  }

  const dishRow = (d, extra) => (
    <DishRow
      key={d.id}
      dish={d}
      query={query}
      inCart={dishQtyInCart(g.cart, d.id)}
      onOpen={() => openDish(d.id)}
      onQuickAdd={() => quickAdd(dishLine(d))}
      {...extra}
    />
  )
  const comboRow = (c) => (
    <ComboRow key={c.id} combo={c} query={query} inCart={comboQtyInCart(g.cart, c.id)} onOpen={() => openCombo(c.id)} onQuickAdd={() => quickAdd(comboLine(c))} />
  )

  let content
  if (searching && !dishes.length && !combos.length) {
    content = <EmptySearch query={q} onClear={clear} onSuggest={suggest} />
  } else if (searching) {
    content = (
      <>
        {dishes.length > 0 && (
          <Section title="Dishes" count={dishes.length}>
            <ul className="divide-y divide-line">{dishes.map((d) => dishRow(d, { showCategory: true }))}</ul>
          </Section>
        )}
        {combos.length > 0 && (
          <Section title="Combo deals" count={combos.length}>
            <ul className="divide-y divide-line">{combos.map(comboRow)}</ul>
          </Section>
        )}
      </>
    )
  } else if (category === COMBOS_TAB) {
    content = (
      <Section title="Combo deals" note={`Dishes that go well together, for one price. Save up to ${formatINR(MAX_SAVING)}.`}>
        <ul className="divide-y divide-line">{combos.map(comboRow)}</ul>
      </Section>
    )
  } else if (category === ALL) {
    content = (
      <>
        <section aria-labelledby="menu-combos-title" className="pt-5">
          <div className="flex items-end justify-between gap-3 px-4">
            <div>
              <h2 id="menu-combos-title" className="font-display text-lg font-bold tracking-tight text-ink-900">
                Combo deals
              </h2>
              <p className="text-sm text-ink-500">Save up to {formatINR(MAX_SAVING)}</p>
            </div>
            <button
              type="button"
              onClick={seeAllCombos}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-2.5 py-1.5 text-[13px] font-bold text-tomato-700 hover:bg-tomato-50"
            >
              See all
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
          <ul className="scroll-thin mt-3 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2">
            {COMBOS.map((c) => (
              <ComboStripCard
                key={c.id}
                combo={c}
                inCart={comboQtyInCart(g.cart, c.id)}
                onOpen={() => openCombo(c.id)}
                onQuickAdd={() => quickAdd(comboLine(c))}
              />
            ))}
          </ul>
        </section>
        {groupByCategory(dishes).map((grp) => (
          <Section key={grp.category} title={grp.category} count={grp.dishes.length}>
            <ul className="divide-y divide-line">{grp.dishes.map((d) => dishRow(d))}</ul>
          </Section>
        ))}
      </>
    )
  } else {
    content = (
      <Section title={category} count={dishes.length}>
        <ul className="divide-y divide-line">{dishes.map((d) => dishRow(d))}</ul>
      </Section>
    )
  }

  return (
    <div>
      <GuestHeader title="Menu">
        <SearchField inputRef={inputRef} query={query} setQuery={setQuery} onClear={clear} />
        <CategoryTabs tabsRef={tabsRef} category={category} searching={searching} onPick={pick} />
      </GuestHeader>

      <p className="flex min-w-0 items-center gap-1.5 border-b border-line bg-paper px-4 py-2 text-xs font-semibold text-ink-700">
        {searching ? (
          <Search className="size-3.5 shrink-0 text-saffron-700" aria-hidden="true" />
        ) : (
          <ListFilter className="size-3.5 shrink-0 text-saffron-700" aria-hidden="true" />
        )}
        <span className="truncate">{status}</span>
      </p>
      <p className="sr-only" aria-live="polite">
        {announced}
      </p>

      {content}

      {/* room for the floating waiter button above the cart bar */}
      <div className="h-16" aria-hidden="true" />

      {sheet.kind === 'dish' && <DishSheet key={sheet.n} dish={byId[sheet.id]} open={sheet.open} onClose={closeSheet} />}
      {sheet.kind === 'combo' && <ComboSheet key={sheet.n} combo={comboById[sheet.id]} open={sheet.open} onClose={closeSheet} />}
    </div>
  )
}
