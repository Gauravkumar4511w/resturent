import { useEffect, useRef } from 'react'
import { Shuffle } from 'lucide-react'
import { useSessionState } from '../../ui/hooks.js'
import { MEMORY_COLS, MEMORY_FLIP_BACK_MS, MEMORY_PAIRS, MEMORY_PAIR_POINTS, memoryBonus, newMemoryGame } from './playData.js'

/**
 * Flip dish cards to find the six pairs. Every pair scores, and clearing the
 * board in fewer moves earns a bonus. Arrow keys move between cards; Enter or
 * Space flips. The board is kept per tab, so it survives switching screens.
 */
export default function MemoryMatch({ storageKey, onScore }) {
  const [g, setG] = useSessionState(storageKey, newMemoryGame)
  const cardRefs = useRef([])
  const won = g.matched.length === MEMORY_PAIRS
  // A string, not the array: the array is new after every session-storage read.
  const wrongPair = g.open.length === 2 ? g.open.join() : ''

  // A wrong pair stays visible for a moment, then turns back over.
  useEffect(() => {
    if (!wrongPair) return
    const t = setTimeout(() => setG((x) => ({ ...x, open: [] })), MEMORY_FLIP_BACK_MS)
    return () => clearTimeout(t)
  }, [wrongPair, setG])

  function flip(i) {
    const card = g.deck[i]
    if (won || g.matched.includes(card.id) || g.open.includes(i)) return
    if (g.open.length !== 1) {
      // Nothing open, or a wrong pair still showing: start a fresh turn.
      setG({ ...g, open: [i], msg: `${card.name}. Now find its twin.` })
      return
    }
    const j = g.open[0]
    const moves = g.moves + 1
    if (g.deck[j].id === card.id) {
      const matched = [...g.matched, card.id]
      if (matched.length === MEMORY_PAIRS) {
        const bonus = memoryBonus(moves)
        onScore(MEMORY_PAIR_POINTS + bonus)
        setG({ ...g, open: [], matched, moves, msg: `All ${MEMORY_PAIRS} pairs in ${moves} moves! +${MEMORY_PAIR_POINTS} and a +${bonus} bonus.` })
      } else {
        onScore(MEMORY_PAIR_POINTS)
        setG({ ...g, open: [], matched, moves, msg: `Pair! ${card.name}. +${MEMORY_PAIR_POINTS} game points.` })
      }
    } else {
      setG({ ...g, open: [j, i], moves, msg: `No match: ${g.deck[j].name} and ${card.name}.` })
    }
  }

  function reset() {
    setG({ ...newMemoryGame(), msg: 'New board. Find the pairs.' })
  }

  function onKeyDown(e) {
    const i = cardRefs.current.indexOf(document.activeElement)
    if (i < 0) return
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: MEMORY_COLS, ArrowUp: -MEMORY_COLS }[e.key]
    if (!step) return
    const n = i + step
    if (n < 0 || n >= g.deck.length) return
    e.preventDefault()
    cardRefs.current[n]?.focus()
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <p className="mono text-[11px] font-bold tracking-wider text-ink-500 uppercase">Find the pairs</p>
        <div className="flex gap-1.5">
          <span className="chip chip-neutral mono px-2.5 py-0.5 text-[11px]">
            Moves <span className="font-bold text-ink-900">{g.moves}</span>
          </span>
          <span className="chip bg-plum-50 px-2.5 py-0.5 font-mono text-[11px] text-plum-700 ring-1 ring-plum-200">
            Pairs{' '}
            <span className="font-bold">
              {g.matched.length}/{MEMORY_PAIRS}
            </span>
          </span>
        </div>
      </div>

      <div role="group" aria-label="Memory cards. Use the arrow keys to move between cards." className="grid grid-cols-4 gap-2" onKeyDown={onKeyDown}>
        {g.deck.map((card, i) => {
          const isMatched = g.matched.includes(card.id)
          const faceUp = isMatched || g.open.includes(i)
          const wrong = g.open.length === 2 && g.open.includes(i)
          return (
            <button
              key={card.key}
              ref={(el) => {
                cardRefs.current[i] = el
              }}
              type="button"
              onClick={() => flip(i)}
              aria-label={faceUp ? `${card.name}${isMatched ? ', matched' : ''}` : `Card ${i + 1}, face down`}
              aria-disabled={faceUp}
              className="group relative aspect-square cursor-pointer rounded-xl perspective-[600px] aria-disabled:cursor-default"
            >
              <span className={`absolute inset-0 transition-transform duration-500 ease-out transform-3d ${faceUp ? 'rotate-y-180' : ''}`}>
                {/* back */}
                <span className="absolute inset-0 grid place-items-center overflow-hidden rounded-xl bg-plum-600 shadow-soft backface-hidden group-hover:bg-plum-700">
                  <span className="absolute inset-1.5 rounded-lg border border-dashed border-white/35" aria-hidden="true" />
                  <span className="font-display text-lg font-bold text-white" aria-hidden="true">
                    ?
                  </span>
                </span>
                {/* front */}
                <span
                  className={`absolute inset-0 grid rotate-y-180 place-items-center rounded-xl text-[1.65rem] ring-2 backface-hidden ${
                    isMatched ? 'bg-basil-50 ring-basil-500' : wrong ? 'bg-tomato-50 ring-tomato-400' : 'bg-white ring-plum-300'
                  }`}
                  aria-hidden="true"
                >
                  {card.emoji}
                </span>
              </span>
            </button>
          )
        })}
      </div>

      <p aria-live="polite" className={`min-h-5 text-xs font-bold ${won ? 'text-basil-700' : 'text-ink-700'}`}>
        {g.msg || 'Tap a card, then find its twin.'}
      </p>

      <button type="button" onClick={reset} className={won ? 'btn-ink w-full py-2' : 'btn-secondary w-full py-2'}>
        <Shuffle className="size-4" aria-hidden="true" />
        {won ? 'Play again' : 'New board'}
      </button>
    </div>
  )
}
