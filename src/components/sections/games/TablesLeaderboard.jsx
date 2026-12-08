import { Crown } from 'lucide-react'
import { LiveDot } from '../../ui.jsx'
import { TABLE } from '../../../data/table.js'
import { useCountUp, usePop } from '../../../lib/motion.js'
import { useFlip } from './hooks.js'
import { GAME_BY_ID, TABLE_PLAYERS, ordinal, tableLabel } from './gameData.js'

/**
 * "Table vs table": every table in the room on one live board. Table 5's total
 * is the sum of its four players, so your score moves it; rows slide when the
 * order changes.
 */
export default function TablesLeaderboard({ board, activity, t5Bumps }) {
  const register = useFlip(board.map((r) => r.id).join())
  const max = Math.max(1, board[0].score)

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between gap-3">
        <h3 className="h-card text-lg">Tonight’s tables</h3>
        <LiveDot label="Live" />
      </div>
      <ol className="relative mt-3 space-y-1.5" aria-label="Table leaderboard">
        {board.map((r, idx) => (
          <TableRow
            key={r.id}
            ref={register(r.id)}
            rank={idx + 1}
            id={r.id}
            score={r.score}
            max={max}
            act={activity[r.id]}
            bumps={r.id === TABLE.id ? t5Bumps : activity[r.id].n}
          />
        ))}
      </ol>
      <p className="mt-4 text-xs leading-relaxed text-ink-500">
        {TABLE.label}’s score is everyone at the table added up. Other tables play from their own phones too.
      </p>
    </div>
  )
}

function TableRow({ ref, rank, id, score, max, act, bumps }) {
  const shown = useCountUp(score)
  const popRef = usePop(bumps)
  const mine = id === TABLE.id
  const status = mine
    ? `4 players · that’s you`
    : act.n
      ? `+${act.pts} in ${GAME_BY_ID[act.game].label}`
      : `${TABLE_PLAYERS[id]} players · ${GAME_BY_ID[act.game].label}`

  return (
    <li
      ref={ref}
      className={`flex items-center gap-3 rounded-2xl px-3 py-2 ${mine ? 'bg-tomato-50 ring-2 ring-tomato-300' : 'bg-white ring-1 ring-line'}`}
    >
      <span className="grid w-5 shrink-0 place-items-center">
        {rank === 1 ? (
          <Crown className="size-4 text-saffron-700" aria-hidden="true" />
        ) : (
          <span className="mono text-xs font-bold text-ink-500" aria-hidden="true">
            {rank}
          </span>
        )}
        <span className="sr-only">{ordinal(rank)}</span>
      </span>
      <span
        className={`mono grid size-9 shrink-0 place-items-center rounded-xl text-xs font-extrabold ${
          mine ? 'bg-tomato-600 text-white' : 'bg-paper-2 text-ink-700 ring-1 ring-line'
        }`}
        aria-hidden="true"
      >
        {id}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-sm font-bold text-ink-900">
          {tableLabel(id)}
          {mine && <span className="chip bg-tomato-600 px-2 py-0.5 text-[10px] text-white">You</span>}
        </p>
        <p className="truncate text-xs text-ink-500">{status}</p>
      </div>
      <div className="hidden h-1.5 w-20 shrink-0 overflow-hidden rounded-full bg-paper-2 sm:block xl:w-28" aria-hidden="true">
        <div
          className={`h-full rounded-full transition-[width] duration-700 ease-out ${mine ? 'bg-tomato-500' : 'bg-ink-300'}`}
          style={{ width: `${Math.max(4, (score / max) * 100)}%` }}
        />
      </div>
      <span ref={popRef} className="mono inline-block w-11 shrink-0 text-right text-base font-bold text-ink-900">
        {shown}
        <span className="sr-only"> game points</span>
      </span>
    </li>
  )
}
