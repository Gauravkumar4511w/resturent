// #/c/play/room/:id — one game room: lobby → playing → finished. Own AppBar + Screen.
import { useEffect, useRef, useState } from 'react'
import { BellRing, LogOut } from 'lucide-react'
import { openWaiter } from '../../customer/session.js'
import { leaveRoom } from '../../store/games.js'
import { tableLabel } from '../../store/selectors.js'
import { AppBar, Button, Dialog, EmptyState, IconButton, Pill, Screen, Spinner } from '../../ui/kit.jsx'
import { useNow } from '../../ui/hooks.js'
import { goBack, navigate } from '../../ui/nav.js'
import { toast } from '../../ui/toast.js'
import { GAME_LOGIC, MODES } from '../registry.js'
import { joinLobby } from './actions.js'
import Finished from './Finished.jsx'
import Lobby from './Lobby.jsx'
import Playing from './Playing.jsx'

function NotIn({ room, player, table }) {
  const canJoin = room.status === 'lobby' && room.teams.includes(table)
  return (
    <EmptyState
      emoji={GAME_LOGIC[room.gameId]?.emoji ?? '🎲'}
      title={canJoin ? 'You’re not in this game yet' : 'This game has already started'}
      body={canJoin ? 'Join now and play with everyone in the lobby.' : 'Start a new one from Play — it only takes a tap.'}
      action={
        canJoin ? (
          <Button onClick={() => joinLobby(room, player)}>Join the game</Button>
        ) : (
          <Button variant="light" onClick={() => navigate('/c/play', { replace: true })}>
            Back to games
          </Button>
        )
      }
    />
  )
}

export default function RoomScreen({ id, c }) {
  const { s, session, player, table } = c
  const room = s.games.rooms[id] ?? null
  const now = useNow(200)
  const [confirm, setConfirm] = useState(false)
  const leaving = useRef(false)
  const gone = !room || room.status === 'cancelled'
  const cancelled = room?.status === 'cancelled'

  // A cancelled or vanished room sends you back to Play (unless you just left it yourself).
  useEffect(() => {
    if (!gone || leaving.current) return
    leaving.current = true
    toast(cancelled ? 'That game was cancelled.' : 'That game isn’t available any more.')
    navigate('/c/play', { replace: true })
  }, [gone, cancelled])

  if (gone) {
    return (
      <>
        <AppBar title="Game" onBack={() => navigate('/c/play', { replace: true })} />
        <Screen className="grid place-items-center">
          <Spinner className="size-7" />
        </Screen>
      </>
    )
  }

  const logic = GAME_LOGIC[room.gameId]
  const me = room.players.find((p) => p.id === player.id) ?? null
  const inGame = room.status === 'playing' && me && !me.bot

  function leave() {
    leaving.current = true
    leaveRoom(room.id, player.id)
    setConfirm(false)
    goBack('/c/play')
  }

  let body
  if (room.status === 'finished') body = <Finished room={room} me={me} player={player} s={s} />
  else if (!me) body = <NotIn room={room} player={player} table={table} />
  else if (room.status === 'lobby') body = <Lobby room={room} me={me} s={s} onLeave={leave} />
  else body = <Playing room={room} me={me} s={s} session={session} now={now} />

  return (
    <>
      <AppBar
        title={logic?.title ?? 'Game'}
        onBack={() => (inGame ? setConfirm(true) : goBack('/c/play'))}
        actions={
          <>
            <Pill tint={room.mode === 'versus' ? 'tomato' : 'plum'} className="mr-1">
              {MODES[room.mode]?.short ?? 'Table'}
            </Pill>
            <IconButton icon={BellRing} label="Call waiter" onClick={openWaiter} />
          </>
        }
      />
      <Screen>
        <h2 className="sr-only">
          {logic?.title} — {room.mode === 'versus' ? room.teams.map(tableLabel).join(' versus ') : `at ${tableLabel(table)}`}
        </h2>
        {body}
        {inGame && (
          <div className="mt-6 flex justify-center">
            <Button variant="ghost" icon={LogOut} onClick={() => setConfirm(true)}>
              Leave game
            </Button>
          </div>
        )}
      </Screen>
      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Leave the game?"
        icon={<span className="text-4xl" aria-hidden="true">🤖</span>}
        actions={
          <>
            <Button variant="light" onClick={() => setConfirm(false)} data-autofocus>
              Keep playing
            </Button>
            <Button variant="danger" onClick={leave}>
              Leave
            </Button>
          </>
        }
      >
        A bot takes over your turns so everyone can finish. Points you’ve already scored still count for {tableLabel(me?.table ?? table)}.
      </Dialog>
    </>
  )
}
