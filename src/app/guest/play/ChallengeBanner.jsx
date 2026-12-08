import { ArrowDown, Swords } from 'lucide-react'
import { mmss } from '../../store/selectors.js'
import { CHALLENGE_BONUS, CHALLENGE_TARGET, CHALLENGE_TTL_MS, TRIVIA_ROUND, gameLabel, tableLabel } from './playData.js'

/**
 * Another table's challenge, shown above the games.
 *   kind 'open'    "Table 7 challenged you to Spice Trivia" → Accept / Decline
 *   kind 'active'  this phone is playing it → reminder (+ jump back to the questions)
 */
export default function ChallengeBanner({ kind, challenge, table, now, onTrivia, onAccept, onDecline, onResume }) {
  const from = tableLabel(challenge.from)
  const game = challenge.gameLabel ?? gameLabel(challenge.game)

  if (kind === 'active') {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-plum-50 p-3 ring-1 ring-plum-200">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-plum-600 text-white">
          <Swords className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm leading-snug font-bold text-ink-900">
            Challenge on: {game} vs {from}
          </p>
          <p className="text-xs leading-snug text-ink-700">
            Get {CHALLENGE_TARGET} of {TRIVIA_ROUND} right to win +{CHALLENGE_BONUS} for {tableLabel(table)}.
          </p>
        </div>
        {!onTrivia && (
          <button
            type="button"
            onClick={onResume}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-plum-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-plum-700"
          >
            Back to it
            <ArrowDown className="size-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    )
  }

  const left = challenge.at + CHALLENGE_TTL_MS - now
  return (
    <section aria-label={`Challenge from ${from}`} className="rounded-3xl bg-plum-50 p-4 ring-1 ring-plum-200">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-plum-600 text-white motion-safe:animate-wiggle">
          <Swords className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-base leading-snug font-bold text-ink-900">
            {from} challenged you to {game}
          </p>
          <p className="mt-1 text-sm leading-snug text-ink-700">
            Get {CHALLENGE_TARGET} of {TRIVIA_ROUND} right and {tableLabel(table)} wins +{CHALLENGE_BONUS} game points.
          </p>
          {left > 0 && (
            <p className="mono mt-1 text-[11px] font-semibold text-plum-700">
              Expires in <span>{mmss(left)}</span>
            </p>
          )}
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onAccept(challenge)}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-plum-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-plum-700 active:scale-[0.98]"
        >
          <Swords className="size-4" aria-hidden="true" />
          Accept
        </button>
        <button type="button" onClick={() => onDecline(challenge)} className="btn-secondary px-4 py-2.5">
          Decline
        </button>
      </div>
    </section>
  )
}
