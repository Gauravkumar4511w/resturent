// Room lobby: who's in (by table in versus), waiting states, Start (host) / Leave.
import { Play, UserPlus } from 'lucide-react'
import { startRoom } from '../../store/games.js'
import { tableLabel } from '../../store/selectors.js'
import { Avatar, Button, Card, Pill, Spinner, Tile } from '../../ui/kit.jsx'
import { toast } from '../../ui/toast.js'
import { cx } from '../../ui/tints.js'
import { GAME_LOGIC, MODES } from '../registry.js'
import { lobbyMissing } from './actions.js'
import { firstName, playerTint, teamTint } from './colors.js'

const TEAM_HEAD = { ocean: 'bg-ocean-50 text-ocean-700 ring-ocean-200', tomato: 'bg-tomato-50 text-tomato-700 ring-tomato-200', neutral: 'bg-canvas-2 text-ink-700 ring-line' }

function PlayerRow({ room, p, meId }) {
  return (
    <li className="flex items-center gap-3 py-2 animate-pop-in">
      <Avatar name={p.name} tint={playerTint(room, p.id)} size="sm" bot={p.bot} />
      <span className="min-w-0 flex-1 truncate text-[14.5px] font-semibold text-ink-900">
        {p.name}
        {p.id === meId && <span className="ml-1.5 text-[12px] font-bold text-tomato-700">(you)</span>}
      </span>
      {p.id === room.hostId && <Pill tint="saffron">Host</Pill>}
      {p.bot && <Pill>Demo player</Pill>}
    </li>
  )
}

function Waiting({ text }) {
  return (
    <li className="flex items-center gap-3 py-2 text-[13.5px] font-semibold text-ink-500">
      <span className="grid size-8 place-items-center rounded-full border-2 border-dashed border-line-strong">
        <Spinner className="size-4 text-ink-400" label="" />
      </span>
      {text}
    </li>
  )
}

export default function Lobby({ room, me, s, onLeave }) {
  const logic = GAME_LOGIC[room.gameId]
  const versus = room.mode === 'versus'
  const isHost = room.hostId === me.id
  const host = room.players.find((p) => p.id === room.hostId)
  const missing = lobbyMissing(room)
  const challenge = room.challengeId ? s.games.challenges.find((c) => c.id === room.challengeId) : null
  const groups = versus ? room.teams.map((t) => ({ team: t, players: room.players.filter((p) => p.team === t) })) : [{ team: null, players: room.players }]
  const full = room.players.length >= logic.maxPlayers
  const status = missing.length ? missing[0] : isHost ? 'Everyone’s ready — start when you are.' : `Waiting for ${firstName(host?.name)} to start…`

  function start() {
    if (!startRoom(room.id, me.id)) toast('Can’t start yet — check who’s missing.', { tone: 'error' })
  }

  return (
    <div className="flex flex-col gap-4">
      <Card tint={logic.tint} className="p-4">
        <div className="flex items-center gap-3">
          <Tile emoji={logic.emoji} tint={logic.tint} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="font-gmono text-[10.5px] font-semibold tracking-[0.12em] text-ink-500 uppercase">Lobby · {MODES[room.mode].label}</p>
            <h2 className="text-[20px] leading-tight font-extrabold tracking-[-0.02em] text-ink-900">{logic.title}</h2>
            <p className="mt-0.5 text-[13px] text-ink-500">
              {room.players.length}/{logic.maxPlayers} players · {logic.duration}
            </p>
          </div>
        </div>
      </Card>

      {groups.map((g, gi) => (
        <div key={g.team ?? 'all'} className="contents">
          {versus && gi === 1 && (
            <div className="-my-2 flex items-center gap-3" aria-hidden="true">
              <span className="h-px flex-1 bg-line-strong" />
              <span className="grid size-9 place-items-center rounded-full bg-ink-900 text-[12px] font-extrabold text-white shadow-[0_2px_0_#000]">VS</span>
              <span className="h-px flex-1 bg-line-strong" />
            </div>
          )}
          <section aria-label={g.team ? `${tableLabel(g.team)} team` : 'Players'} className="rounded-3xl bg-white px-4 py-3 shadow-clay ring-1 ring-line/70">
            {g.team && (
              <p className={cx('mb-1 flex items-center justify-between rounded-xl px-3 py-1.5 text-[13.5px] font-extrabold ring-1', TEAM_HEAD[teamTint(room, g.team)])}>
                <span>
                  {tableLabel(g.team)}
                  {g.team === me.table && <span className="font-semibold"> · your table</span>}
                </span>
                <span className="font-gmono text-[12px]">{g.players.length}</span>
              </p>
            )}
            <ul className="divide-y divide-line/60">
              {g.players.map((p) => (
                <PlayerRow key={p.id} room={room} p={p} meId={me.id} />
              ))}
              {g.players.length === 0 && <Waiting text={challenge?.status === 'open' ? `Waiting for ${tableLabel(g.team)} to accept…` : 'Waiting for players…'} />}
              {!versus && room.players.length < logic.minPlayers && <Waiting text="Waiting for players…" />}
            </ul>
          </section>
        </div>
      ))}

      <p role="status" aria-live="polite" className={cx('rounded-2xl px-4 py-3 text-center text-[14px] font-bold', missing.length ? 'bg-canvas-2 text-ink-700' : 'bg-basil-50 text-basil-700')}>
        {status}
      </p>

      {isHost ? (
        <Button size="lg" block icon={Play} disabled={missing.length > 0} onClick={start}>
          Start the game
        </Button>
      ) : (
        <p className="flex items-center justify-center gap-2 text-[13.5px] font-semibold text-ink-500">
          <Spinner className="size-4" label="" /> Only {host?.id === me.id ? 'you' : firstName(host?.name)} (the host) can start the game.
        </p>
      )}

      {!full && (
        <p className="flex items-start gap-2 px-1 text-[13px] leading-relaxed text-ink-500">
          <UserPlus className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            Others at {tableLabel(me.table)} can join from Play.
            {versus && challenge?.status === 'open' && ` ${tableLabel(challenge.to)} sees your challenge on their phones — demo players join if nobody’s there.`}
            {!versus && ' Demo companions join automatically after a moment.'}
          </span>
        </p>
      )}

      <Button variant="danger" block onClick={onLeave}>
        {isHost ? 'Cancel game' : 'Leave lobby'}
      </Button>
    </div>
  )
}
