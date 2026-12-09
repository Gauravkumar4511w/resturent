import { useEffect, useRef } from 'react'
import { RotateCcw, Swords, Trophy } from 'lucide-react'
import { TABLE } from '../../../data/table.js'
import { CHALLENGE, GAME_BY_ID, tableLabel } from './gameData.js'

const TONE = {
  open: 'from-plum-100/90 to-white/70',
  accepted: 'from-plum-100/90 to-white/70',
  won: 'from-basil-100/90 to-white/70',
  lost: 'from-tomato-100/90 to-white/70',
}
const TILE = {
  open: 'from-plum-500 to-plum-700 shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_3px_0_#3b2570]',
  accepted: 'from-plum-500 to-plum-700 shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_3px_0_#3b2570]',
  won: 'from-basil-500 to-basil-700 shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_3px_0_#134a2a]',
  lost: 'from-tomato-500 to-tomato-700 shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_3px_0_var(--color-tomato-800)]',
}

/**
 * "Table 7 challenged you to Spice Trivia" — a glass notification that floats
 * at depth over the leaderboard: open → accepted → won/lost (or passed on).
 */
export default function Challenge({ challenge, onAccept, onDismiss, onRestore }) {
  const from = tableLabel(CHALLENGE.from)
  const game = GAME_BY_ID[CHALLENGE.game].label
  const { status, points } = challenge
  const acceptRef = useRef(null)
  const restoreRef = useRef(null)
  const focusAfter = useRef(null) // which button to focus once the status has changed

  // "Not now" and "Take it after all" replace the button that was pressed; keep focus here.
  useEffect(() => {
    const target = focusAfter.current === 'restore' ? restoreRef : focusAfter.current === 'accept' ? acceptRef : null
    focusAfter.current = null
    target?.current?.focus()
  }, [status])

  function dismiss() {
    focusAfter.current = 'restore'
    onDismiss?.()
  }

  function restore() {
    focusAfter.current = 'accept'
    onRestore?.()
  }

  if (status === 'dismissed') {
    return (
      <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <p className="text-sm text-ink-700">You passed on {from}’s challenge.</p>
        <button
          ref={restoreRef}
          type="button"
          onClick={restore}
          className="cursor-pointer text-sm font-bold text-plum-700 underline decoration-plum-300 underline-offset-4 hover:decoration-plum-700"
        >
          Take it after all
        </button>
      </div>
    )
  }

  const copy = {
    open: {
      title: `${from} challenged you to ${game}`,
      body: `They scored ${CHALLENGE.target}. Beat it and ${TABLE.label} gets +${CHALLENGE.bonus} on the leaderboard.`,
    },
    accepted: {
      title: `Challenge on: ${game} vs ${from}`,
      body: `Score more than ${CHALLENGE.target} this round. The questions are on your phone.`,
    },
    won: {
      title: `You beat ${from}!`,
      body: `${points} to ${CHALLENGE.target} in ${game}. ${TABLE.label} gets +${CHALLENGE.bonus} on the leaderboard.`,
    },
    lost: {
      title: `${from} holds on`,
      body: `${CHALLENGE.target} to ${points} in ${game}. One more go?`,
    },
  }[status]
  const Icon = status === 'won' ? Trophy : Swords

  return (
    <div className={`glass rounded-3xl bg-linear-to-br p-4 sm:p-5 ${TONE[status]}`}>
      <div className="flex items-start gap-3.5">
        <span
          className={`grid size-11 shrink-0 place-items-center rounded-2xl bg-linear-to-b text-white ${TILE[status]} ${
            status === 'open' ? 'motion-safe:animate-wiggle' : ''
          }`}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] leading-snug font-extrabold tracking-tight text-ink-900">{copy.title}</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-700">{copy.body}</p>
        </div>
      </div>
      {status === 'open' && (
        <div className="mt-4 flex flex-wrap gap-2 sm:pl-[3.6rem]">
          <button ref={acceptRef} type="button" onClick={onAccept} className="btn-clay btn-sm">
            <Swords className="size-4" aria-hidden="true" />
            Accept challenge
          </button>
          <button type="button" onClick={dismiss} className="btn-clay-light btn-sm">
            Not now
          </button>
        </div>
      )}
      {status === 'lost' && (
        <div className="mt-4 sm:pl-[3.6rem]">
          <button type="button" onClick={onAccept} className="btn-clay-ink btn-sm">
            <RotateCcw className="size-4" aria-hidden="true" />
            Rematch
          </button>
        </div>
      )}
    </div>
  )
}
