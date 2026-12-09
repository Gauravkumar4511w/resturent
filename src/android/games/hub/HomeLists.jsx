// Play home: challenges from other tables, lobbies at my table, and my games in progress.
import { Swords, Users } from 'lucide-react'
import { incomingChallenges, joinableRooms, myRooms } from '../../store/games.js'
import { ago, tableLabel } from '../../store/selectors.js'
import { Button, Card, Pill, SectionTitle, Tile } from '../../ui/kit.jsx'
import { GAME_LOGIC, gameTitle } from '../registry.js'
import { acceptChallenge, declineChallenge, goRoom, joinLobby } from './actions.js'
import { lobbyLine } from './colors.js'

function ChallengeCard({ c, s, player }) {
  const g = GAME_LOGIC[c.gameId]
  return (
    <Card tint="tomato" className="p-4">
      <div className="flex items-start gap-3">
        <Tile emoji={g?.emoji ?? '🎲'} tint={g?.tint ?? 'tomato'} />
        <div className="min-w-0 flex-1">
          <p className="font-gmono text-[10.5px] font-semibold tracking-[0.12em] text-tomato-700 uppercase">Challenge · {ago(c.at)}</p>
          <p className="mt-0.5 text-[15.5px] leading-snug font-extrabold tracking-[-0.01em] text-ink-900">
            {tableLabel(c.from)} challenges your table to {g?.title ?? 'a game'}
          </p>
          <p className="mt-0.5 text-[12.5px] text-ink-500">{s.games.tables[c.from] ?? 0} points tonight · winners get a table bonus</p>
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <Button size="sm" icon={Swords} className="flex-1" onClick={() => acceptChallenge(c, player)}>
          Accept
        </Button>
        <Button size="sm" variant="light" onClick={() => declineChallenge(c, player)}>
          Decline
        </Button>
      </div>
    </Card>
  )
}

function RoomRow({ room, text, sub, action, onClick, tone = 'light' }) {
  const g = GAME_LOGIC[room.gameId]
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <Tile emoji={g?.emoji ?? '🎲'} tint={g?.tint ?? 'plum'} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="text-[14.5px] leading-snug font-bold text-ink-900">{text}</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-ink-500">{sub}</p>
      </div>
      <Button size="sm" variant={tone} onClick={onClick}>
        {action}
      </Button>
    </div>
  )
}

export default function HomeLists({ s, table, player }) {
  const challenges = incomingChallenges(s, table)
  const lobbies = joinableRooms(s, table, player.id)
  const mine = myRooms(s, player.id)
  return (
    <>
      {challenges.length > 0 && (
        <section aria-label="Challenges from other tables">
          <SectionTitle>Challenges for your table</SectionTitle>
          <div className="flex flex-col gap-3">
            {challenges.map((c) => (
              <ChallengeCard key={c.id} c={c} s={s} player={player} />
            ))}
          </div>
        </section>
      )}

      {lobbies.length > 0 && (
        <section aria-label="Games you can join">
          <SectionTitle>Join a game at your table</SectionTitle>
          <Card className="divide-y divide-line/70 overflow-hidden">
            {lobbies.map((r) => (
              <RoomRow
                key={r.id}
                room={r}
                text={lobbyLine(r, table)}
                sub={
                  <>
                    <Users className="size-3.5" aria-hidden="true" />
                    {r.players.length}/{GAME_LOGIC[r.gameId]?.maxPlayers} in · {ago(r.createdAt)}
                  </>
                }
                action="Join"
                tone="primary"
                onClick={() => joinLobby(r, player)}
              />
            ))}
          </Card>
        </section>
      )}

      {mine.length > 0 && (
        <section aria-label="Your games">
          <SectionTitle>Your games</SectionTitle>
          <Card className="divide-y divide-line/70 overflow-hidden">
            {mine.map((r) => (
              <RoomRow
                key={r.id}
                room={r}
                text={gameTitle(r.gameId)}
                sub={
                  <>
                    <Pill tint={r.status === 'playing' ? 'basil' : 'saffron'} dot>
                      {r.status === 'playing' ? 'Playing now' : 'In the lobby'}
                    </Pill>
                    {r.mode === 'versus' ? r.teams.map(tableLabel).join(' vs ') : 'Your table'}
                  </>
                }
                action={r.status === 'playing' ? 'Rejoin' : 'Open'}
                tone={r.status === 'playing' ? 'primary' : 'light'}
                onClick={() => goRoom(r.id)}
              />
            ))}
          </Card>
        </section>
      )}
    </>
  )
}
