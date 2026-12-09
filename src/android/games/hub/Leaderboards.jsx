// Play home: tonight's prize, my table's players, all tables, recent matches at my table.
import { Trophy } from 'lucide-react'
import { ago, tableLabel, tableLeaderboard, tablePlayers } from '../../store/selectors.js'
import { Avatar, Card, SectionTitle } from '../../ui/kit.jsx'
import { cx, tintFor } from '../../ui/tints.js'
import { GAME_LOGIC, gameTitle } from '../registry.js'
import { firstName } from './colors.js'

const MEDAL = ['🥇', '🥈', '🥉']

function Rank({ i }) {
  return (
    <span className="grid w-7 shrink-0 place-items-center font-gmono text-[13px] font-bold text-ink-500">
      {i < 3 ? <span aria-hidden="true">{MEDAL[i]}</span> : i + 1}
      {i < 3 && <span className="sr-only">{i + 1}</span>}
    </span>
  )
}

function matchLine(h, s, table) {
  if (h.mode === 'versus') {
    if (!h.winnerTeam) return `${h.teams.map(tableLabel).join(' and ')} drew`
    const loser = h.teams.find((t) => t !== h.winnerTeam)
    return h.winnerTeam === table ? `Your table beat ${tableLabel(loser)}` : `${tableLabel(h.winnerTeam)} beat your table`
  }
  const names = (h.winners ?? []).map((id) => firstName(s.games.players[id]?.name ?? 'Someone'))
  if (!names.length) return 'No winner'
  return names.length > 1 ? `${names.join(' & ')} tied` : `${names[0]} won`
}

export default function Leaderboards({ s, table, session, player }) {
  const people = tablePlayers(s, session.id)
  const tables = tableLeaderboard(s)
  const recent = s.games.history
    .filter((h) => h.teams?.includes(table) && h.at >= session.openedAt)
    .slice(-5)
    .reverse()

  return (
    <>
      <SectionTitle>Tonight’s prize</SectionTitle>
      <Card tint="saffron" className="p-4">
        <div className="flex items-center gap-3">
          <span className="text-3xl" aria-hidden="true">🏆</span>
          <p className="text-[14.5px] leading-snug font-bold text-ink-900">{s.settings.games.prize || 'The top table tonight wins a treat from the kitchen.'}</p>
        </div>
      </Card>

      <SectionTitle>At {tableLabel(table)}</SectionTitle>
      <Card className="overflow-hidden">
        <ol aria-label={`Players at ${tableLabel(table)}`} className="divide-y divide-line/70">
          {people.map((g, i) => {
            const me = g.id === player.id
            return (
              <li key={g.id} className={cx('flex items-center gap-3 px-4 py-2.5', me && 'bg-tomato-50/60')}>
                <Rank i={i} />
                <Avatar name={g.name} tint={tintFor(g.id)} size="sm" bot={g.bot} />
                <span className="min-w-0 flex-1 truncate text-[14.5px] font-semibold text-ink-900">
                  {g.name}
                  {me && <span className="ml-1.5 text-[12px] font-bold text-tomato-700">(you)</span>}
                </span>
                <span className="font-gmono text-[14px] font-bold text-ink-900">{g.points}</span>
                <span className="sr-only">points</span>
              </li>
            )
          })}
        </ol>
      </Card>

      <SectionTitle action={<Trophy className="size-4 text-saffron-500" aria-hidden="true" />}>All tables tonight</SectionTitle>
      <Card className="overflow-hidden">
        <ol aria-label="Table leaderboard" className="divide-y divide-line/70">
          {tables.map((t, i) => {
            const mine = t.table === table
            return (
              <li key={t.table} className={cx('flex items-center gap-3 px-4 py-2.5', mine && 'bg-saffron-50')} aria-current={mine ? 'true' : undefined}>
                <Rank i={i} />
                <span className="min-w-0 flex-1">
                  <span className={cx('block text-[14.5px] font-bold', mine ? 'text-ink-900' : 'text-ink-800')}>
                    {tableLabel(t.table)}
                    {mine && <span className="ml-1.5 rounded-full bg-tomato-600 px-1.5 py-0.5 text-[10.5px] font-bold text-white">You</span>}
                  </span>
                  <span className="block text-[12px] text-ink-500">
                    {t.guests.length} {t.guests.length === 1 ? 'guest' : 'guests'}
                  </span>
                </span>
                <span className="font-gmono text-[15px] font-bold text-ink-900">{t.points}</span>
                <span className="sr-only">points</span>
              </li>
            )
          })}
        </ol>
      </Card>

      {recent.length > 0 && (
        <>
          <SectionTitle>Recent games at your table</SectionTitle>
          <Card className="overflow-hidden">
            <ul className="divide-y divide-line/70">
              {recent.map((h) => (
                <li key={h.roomId} className="flex items-center gap-3 px-4 py-2.5">
                  <span className="text-xl" aria-hidden="true">{GAME_LOGIC[h.gameId]?.emoji ?? '🎲'}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-semibold text-ink-900">{matchLine(h, s, table)}</span>
                    <span className="block text-[12px] text-ink-500">
                      {gameTitle(h.gameId)} · {h.mode === 'versus' ? 'Table vs table' : 'At your table'}
                    </span>
                  </span>
                  <span className="text-[12px] text-ink-500">{ago(h.at)}</span>
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}
    </>
  )
}
