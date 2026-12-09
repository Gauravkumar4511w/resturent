// "Whose turn" banner with the turn timer — shared by the turn-based boards (memory, boxes).
import { Avatar, ProgressBar, Tile } from '../../ui/kit.jsx'
import { cx } from '../../ui/tints.js'
import { nameOf, playerTint } from './colors.js'

/**
 * room, state ({ order, turn, turnEndsAt, phase }), me, now, turnMs
 * mine: text when it's my turn · theirs(name): text while someone else plays · note: last event line
 */
export default function TurnBanner({ room, state, me, now, turnMs, mine, theirs, note, done }) {
  const turnId = state.order[state.turn]
  const myTurn = !done && turnId === me?.id
  const name = nameOf(room, turnId)
  const left = Math.max(0, state.turnEndsAt - now)
  const secs = Math.ceil(left / 1000)
  const hurry = !done && left < 6_000
  return (
    <div className={cx('rounded-2xl p-3 ring-1 transition-colors', myTurn ? 'bg-saffron-50 ring-saffron-300 shadow-[0_2px_0_var(--color-saffron-200)]' : 'bg-white ring-line')}>
      <div className="flex items-center gap-2.5">
        {done ? <Tile tint="basil" emoji="🏁" size="sm" /> : <Avatar name={room.players.find((p) => p.id === turnId)?.name ?? '?'} tint={playerTint(room, turnId)} size="sm" />}
        <div className="min-w-0 flex-1" aria-live="polite" aria-atomic="true">
          <p className={cx('truncate text-[15px] leading-tight font-extrabold tracking-[-0.01em]', myTurn ? 'text-ink-900' : 'text-ink-800')}>{done ? done : myTurn ? mine : theirs(name)}</p>
          {note && <p className="mt-0.5 truncate text-[12.5px] font-semibold text-ink-500">{note}</p>}
        </div>
        {!done && (
          <span className={cx('shrink-0 rounded-full px-2 py-1 font-gmono text-[12px] font-bold', hurry ? 'bg-tomato-100 text-tomato-700' : 'bg-canvas-2 text-ink-700')} aria-hidden="true">
            {secs}s
          </span>
        )}
      </div>
      {!done && <ProgressBar value={left / turnMs} tint={hurry ? 'tomato' : myTurn ? 'saffron' : 'neutral'} label="Time left this turn" className="mt-2.5 h-1.5" />}
    </div>
  )
}
