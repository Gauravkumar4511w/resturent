// Mounted once by the customer shell on every customer screen: a floating card under the app bar
// when another table challenges yours, or someone at your table opens a lobby. Each invite shows
// once per phone (dismissed / acted-on ids are remembered per device). Hidden on #/c/play….
import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { useCustomerSession } from '../../customer/session.js'
import { DEVICE_ID } from '../../device.js'
import { incomingChallenges, joinableRooms } from '../../store/games.js'
import { tableLabel } from '../../store/selectors.js'
import { Button, IconButton, Tile } from '../../ui/kit.jsx'
import { useRoute } from '../../ui/nav.js'
import { haptic } from '../../ui/hooks.js'
import { GAME_LOGIC } from '../registry.js'
import { acceptChallenge, declineChallenge, joinLobby } from './actions.js'
import { lobbyLine } from './colors.js'

// sessionStorage is shared by same-origin iframes in one tab, so key it by this phone's id.
const KEY = `embertable-invites-seen:${DEVICE_ID}`
const seen = new Set(read())
function read() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || '[]')
  } catch {
    return []
  }
}
function remember(ids) {
  const fresh = ids.filter((id) => !seen.has(id))
  if (!fresh.length) return false
  for (const id of fresh) seen.add(id)
  try {
    sessionStorage.setItem(KEY, JSON.stringify([...seen].slice(-80)))
  } catch {
    /* private mode — the in-memory Set still works */
  }
  return true
}

function candidates(s, table, playerId) {
  if (!s || !table) return []
  const ch = incomingChallenges(s, table).map((c) => ({ key: `c:${c.id}`, kind: 'challenge', c, at: c.at }))
  const lobbies = joinableRooms(s, table, playerId).map((r) => ({ key: `r:${r.id}`, kind: 'lobby', room: r, at: r.createdAt }))
  return [...ch, ...lobbies].sort((a, b) => b.at - a.at)
}

export default function GameInvites() {
  const c = useCustomerSession()
  const { path } = useRoute()
  const [, bump] = useState(0)
  const onPlay = path.startsWith('/c/play')
  const list = c.session ? candidates(c.s, c.table, c.player.id) : []

  // While on Play the hub already lists everything: count those as seen.
  const keys = list.map((x) => x.key).join(',')
  useEffect(() => {
    if (onPlay && keys) remember(keys.split(','))
  }, [onPlay, keys])

  const invite = onPlay ? null : (list.find((x) => !seen.has(x.key)) ?? null)
  const done = (key) => {
    remember([key])
    bump((n) => n + 1)
  }

  let body = null
  if (invite) {
    const gameId = invite.kind === 'challenge' ? invite.c.gameId : invite.room.gameId
    const g = GAME_LOGIC[gameId]
    const text = invite.kind === 'challenge' ? `${tableLabel(invite.c.from)} challenges your table to ${g?.title ?? 'a game'}` : `${lobbyLine(invite.room, c.table)} — join?`
    body = (
      <div className="pointer-events-auto w-full max-w-sm rounded-3xl bg-white p-3.5 shadow-float ring-1 ring-line animate-pop-in">
        <div className="flex items-start gap-3">
          <Tile emoji={g?.emoji ?? '🎲'} tint={g?.tint ?? 'plum'} />
          <div className="min-w-0 flex-1 pt-0.5">
            <p className="font-gmono text-[10.5px] font-semibold tracking-[0.12em] text-tomato-700 uppercase">{invite.kind === 'challenge' ? 'Table challenge' : 'Game at your table'}</p>
            <p className="mt-0.5 text-[14.5px] leading-snug font-bold text-ink-900">{text}</p>
          </div>
          <IconButton icon={X} label="Dismiss" className="-mt-1 -mr-1" onClick={() => done(invite.key)} />
        </div>
        <div className="mt-3 flex gap-2">
          {invite.kind === 'challenge' ? (
            <>
              <Button
                size="sm"
                className="flex-1"
                onClick={() => {
                  done(invite.key)
                  acceptChallenge(invite.c, c.player)
                }}
              >
                Accept
              </Button>
              <Button
                size="sm"
                variant="light"
                onClick={() => {
                  done(invite.key)
                  declineChallenge(invite.c, c.player)
                }}
              >
                Decline
              </Button>
            </>
          ) : (
            <>
              <Button
                size="sm"
                className="flex-1"
                onClick={() => {
                  done(invite.key)
                  joinLobby(invite.room, c.player)
                }}
              >
                Join
              </Button>
              <Button size="sm" variant="light" onClick={() => done(invite.key)}>
                Not now
              </Button>
            </>
          )}
        </div>
      </div>
    )
  }

  // New invites buzz the phone once.
  const inviteKey = invite?.key
  useEffect(() => {
    if (inviteKey) haptic(30)
  }, [inviteKey])

  return (
    <div className="pointer-events-none fixed inset-x-0 z-[45] flex justify-center px-3" style={{ top: 'calc(env(safe-area-inset-top) + 64px)' }} aria-live="polite" role="region" aria-label="Game invites">
      {body}
    </div>
  )
}
