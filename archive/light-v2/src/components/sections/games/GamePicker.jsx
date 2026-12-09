import { useRef } from 'react'
import { GAMES } from './gameData.js'

/** Tabs that switch between the games on the phone. Panels use ids `${idBase}-panel-${game}`. */
export default function GamePicker({ value, onChange, idBase }) {
  const refs = useRef({})

  function onKeyDown(e) {
    const i = GAMES.findIndex((g) => g.id === value)
    let next = null
    if (e.key === 'ArrowRight') next = GAMES[(i + 1) % GAMES.length]
    else if (e.key === 'ArrowLeft') next = GAMES[(i - 1 + GAMES.length) % GAMES.length]
    else if (e.key === 'Home') next = GAMES[0]
    else if (e.key === 'End') next = GAMES.at(-1)
    if (!next) return
    e.preventDefault()
    onChange(next.id)
    refs.current[next.id]?.focus()
  }

  return (
    <div
      role="tablist"
      aria-label="Games"
      onKeyDown={onKeyDown}
      className="mx-3 mt-3 grid grid-cols-3 gap-1 rounded-2xl bg-paper-2 p-1 ring-1 ring-line"
    >
      {GAMES.map((g) => {
        const on = g.id === value
        return (
          <button
            key={g.id}
            ref={(el) => {
              refs.current[g.id] = el
            }}
            type="button"
            role="tab"
            id={`${idBase}-tab-${g.id}`}
            aria-controls={`${idBase}-panel-${g.id}`}
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(g.id)}
            className={`flex cursor-pointer flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 text-center text-[11px] leading-tight font-bold transition ${
              on ? 'bg-white text-ink-900 shadow-soft ring-1 ring-line' : 'text-ink-700 hover:bg-white/70 hover:text-ink-900'
            }`}
          >
            <span className="text-base leading-none" aria-hidden="true">
              {g.emoji}
            </span>
            {g.label}
          </button>
        )
      })}
    </div>
  )
}
