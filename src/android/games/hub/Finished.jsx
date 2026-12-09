// Room finished: winner banner, ranking, team totals + win bonus, points added, rematch.
import { ArrowLeft, RotateCcw } from 'lucide-react'
import { tableLabel } from '../../store/selectors.js'
import { Avatar, Button, Card } from '../../ui/kit.jsx'
import { goBack } from '../../ui/nav.js'
import { PILL, cx } from '../../ui/tints.js'
import { GAME_LOGIC } from '../registry.js'
import { goRoom, playAgain } from './actions.js'
import { firstName, playerTint, teamName, teamTint } from './colors.js'

function headline(room, meId, myTable) {
  const r = room.results
  if (room.mode === 'versus') {
    if (r.draw) return { emoji: '🤝', title: 'It’s a draw!', sub: 'Both tables finished level.', win: false }
    if (r.winnerTeam === myTable) return { emoji: '🏆', title: 'Your table wins!', sub: `${tableLabel(myTable)} takes the bonus.`, win: true }
    return { emoji: '💪', title: `${tableLabel(r.winnerTeam)} wins!`, sub: 'So close — ask for a rematch.', win: false }
  }
  const winners = r.winners ?? []
  if (!winners.length) return { emoji: '🍽️', title: 'No points this time', sub: 'Give it another go!', win: false }
  if (winners.length > 1) return { emoji: '🤝', title: winners.includes(meId) ? 'You tied for first!' : 'It’s a tie!', sub: winners.map((id) => firstName(r.ranking.find((x) => x.id === id)?.name)).join(' & '), win: winners.includes(meId) }
  if (winners[0] === meId) return { emoji: '🏆', title: 'You won!', sub: 'Top of the table.', win: true }
  return { emoji: '👏', title: `${firstName(r.ranking[0]?.name)} wins!`, sub: 'Nicely played, everyone.', win: false }
}

export default function Finished({ room, me, player, s }) {
  const r = room.results
  const logic = GAME_LOGIC[room.gameId]
  const versus = room.mode === 'versus'
  const myTable = me?.table ?? player.table
  const h = headline(room, me?.id, myTable)
  const bonusMine = versus && r.winnerTeam === myTable ? r.bonus : 0
  const tablePts = r.ranking.filter((x) => x.table === myTable).reduce((n, x) => n + x.score, 0) + bonusMine
  const next = room.nextRoomId ? s.games.rooms[room.nextRoomId] : null
  const nextOpen = next && (next.status === 'lobby' || next.status === 'playing')
  const inNext = nextOpen && next.players.some((p) => p.id === player.id)
  const rematchLabel = !nextOpen ? 'Rematch' : next.status === 'playing' ? 'Rejoin the rematch' : 'Join the rematch'

  return (
    <div className="flex flex-col gap-4">
      <Card tint={h.win ? 'saffron' : logic.tint} className="p-5 text-center">
        <div className="mx-auto grid size-20 place-items-center rounded-[28px] bg-white text-5xl shadow-clay ring-1 ring-line animate-pop-in" aria-hidden="true">
          {h.emoji}
        </div>
        <div role="status" aria-live="polite">
          <h2 className="mt-3 text-[26px] leading-tight font-extrabold tracking-[-0.03em] text-ink-900">{h.title}</h2>
          <p className="mt-1 text-[14px] text-ink-700">{h.sub}</p>
        </div>
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-basil-50 px-3 py-1.5 text-[13px] font-bold text-basil-700 ring-1 ring-basil-200">
          +{tablePts} points added to {tableLabel(myTable)}
        </p>
      </Card>

      {versus && (
        <div className="grid grid-cols-2 gap-2">
          {room.teams.map((t) => (
            <div key={t} className={cx('rounded-3xl px-3 py-3 text-center', PILL[teamTint(room, t)])}>
              <p className="text-[13px] font-bold">
                {teamName(t, myTable)}
                {r.winnerTeam === t && ' 🏆'}
              </p>
              <p className="font-gmono text-[28px] leading-none font-bold text-ink-900">{r.teamTotals[t] ?? 0}</p>
              {r.winnerTeam === t && r.bonus > 0 && <p className="mt-1 text-[12px] font-bold">+{r.bonus} win bonus</p>}
            </div>
          ))}
        </div>
      )}

      <Card className="overflow-hidden">
        <ol aria-label="Final ranking" className="divide-y divide-line/70">
          {r.ranking.map((x) => {
            const isMe = x.id === me?.id
            return (
              <li key={x.id} className={cx('flex items-center gap-3 px-4 py-2.5', isMe && 'bg-tomato-50/60')}>
                <span className="w-6 shrink-0 text-center font-gmono text-[14px] font-bold text-ink-500">{x.place}</span>
                <Avatar name={x.name} tint={playerTint(room, x.id)} size="sm" bot={x.bot} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14.5px] font-semibold text-ink-900">
                    {x.name}
                    {isMe && <span className="ml-1.5 text-[12px] font-bold text-tomato-700">(you)</span>}
                  </span>
                  {versus && <span className="block text-[12px] text-ink-500">{tableLabel(x.table)}</span>}
                </span>
                <span className="font-gmono text-[15px] font-bold text-ink-900">
                  {x.score} <span className="text-[11px] text-ink-500">pts</span>
                </span>
              </li>
            )
          })}
        </ol>
      </Card>

      {!me ? null : nextOpen && !inNext && next.status === 'playing' ? (
        <p className="text-center text-[13px] text-ink-500">The rematch started without you.</p>
      ) : (
        <Button size="lg" block icon={RotateCcw} onClick={() => (inNext ? goRoom(next.id, { replace: true }) : playAgain(room, player))}>
          {rematchLabel}
        </Button>
      )}
      {me && nextOpen && next.status === 'lobby' && (
        <p className="-mt-2 text-center text-[13px] text-ink-500" aria-live="polite">
          {next.hostId === me.id ? 'You' : firstName(next.players.find((p) => p.id === next.hostId)?.name)} opened a rematch{inNext ? ' — you’re in the lobby.' : '.'}
        </p>
      )}
      <Button variant="light" block icon={ArrowLeft} onClick={() => goBack('/c/play')}>
        Back to games
      </Button>
    </div>
  )
}
