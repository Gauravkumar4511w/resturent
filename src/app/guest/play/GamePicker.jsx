import { GAMES } from './playData.js'

/**
 * Tabs that switch between the games. Arrow keys / Home / End move between
 * tabs. Panels use ids `${idBase}-panel-${game}`. `tabRefs` gets each tab button
 * so the screen can hand focus back to the selected tab.
 */
export default function GamePicker({ value, onChange, idBase, tabRefs }) {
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
    tabRefs.current[next.id]?.focus()
  }

  return (
    <div role="tablist" aria-label="Games" onKeyDown={onKeyDown} className="grid grid-cols-3 gap-1 rounded-2xl bg-paper-2 p-1 ring-1 ring-line">
      {GAMES.map((g) => {
        const on = g.id === value
        return (
          <button
            key={g.id}
            ref={(el) => {
              tabRefs.current[g.id] = el
            }}
            type="button"
            role="tab"
            id={`${idBase}-tab-${g.id}`}
            aria-controls={`${idBase}-panel-${g.id}`}
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(g.id)}
            className={`flex cursor-pointer flex-col items-center gap-0.5 rounded-xl px-1 py-2 text-center text-xs leading-tight font-bold transition ${
              on ? 'bg-white text-ink-900 shadow-soft ring-1 ring-line' : 'text-ink-700 hover:bg-white/70 hover:text-ink-900'
            }`}
          >
            <span className="text-lg leading-none" aria-hidden="true">
              {g.emoji}
            </span>
            {g.label}
          </button>
        )
      })}
    </div>
  )
}
