import { useEffect, useRef } from 'react'
import { RotateCcw, Swords, Trophy } from 'lucide-react'
import { TABLE } from '../../../data/table.js'
import { CHALLENGE, GAME_BY_ID, tableLabel } from './gameData.js'

/** "Table 7 challenged you to Spice Trivia" — open → accepted → won/lost (or passed on). */
export default function ChallengeBanner({ challenge, onAccept, onDismiss, onRestore }) {
  const from = tableLabel(CHALLENGE.from)
  const game = GAME_BY_ID[CHALLENGE.game].label
  const { status, points } = challenge
  const acceptRef = useRef(null)
  const restoreRef = useRef(null)
  const focusAfter = useRef(null) // which button to focus once the status has changed

  // "Not now" and "Take it after all" replace the button that was pressed; keep focus in the banner.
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
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-paper-2 px-4 py-3 ring-1 ring-line">
        <p className="text-sm text-ink-700">You passed on {from}’s challenge.</p>
        <button
          ref={restoreRef}
          type="button"
          onClick={restore}
          className="cursor-pointer text-sm font-bold text-plum-700 underline-offset-4 hover:underline"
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

  const tone = {
    open: 'bg-plum-50 ring-plum-200',
    accepted: 'bg-plum-50 ring-plum-200',
    won: 'bg-basil-50 ring-basil-200',
    lost: 'bg-tomato-50 ring-tomato-100',
  }[status]
  const tile = {
    open: 'bg-plum-600 text-white',
    accepted: 'bg-plum-600 text-white',
    won: 'bg-basil-600 text-white',
    lost: 'bg-tomato-600 text-white',
  }[status]
  const Icon = status === 'won' ? Trophy : Swords

  return (
    <div className={`rounded-3xl p-4 ring-1 sm:p-5 ${tone}`}>
      <div className="flex items-start gap-3.5">
        <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${tile} ${status === 'open' ? 'motion-safe:animate-wiggle' : ''}`}>
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1" aria-live="polite">
          <p className="font-display text-base leading-snug font-bold text-ink-900">{copy.title}</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-700">{copy.body}</p>
        </div>
      </div>
      {status === 'open' && (
        <div className="mt-4 flex flex-wrap gap-2 sm:pl-[3.6rem]">
          <button
            ref={acceptRef}
            type="button"
            onClick={onAccept}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-plum-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-plum-700 active:scale-[0.98]"
          >
            <Swords className="size-4" aria-hidden="true" />
            Accept challenge
          </button>
          <button type="button" onClick={dismiss} className="btn-secondary px-4 py-2">
            Not now
          </button>
        </div>
      )}
      {status === 'lost' && (
        <div className="mt-4 sm:pl-[3.6rem]">
          <button type="button" onClick={onAccept} className="btn-ink px-4 py-2">
            <RotateCcw className="size-4" aria-hidden="true" />
            Rematch
          </button>
        </div>
      )}
    </div>
  )
}
