// 02 · Menu search & categories (D2.1–D2.2).
// A working search field and course tabs in a 3D phone. Every tab shows its count
// (match counts while searching), results are announced, and a 3D ring of course
// cards turns with the tabs.

import { useId, useRef, useState } from 'react'
import { Leaf, ListFilter, Search, Sparkles } from 'lucide-react'
import { FeatureBlock, FloatCard, Phone3D, Tilt } from '../../ui/primitives.jsx'
import { CATEGORIES, MENU } from '../../../data/menu.js'
import CourseRing from './CourseRing.jsx'
import MenuScreen from './MenuScreen.jsx'
import { ALL, SUGGESTIONS, normalize, resultStatus, ringCourse, tabCounts, visibleDishes } from './menuSearch.js'

// Floating callouts sit beside the phone (never over its screen; only where the stage has room)
// and step aside while the visitor uses it.
const FLOAT_FADE = 'transition-opacity duration-300 group-hover/phone:opacity-0 group-focus-within/phone:opacity-0'

const POINTS = [
  {
    icon: Search,
    title: 'Search as you type',
    text: 'Type part of a dish name, like “naan” or “paneer”. The matching letters light up.',
  },
  {
    icon: ListFilter,
    title: 'One tap between courses',
    text: 'Starters, Mains, Breads, Drinks and Desserts sit in a row at the top, each with its dish count.',
  },
  {
    icon: Leaf,
    title: 'The basics on every row',
    text: 'Price, a one-line description, a veg or non-veg mark, and what other guests order most.',
  },
]

function floatText(query, category, counts) {
  const q = query.trim()
  if (q) {
    const n = counts[ALL]
    return n
      ? { title: `${n} ${n === 1 ? 'match' : 'matches'} for “${q}”`, sub: 'Name matches come first' }
      : { title: `Nothing for “${q}”`, sub: 'Clear it and browse instead' }
  }
  if (category === ALL) return { title: `${MENU.length} dishes, ${CATEGORIES.length} courses`, sub: 'Search, or flip the tabs' }
  return { title: `${counts[category]} ${category.toLowerCase()}`, sub: 'Tap another course to switch' }
}

function MenuDemo() {
  const uid = useId()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(ALL)
  const inputRef = useRef(null)

  const searching = normalize(query).length > 0
  const counts = tabCounts(query)
  const dishes = visibleDishes(query, category)
  const status = resultStatus(query, category, dishes.length, counts[ALL])
  const float = floatText(query, category, counts)

  const trySearch = (s) => {
    const on = normalize(query) === s
    setQuery(on ? '' : s)
    setCategory(ALL)
  }

  return (
    <div className="@container">
      <div className="grid items-center gap-10 @min-[44rem]:grid-cols-[minmax(0,380px)_minmax(0,1fr)] @min-[64rem]:grid-cols-[minmax(0,560px)_minmax(0,1fr)]">
        {/* the phone */}
        <div className="relative mx-auto w-full max-w-[330px] @min-[64rem]:mr-0">
          <Tilt restX={4} restY={12} max={6} className="group/phone relative">
            <Phone3D tilt={false} className="transform-3d" label="Menu search on a phone">
              <MenuScreen
                uid={uid}
                query={query}
                onQuery={setQuery}
                category={category}
                onCategory={setCategory}
                counts={counts}
                dishes={dishes}
                status={status}
                inputRef={inputRef}
              />
            </Phone3D>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden transform-3d @min-[64rem]:block">
              <FloatCard
                icon={Search}
                tint="saffron"
                title={float.title}
                sub={float.sub}
                z={64}
                className={`absolute top-[18%] right-[calc(100%+6px)] w-[205px] ${FLOAT_FADE}`}
              />
              <FloatCard
                icon={Leaf}
                tint="basil"
                title="Veg marks on every row"
                sub="Price and a short description too"
                z={40}
                delay="-2.6s"
                className={`absolute right-[calc(100%+6px)] bottom-[18%] w-[200px] ${FLOAT_FADE}`}
              />
            </div>
          </Tilt>
        </div>

        {/* course ring + quick searches */}
        <div className="flex min-w-0 flex-col items-center gap-6">
          <div className="hidden w-full @min-[44rem]:block">
            <CourseRing course={ringCourse(query, category, counts)} counts={counts} searching={searching} onPick={setCategory} />
            <p aria-hidden="true" className="gmono -mt-1 text-center text-[11px] font-semibold tracking-widest text-ink-500 uppercase">
              The course ring turns with the tabs
            </p>
          </div>

          <div className="clay w-full max-w-[380px] p-5">
            <p className="t-title flex items-center gap-2 text-lg">
              <Sparkles className="size-4 text-saffron-700" aria-hidden="true" />
              Try a search
            </p>
            <p className="mt-1 text-sm text-ink-500">Each one types into the phone’s search field.</p>
            <div role="group" aria-label="Example searches" className="mt-4 flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => {
                const on = normalize(query) === s
                return (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={on}
                    onClick={() => trySearch(s)}
                    className={`pill cursor-pointer py-2 text-[13px] font-bold transition ${
                      on
                        ? 'bg-saffron-300 text-ink-900 shadow-[0_3px_0_var(--color-saffron-500)] ring-1 ring-saffron-400'
                        : 'bg-white text-ink-700 shadow-clay ring-1 ring-line-strong hover:-translate-y-0.5'
                    }`}
                  >
                    “{s}”
                  </button>
                )
              })}
            </div>
            <p className="mt-4 text-xs leading-relaxed text-ink-500">“pizza” isn’t on this menu, so it shows the empty state.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function MenuBrowse() {
  return (
    <FeatureBlock
      featureId="menu"
      title={
        <>
          Search by name, <em className="accent">or browse by course.</em>
        </>
      }
      lead="The whole menu sits on the guest’s phone. Type part of a dish name, or flip between Starters, Mains, Breads and Drinks."
      points={POINTS}
      hint="Type a dish or flip the tabs"
    >
      <MenuDemo />
    </FeatureBlock>
  )
}
