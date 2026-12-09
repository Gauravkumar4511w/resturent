import { useEffect, useId, useRef, useState } from 'react'
import { Shuffle } from 'lucide-react'
import { play } from './hooks.js'
import {
  FIRST_DECK,
  MEMORY_COLS,
  MEMORY_PAIRS,
  MEMORY_PAIR_POINTS,
  memoryBonus,
  memoryVerdict,
  newDeck,
} from './gameData.js'

const FLIP_BACK_MS = 950

/**
 * Memory Match on a board that lies back in 3D. Cards are real two-sided
 * objects: they flip on rotateY, lift off the board toward you while face up,
 * and settle back down when matched. Clearing the board sends a wave across it.
 * Keyboard: one card is in the tab order; arrow keys, Home and End move between
 * cards; Enter/Space flips. Reduced motion: flips are instant, no wave.
 */
export default function MemoryMatch({ onScore }) {
  const [deck, setDeck] = useState(FIRST_DECK)
  const [open, setOpen] = useState([]) // indices face up but not matched (max 2)
  const [matched, setMatched] = useState([]) // dish ids
  const [moves, setMoves] = useState(0)
  const [earned, setEarned] = useState(0)
  const [msg, setMsg] = useState('')
  const [focusIdx, setFocusIdx] = useState(0)
  const cardRefs = useRef([])
  const helpId = useId()

  const won = matched.length === MEMORY_PAIRS

  // A wrong pair stays visible for a moment, then turns back over.
  useEffect(() => {
    if (open.length !== 2) return
    const t = setTimeout(() => setOpen([]), FLIP_BACK_MS)
    return () => clearTimeout(t)
  }, [open])

  // Board cleared: a wave of cards hops off the board, one after another.
  useEffect(() => {
    if (!won) return
    const anims = cardRefs.current.map((el, i) =>
      play(
        el,
        [
          { transform: 'translateZ(0) rotateX(0deg)' },
          { transform: 'translateZ(34px) rotateX(-16deg)', offset: 0.45 },
          { transform: 'translateZ(0) rotateX(0deg)' },
        ],
        { duration: 640, delay: 380 + ((i % MEMORY_COLS) + Math.floor(i / MEMORY_COLS)) * 70 },
      ),
    )
    return () => anims.forEach((a) => a?.cancel())
  }, [won])

  function flip(i) {
    const card = deck[i]
    if (won || matched.includes(card.id) || open.includes(i)) return
    if (open.length !== 1) {
      // Nothing open, or a wrong pair still showing: start a fresh turn.
      setOpen([i])
      setMsg(`${card.name}. Now find its twin.`)
      return
    }
    const j = open[0]
    const nextMoves = moves + 1
    setMoves(nextMoves)
    if (deck[j].id === card.id) {
      const nextMatched = [...matched, card.id]
      setMatched(nextMatched)
      setOpen([])
      if (nextMatched.length === MEMORY_PAIRS) {
        const bonus = memoryBonus(nextMoves)
        setEarned((e) => e + MEMORY_PAIR_POINTS + bonus)
        onScore?.(MEMORY_PAIR_POINTS + bonus)
        setMsg(`${memoryVerdict(nextMoves)}! All ${MEMORY_PAIRS} pairs in ${nextMoves} moves. +${bonus} bonus.`)
      } else {
        setEarned((e) => e + MEMORY_PAIR_POINTS)
        onScore?.(MEMORY_PAIR_POINTS)
        setMsg(`Pair! ${card.name}. +${MEMORY_PAIR_POINTS}`)
      }
    } else {
      setOpen([j, i])
      setMsg(`No match: ${deck[j].name} and ${card.name}.`)
    }
  }

  function reset() {
    setDeck(newDeck())
    setOpen([])
    setMatched([])
    setMoves(0)
    setEarned(0)
    setMsg('New deck. Find the pairs.')
  }

  function onKeyDown(e) {
    const i = cardRefs.current.indexOf(document.activeElement)
    if (i < 0) return
    const last = deck.length - 1
    const target = {
      ArrowRight: Math.min(last, i + 1),
      ArrowLeft: Math.max(0, i - 1),
      ArrowDown: i + MEMORY_COLS <= last ? i + MEMORY_COLS : i,
      ArrowUp: i - MEMORY_COLS >= 0 ? i - MEMORY_COLS : i,
      Home: 0,
      End: last,
    }[e.key]
    if (target == null) return
    e.preventDefault()
    setFocusIdx(target)
    cardRefs.current[target]?.focus()
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <p className="gmono text-[11px] font-bold tracking-wider text-ink-500 uppercase">Find the pairs</p>
        <div className="flex gap-1.5">
          <span className="pill gmono bg-canvas-2 px-2.5 py-0.5 text-[11px] text-ink-700 ring-1 ring-line">
            Moves <span className="font-bold text-ink-900">{moves}</span>
          </span>
          <span className="pill gmono bg-plum-50 px-2.5 py-0.5 text-[11px] text-plum-700 ring-1 ring-plum-200">
            Pairs{' '}
            <span className="font-bold">
              {matched.length}/{MEMORY_PAIRS}
            </span>
          </span>
        </div>
      </div>

      <p id={helpId} className="sr-only">
        12 cards in 3 rows of 4. Use the arrow keys to move between cards and Enter to turn one over.
      </p>

      {/* The board (flat well) with the cards laid back in 3D on it; open cards lift toward you. */}
      <div className="rounded-2xl bg-canvas-2 p-2 ring-1 ring-line perspective-[900px] inset-shadow-[0_2px_6px_rgb(29_25_21/0.08)]">
        <div
          role="group"
          aria-label="Memory cards"
          aria-describedby={helpId}
          onKeyDown={onKeyDown}
          className="grid origin-bottom rotate-x-12 grid-cols-4 gap-2 transform-3d"
        >
          {deck.map((card, i) => {
            const isMatched = matched.includes(card.id)
            const isOpen = open.includes(i)
            const faceUp = isMatched || isOpen
            const wrong = open.length === 2 && isOpen
            const lift = isMatched ? 'rotate-y-180 translate-z-1' : isOpen ? 'rotate-y-180 translate-z-8' : 'group-hover:translate-z-3'
            const front = isMatched
              ? 'bg-basil-50 ring-basil-500'
              : wrong
                ? 'bg-tomato-50 ring-tomato-500 shadow-[0_18px_24px_-12px_rgb(29_25_21/0.45)]'
                : 'bg-white ring-plum-300 shadow-[0_18px_24px_-12px_rgb(29_25_21/0.45)]'
            return (
              <button
                key={card.key}
                ref={(el) => {
                  cardRefs.current[i] = el
                }}
                type="button"
                tabIndex={i === focusIdx ? 0 : -1}
                onFocus={() => setFocusIdx(i)}
                onClick={() => flip(i)}
                aria-label={
                  faceUp ? `Card ${i + 1}, ${card.name}${isMatched ? ', matched' : ''}` : `Card ${i + 1}, face down`
                }
                aria-disabled={faceUp || won}
                className="group relative aspect-square cursor-pointer rounded-xl transform-3d aria-disabled:cursor-default"
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-0 transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] transform-3d ${lift}`}
                >
                  {/* back */}
                  <span className="absolute inset-0 grid place-items-center overflow-hidden rounded-xl bg-linear-to-br from-plum-500 to-plum-700 backface-hidden [box-shadow:inset_0_1px_0_rgb(255_255_255/0.35),inset_0_-3px_0_rgb(0_0_0/0.18),0_4px_8px_-4px_rgb(29_25_21/0.4)] group-hover:[box-shadow:inset_0_1px_0_rgb(255_255_255/0.35),inset_0_-3px_0_rgb(0_0_0/0.18),0_12px_16px_-8px_rgb(29_25_21/0.45)]">
                    <span className="absolute inset-1.5 rounded-lg border border-dashed border-white/40" />
                    <span className="absolute -top-3 -right-3 size-8 rounded-full bg-white/15" />
                    <span className="font-serif text-2xl leading-none text-white italic">?</span>
                  </span>
                  {/* front */}
                  <span
                    className={`absolute inset-0 grid rotate-y-180 place-items-center rounded-xl ring-2 backface-hidden ring-inset ${front}`}
                  >
                    <span className="text-[1.55rem] leading-none">{card.emoji}</span>
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <p aria-live="polite" className={`min-h-10 text-xs leading-snug font-bold ${won ? 'text-basil-700' : 'text-ink-700'}`}>
        {msg || 'Tap a card, then find its twin.'}
        {won && <span className="block font-semibold text-ink-700">+{earned} to Table 5 this game.</span>}
      </p>

      <button type="button" onClick={reset} className={`${won ? 'btn-clay-ink' : 'btn-clay-light'} btn-sm w-full`}>
        <Shuffle className="size-4" aria-hidden="true" />
        {won ? 'Play again' : 'New deck'}
      </button>
    </div>
  )
}
