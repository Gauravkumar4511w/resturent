// Room in play: live scoreboard (team totals in versus, whose turn), food chip, then the board.
import { Suspense } from 'react'
import { roomMove } from '../../store/games.js'
import { Avatar, Spinner } from '../../ui/kit.jsx'
import { PILL, cx } from '../../ui/tints.js'
import { BOARDS } from '../boards.js'
import { GAME_LOGIC } from '../registry.js'
import { FoodChip } from './FoodStrip.jsx'
import { RING, firstName, playerTint, teamName, teamTint } from './colors.js'

function Scoreboard({ room, scores, me, turnId, s, session, now }) {
  const versus = room.mode === 'versus'
  const ranked = [...room.players].sort((a, b) => (scores[b.id] ?? 0) - (scores[a.id] ?? 0))
  const totals = versus ? room.teams.map((t) => ({ t, pts: room.players.filter((p) => p.team === t).reduce((n, p) => n + (scores[p.id] ?? 0), 0) })) : []
  const turnName = turnId ? (turnId === me.id ? 'your' : `${firstName(room.players.find((p) => p.id === turnId)?.name)}’s`) : null
  return (
    <section aria-label="Live scores" className="rounded-3xl bg-white p-3 shadow-clay ring-1 ring-line/70">
      <div className="flex items-center justify-between gap-2 px-1">
        <p className="font-gmono text-[10.5px] font-semibold tracking-[0.12em] text-ink-500 uppercase">
          Live scores{turnName && <span className="sr-only">, it’s {turnName} turn</span>}
        </p>
        <FoodChip s={s} session={session} now={now} />
      </div>
      {versus && (
        <div className="mt-2 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          {totals.map(({ t, pts }, i) => (
            <div key={t} className={cx('rounded-2xl px-3 py-2 text-center', PILL[teamTint(room, t)], i === 1 && 'col-start-3')}>
              <p className="truncate text-[12px] font-bold">{teamName(t, me.table)}</p>
              <p className="font-gmono text-[22px] leading-none font-bold text-ink-900">{pts}</p>
            </div>
          ))}
          <span className="col-start-2 row-start-1 text-[12px] font-extrabold text-ink-500" aria-hidden="true">
            VS
          </span>
        </div>
      )}
      <ul className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-0.5">
        {ranked.map((p) => {
          const isMe = p.id === me.id
          const turn = p.id === turnId
          const tint = playerTint(room, p.id)
          return (
            <li key={p.id} className={cx('flex shrink-0 items-center gap-2 rounded-2xl py-1.5 pr-3 pl-1.5 transition-colors', turn ? 'bg-saffron-50 ring-1 ring-saffron-300' : 'bg-canvas-2', isMe && 'ring-2', isMe && RING[tint])}>
              <Avatar name={p.name} tint={tint} size="sm" bot={p.bot} />
              <span className="leading-tight">
                <span className="block max-w-24 truncate text-[12.5px] font-bold text-ink-800">{isMe ? 'You' : firstName(p.name)}</span>
                <span className="block font-gmono text-[15px] font-bold text-ink-900">
                  {scores[p.id] ?? 0}
                  <span className="sr-only"> points{turn ? ', playing now' : ''}</span>
                </span>
              </span>
              {turn && <span className="size-2 animate-pulse rounded-full bg-saffron-500" aria-hidden="true" />}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default function Playing({ room, me, s, session, now }) {
  const logic = GAME_LOGIC[room.gameId]
  const Board = BOARDS[room.gameId]
  const scores = (room.state && logic.scores(room.state)) || {}
  const turnId = logic.kind === 'turns' ? (room.state?.order?.[room.state.turn] ?? null) : null
  return (
    <div className="flex flex-col gap-3">
      <Scoreboard room={room} scores={scores} me={me} turnId={turnId} s={s} session={session} now={now} />
      {me.bot && <p className="rounded-2xl bg-saffron-50 px-4 py-2.5 text-[13px] font-semibold text-saffron-700 ring-1 ring-saffron-200">You left this game, so a bot is playing your turns.</p>}
      <Suspense
        fallback={
          <div className="grid h-64 place-items-center">
            <Spinner className="size-7" label="Loading the game" />
          </div>
        }
      >
        {Board && room.state && <Board room={room} state={room.state} me={me} move={(a) => roomMove(room.id, me.id, a)} now={now} />}
      </Suspense>
    </div>
  )
}
