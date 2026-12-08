import { ArrowRight } from 'lucide-react'
import { useStore } from '../../store/store.js'
import { useNow } from '../../ui/hooks.js'
import { TINTS } from '../../../lib/tints.js'
import { useGuest } from '../guestContext.js'
import { useFlip } from './playHooks.js'
import { ago, avatarTint, gameLabel, initials, ordinal, rankTables, tableLabel, tablePlayers } from './playData.js'
import { Avatar, LiveScore } from './bits.jsx'
import InviteCard from './InviteCard.jsx'

/**
 * "My table": everyone in this table session on one live board — other phones
 * that scanned the same QR and the table companions — ranked by game score.
 */
export default function TableScoreboard({ onSeeTables }) {
  const { table, session, me } = useGuest()
  const now = useNow()
  const s = useStore()
  const rows = tablePlayers(s, session, me.guestId)
  const board = rankTables(s, table)
  const rank = board.findIndex((r) => r.mine) + 1
  const total = s.games.tables[table] ?? 0
  const max = Math.max(1, ...rows.map((r) => r.points))
  const register = useFlip(rows.map((r) => r.id).join())

  return (
    <div>
      <p className="text-sm text-ink-700">
        <strong className="font-bold text-ink-900">{rows.length} at {tableLabel(table)}</strong> · everyone’s game points add up to the table’s score.
      </p>

      <ol className="relative mt-3 space-y-2" aria-label={`Game scores at ${tableLabel(table)}`}>
        {rows.map((r, idx) => (
          <PlayerRow key={r.id} ref={register(r.id)} rank={idx + 1} row={r} max={max} now={now} />
        ))}
      </ol>

      <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-paper-2 py-2.5 pr-2.5 pl-3.5 ring-1 ring-line">
        <p className="min-w-0 text-sm leading-snug text-ink-700">
          Table total <span className="mono font-bold text-ink-900">{total}</span>
          <span className="block text-xs text-ink-500">
            {ordinal(rank)} of {board.length} {board.length === 1 ? 'table' : 'tables'} tonight
          </span>
        </p>
        <button type="button" onClick={onSeeTables} className="btn-secondary shrink-0 px-3.5 py-2 text-xs">
          Table vs table
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </button>
      </div>

      <InviteCard table={table} />
    </div>
  )
}

function PlayerRow({ ref, rank, row, max, now }) {
  const tint = avatarTint(row.id, row.me)
  const status = row.lastGame
    ? `${gameLabel(row.lastGame)} · ${ago(row.at, now)}`
    : row.me
      ? 'Pick a game above to score'
      : `Joined ${ago(row.joinedAt, now)} · hasn’t played yet`

  return (
    <li ref={ref} className={`animate-pop-in rounded-2xl px-3 py-2.5 ${row.me ? 'bg-tomato-50 ring-2 ring-tomato-200' : 'bg-white ring-1 ring-line'}`}>
      <div className="flex items-center gap-3">
        <span className="mono w-4 shrink-0 text-center text-xs font-bold text-ink-500">
          <span aria-hidden="true">{rank}</span>
          <span className="sr-only">{ordinal(rank)}:</span>
        </span>
        <Avatar initials={initials(row.name)} tint={tint} />
        <div className="min-w-0 flex-1">
          <p className="flex min-w-0 items-center gap-1.5 text-sm font-bold text-ink-900">
            <span className="truncate">{row.name}</span>
            {row.me && <span className="chip shrink-0 bg-white px-2 py-0.5 text-[10px] text-tomato-700 ring-1 ring-tomato-200">You</span>}
          </p>
          <p className="truncate text-xs text-ink-500">{status}</p>
        </div>
        <LiveScore value={row.points} className="text-base" />
      </div>
      <div className="mt-2 ml-7 h-1 overflow-hidden rounded-full bg-paper-2" aria-hidden="true">
        <div
          className={`h-full rounded-full transition-[width] duration-700 ease-out ${TINTS[tint].dot}`}
          style={{ width: `${Math.max(3, (row.points / max) * 100)}%` }}
        />
      </div>
    </li>
  )
}
