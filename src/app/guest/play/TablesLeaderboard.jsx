import { Crown, Swords } from 'lucide-react'
import { useStore } from '../../store/store.js'
import { useNow } from '../../ui/hooks.js'
import StatusPill from '../../ui/StatusPill.jsx'
import { useCountUp } from '../../../lib/motion.js'
import { useGuest } from '../guestContext.js'
import { useFlip } from './playHooks.js'
import { CHALLENGE_BONUS, CHALLENGE_STATUS, ago, gameLabel, ordinal, rankTables, tableLabel } from './playData.js'
import { LiveScore } from './bits.jsx'

/**
 * "Table vs table": every seated table on one live board by game score (yours
 * highlighted; rows slide when the order changes), plus tonight's challenges
 * to and from your table.
 */
export default function TablesLeaderboard() {
  const { table, session } = useGuest()
  const now = useNow()
  const s = useStore()
  const board = rankTables(s, table)
  const register = useFlip(board.map((r) => r.id).join())
  const idx = board.findIndex((r) => r.mine)
  const mine = board[idx]
  const max = Math.max(1, board[0]?.score ?? 0)
  const challengers = new Set(s.games.challenges.filter((c) => c.to === table && c.status === 'open').map((c) => c.from))
  const since = session?.openedAt ?? 0
  const history = s.games.challenges
    .filter((c) => c.to === table && c.at >= since)
    .sort((a, b) => b.at - a.at)
    .slice(0, 5)

  let gap
  if (board.length === 1) gap = 'No other tables are playing right now.'
  else if (idx === 0) {
    const lead = mine.score - board[1].score
    gap = lead > 0 ? `Leading ${tableLabel(board[1].id)} by ${lead} game points.` : `Tied with ${tableLabel(board[1].id)}.`
  } else {
    const ahead = board[idx - 1]
    const behind = ahead.score - mine.score
    gap = behind > 0 ? `${behind} game points behind ${tableLabel(ahead.id)}.` : `Tied with ${tableLabel(ahead.id)}.`
  }

  return (
    <div>
      <MySummary table={table} rank={idx + 1} count={board.length} score={mine.score} gap={gap} />

      <ol className="relative mt-3 space-y-1.5" aria-label="Table leaderboard">
        {board.map((r, i) => (
          <TableRow key={r.id} ref={register(r.id)} rank={i + 1} row={r} max={max} challenged={challengers.has(r.id)} />
        ))}
      </ol>
      <p className="mt-3 text-xs leading-relaxed text-ink-500">
        A table’s score is everyone’s game points added up, plus +{CHALLENGE_BONUS} for each challenge it wins.
      </p>

      <h3 className="mt-6 flex items-center gap-2 text-base font-bold text-ink-900">
        <Swords className="size-4 text-plum-700" aria-hidden="true" />
        Challenges
      </h3>
      {history.length ? (
        <ul className="mt-2 space-y-1.5">
          {history.map((c) => (
            <li key={c.id} className="flex items-center gap-3 rounded-2xl bg-white px-3 py-2 ring-1 ring-line">
              <span className="mono grid size-9 shrink-0 place-items-center rounded-xl bg-plum-50 text-xs font-extrabold text-plum-700 ring-1 ring-plum-100" aria-hidden="true">
                {c.from}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-ink-900">
                  {tableLabel(c.from)} · {c.gameLabel ?? gameLabel(c.game)}
                </p>
                <p className="text-xs text-ink-500">{ago(c.at, now)}</p>
              </div>
              <StatusPill meta={CHALLENGE_STATUS[c.status] ?? CHALLENGE_STATUS.expired} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 rounded-2xl bg-paper-2 px-3.5 py-3 text-sm leading-snug text-ink-700 ring-1 ring-line">
          No challenges yet. When another table challenges yours, you’ll get a message and can accept it at the top of this screen.
        </p>
      )}
    </div>
  )
}

function MySummary({ table, rank, count, score, gap }) {
  const shown = useCountUp(score)
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-tomato-50 p-3.5 ring-1 ring-tomato-100">
      <span className="mono grid size-11 shrink-0 place-items-center rounded-xl bg-tomato-600 text-sm font-extrabold text-white" aria-hidden="true">
        {table}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-ink-900">
          {tableLabel(table)} is {ordinal(rank)} of {count}
        </p>
        <p className="text-xs leading-snug text-ink-700">{gap}</p>
      </div>
      <p className="shrink-0 text-right leading-none">
        <span className="mono block text-2xl font-bold text-ink-900">{shown}</span>
        <span className="text-[10px] font-bold tracking-wider text-ink-500 uppercase">Game pts</span>
      </p>
    </div>
  )
}

function TableRow({ ref, rank, row, max, challenged }) {
  const status = row.mine
    ? `${row.players} at the table · that’s you`
    : challenged
      ? 'Challenged you'
      : `${row.players} at the table`

  return (
    <li
      ref={ref}
      className={`flex items-center gap-3 rounded-2xl px-3 py-2 ${row.mine ? 'bg-tomato-50 ring-2 ring-tomato-300' : 'bg-white ring-1 ring-line'}`}
    >
      <span className="grid w-5 shrink-0 place-items-center">
        {rank === 1 ? (
          <Crown className="size-4 text-saffron-700" aria-hidden="true" />
        ) : (
          <span className="mono text-xs font-bold text-ink-500" aria-hidden="true">
            {rank}
          </span>
        )}
        <span className="sr-only">{ordinal(rank)}:</span>
      </span>
      <span
        className={`mono grid size-9 shrink-0 place-items-center rounded-xl text-xs font-extrabold ${
          row.mine ? 'bg-tomato-600 text-white' : 'bg-paper-2 text-ink-700 ring-1 ring-line'
        }`}
        aria-hidden="true"
      >
        {row.id}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex min-w-0 items-center gap-2 text-sm font-bold text-ink-900">
          <span className="truncate">{tableLabel(row.id)}</span>
          {row.mine && <span className="chip shrink-0 bg-tomato-600 px-2 py-0.5 text-[10px] text-white">You</span>}
        </p>
        <p className={`truncate text-xs ${challenged && !row.mine ? 'font-bold text-plum-700' : 'text-ink-500'}`}>{status}</p>
        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-paper-2" aria-hidden="true">
          <div
            className={`h-full rounded-full transition-[width] duration-700 ease-out ${row.mine ? 'bg-tomato-500' : 'bg-ink-300'}`}
            style={{ width: `${Math.max(4, (row.score / max) * 100)}%` }}
          />
        </div>
      </div>
      <LiveScore value={row.score} className="w-10 text-right text-base" />
    </li>
  )
}
