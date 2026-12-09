// Memory Feast board — 4 × 4 flip cards on one shared table. Board contract: games/README.md.
// Keyboard: one card is in the tab order; arrow keys / Home / End move, Enter or Space flips.
// Reduced motion: the global CSS turns the flip into an instant swap.
import { useId, useRef, useState } from 'react'
import { haptic } from '../../ui/hooks.js'
import { TILE, cx } from '../../ui/tints.js'
import TurnBanner from '../hub/TurnBanner.jsx'
import { FACE, initials, nameOf, playerOf, playerTint } from '../hub/colors.js'
import { PAIRS, TURN_MS } from './logic.js'

const COLS = 4

function bannerNote(room, state, meId) {
  const l = state.last
  if (!l) return 'Tap two cards to find a matching pair.'
  const who = nameOf(room, l.by, meId)
  if (l.timeout) return `${who} ran out of time.`
  const a = state.cards[l.a]
  const b = state.cards[l.b]
  if (l.match) return `${who} found a pair: ${a.name} +10`
  return `No match: ${a.name} and ${b.name}`
}

export default function Board({ room, state, me, move, now }) {
  const [focusIdx, setFocusIdx] = useState(0)
  const refs = useRef([])
  const helpId = useId()
  const turnId = state.order[state.turn]
  const playing = state.phase === 'play'
  const myTurn = playing && turnId === me?.id && !state.hideAt
  const found = Object.keys(state.matched).length / 2
  const missing = !!state.hideAt

  let mine = 'Your turn — flip 2 cards'
  if (missing) mine = 'No match — turning back…'
  else if (state.open.length === 1) mine = 'Now find its twin'
  else if (state.last?.match && state.last.by === me?.id) mine = 'Pair! Go again — flip 2 more'
  const theirs = (name) => (missing ? `${name} missed — turning back…` : `${name} is flipping…`)
  const done = playing ? null : 'All pairs found!'

  function flip(i) {
    if (!myTurn || state.matched[i] !== undefined || state.open.includes(i)) return
    haptic(10)
    move({ type: 'flip', index: i })
  }

  function onKeyDown(e) {
    const i = refs.current.indexOf(document.activeElement)
    if (i < 0) return
    const last = state.cards.length - 1
    const target = {
      ArrowRight: Math.min(last, i + 1),
      ArrowLeft: Math.max(0, i - 1),
      ArrowDown: i + COLS <= last ? i + COLS : i,
      ArrowUp: i - COLS >= 0 ? i - COLS : i,
      Home: 0,
      End: last,
    }[e.key]
    if (target == null) return
    e.preventDefault()
    setFocusIdx(target)
    refs.current[target]?.focus()
  }

  return (
    <div className="flex flex-col gap-3">
      <TurnBanner room={room} state={state} me={me} now={now} turnMs={TURN_MS} mine={mine} theirs={theirs} note={bannerNote(room, state, me?.id)} done={done} />

      <div className="flex items-center justify-between px-1">
        <p className="font-gmono text-[11px] font-bold tracking-wider text-ink-500 uppercase">Find the pairs</p>
        <span className="rounded-full bg-plum-50 px-2.5 py-1 font-gmono text-[11.5px] font-bold text-plum-700 ring-1 ring-plum-200">
          Pairs {found}/{PAIRS}
        </span>
      </div>

      <p id={helpId} className="sr-only">
        16 cards in 4 rows of 4. Arrow keys move between cards, Enter turns one over.
      </p>
      <div className="rounded-3xl bg-canvas-2 p-2.5 ring-1 ring-line perspective-[900px] inset-shadow-[0_2px_6px_rgb(29_25_21/0.08)]">
        <div role="group" aria-label="Memory cards" aria-describedby={helpId} onKeyDown={onKeyDown} className="grid grid-cols-4 gap-2 transform-3d">
          {state.cards.map((card, i) => {
            const finder = state.matched[i]
            const isMatched = finder !== undefined
            const isOpen = state.open.includes(i)
            const faceUp = isMatched || isOpen
            const wrong = missing && isOpen
            const tint = isMatched ? playerTint(room, finder) : 'neutral'
            const fresh = isMatched && state.last?.match && (state.last.a === i || state.last.b === i)
            const canFlip = myTurn && !faceUp
            // Face-down cards don't carry their dish in the DOM (no peeking); a missed pair keeps
            // it while it flips back.
            const showFace = faceUp || (state.last && !state.last.match && (state.last.a === i || state.last.b === i))
            const label = isMatched
              ? `Card ${i + 1}, ${card.name}, found by ${nameOf(room, finder, me?.id)}`
              : isOpen
                ? `Card ${i + 1}, ${card.name}`
                : `Card ${i + 1}, face down`
            return (
              <button
                key={i}
                ref={(el) => {
                  refs.current[i] = el
                }}
                type="button"
                tabIndex={i === focusIdx ? 0 : -1}
                onFocus={() => setFocusIdx(i)}
                onClick={() => flip(i)}
                aria-label={label}
                aria-disabled={!canFlip}
                className={cx('group relative aspect-square rounded-2xl transform-3d focus-visible:outline-offset-2', canFlip ? 'cursor-pointer' : 'cursor-default')}
              >
                <span
                  aria-hidden="true"
                  className={cx(
                    'absolute inset-0 transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] transform-3d',
                    faceUp ? 'rotate-y-180' : canFlip ? 'group-hover:-translate-y-0.5 group-active:scale-95' : '',
                    isOpen && !wrong && 'translate-z-6',
                  )}
                >
                  {/* back */}
                  <span className={cx('absolute inset-0 grid place-items-center overflow-hidden rounded-2xl bg-linear-to-br from-plum-500 to-plum-700 backface-hidden [box-shadow:inset_0_1px_0_rgb(255_255_255/0.35),inset_0_-3px_0_rgb(0_0_0/0.18),0_4px_8px_-4px_rgb(29_25_21/0.4)]', myTurn && 'ring-2 ring-saffron-300')}>
                    <span className="absolute inset-1.5 rounded-xl border border-dashed border-white/40" />
                    <span className="absolute -top-3 -right-3 size-8 rounded-full bg-white/15" />
                    <span className="font-serif text-[26px] leading-none text-white italic">?</span>
                  </span>
                  {/* front */}
                  <span
                    className={cx(
                      'absolute inset-0 grid rotate-y-180 place-items-center rounded-2xl ring-2 backface-hidden ring-inset',
                      isMatched ? FACE[tint] : wrong ? 'bg-tomato-50 ring-tomato-500' : 'bg-white ring-plum-300 shadow-[0_14px_20px_-10px_rgb(29_25_21/0.45)]',
                    )}
                  >
                    <span className={cx('text-[34px] leading-none', wrong && 'animate-wiggle', fresh && 'animate-pop-in')}>{showFace ? card.emoji : ''}</span>
                    {isMatched && (
                      <span className={cx('absolute right-1 bottom-1 grid size-5 place-items-center rounded-full text-[8.5px] font-bold', TILE[tint])}>
                        {initials(playerOf(room, finder)?.name)}
                      </span>
                    )}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
      {!myTurn && playing && !missing && <p className="px-1 text-center text-[12.5px] font-semibold text-ink-500">Watch closely — remember where each dish is.</p>}
    </div>
  )
}
