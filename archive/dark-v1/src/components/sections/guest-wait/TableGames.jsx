import { useId, useRef, useState } from 'react'
import { CakeSlice, Gamepad2, Sparkles } from 'lucide-react'
import SpiceTrivia from './SpiceTrivia.jsx'
import DessertWheel from './DessertWheel.jsx'

const GAMES = [
  { id: 'trivia', label: 'Spice Trivia', icon: Sparkles },
  { id: 'wheel', label: 'Dessert Wheel', icon: CakeSlice },
]

/** Card hosting the table mini-games behind an accessible tab switch. Panels stay mounted to keep progress. */
export default function TableGames({ onEarn, className = '' }) {
  const [active, setActive] = useState('trivia')
  const uid = useId()
  const tabRefs = useRef({})

  function onKeyDown(e) {
    const i = GAMES.findIndex((g) => g.id === active)
    let next = null
    if (e.key === 'ArrowRight') next = GAMES[(i + 1) % GAMES.length]
    else if (e.key === 'ArrowLeft') next = GAMES[(i - 1 + GAMES.length) % GAMES.length]
    else if (e.key === 'Home') next = GAMES[0]
    else if (e.key === 'End') next = GAMES.at(-1)
    if (!next) return
    e.preventDefault()
    setActive(next.id)
    tabRefs.current[next.id]?.focus()
  }

  return (
    <article className={`card-cream relative overflow-hidden p-6 sm:p-8 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="chip chip-cream">
            <Gamepad2 className="size-3.5 text-ember-600" aria-hidden="true" />
            Table mini-games
          </span>
          <h3 className="h-card mt-3">Play while the kitchen cooks</h3>
        </div>
        <div
          role="tablist"
          aria-label="Table mini-games"
          className="inline-flex rounded-full bg-char-900/[0.06] p-1"
          onKeyDown={onKeyDown}
        >
          {GAMES.map((g) => {
            const on = active === g.id
            const Icon = g.icon
            return (
              <button
                key={g.id}
                ref={(el) => {
                  tabRefs.current[g.id] = el
                }}
                type="button"
                role="tab"
                id={`${uid}-tab-${g.id}`}
                aria-selected={on}
                aria-controls={`${uid}-panel-${g.id}`}
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(g.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold whitespace-nowrap transition sm:text-sm ${
                  on ? 'bg-char-900 text-cream-50' : 'text-char-600 hover:text-char-900'
                }`}
              >
                <Icon className={`size-3.5 ${on ? 'text-ember-400' : ''}`} aria-hidden="true" />
                {g.label}
              </button>
            )
          })}
        </div>
      </div>

      {GAMES.map((g) => (
        <div
          key={g.id}
          role="tabpanel"
          id={`${uid}-panel-${g.id}`}
          aria-labelledby={`${uid}-tab-${g.id}`}
          hidden={active !== g.id}
          className="mt-6"
        >
          {g.id === 'trivia' ? <SpiceTrivia onEarn={onEarn} /> : <DessertWheel onEarn={onEarn} />}
        </div>
      ))}
    </article>
  )
}
