// Hub-level helpers: wrap the room actions with navigation + friendly snackbars.
import { createRoom, joinRoom, leaveRoom, rematch, respondChallenge } from '../../store/games.js'
import { tableLabel } from '../../store/selectors.js'
import { navigate } from '../../ui/nav.js'
import { toast } from '../../ui/toast.js'
import { GAME_LOGIC, gameTitle } from '../registry.js'

export const roomPath = (id) => `/c/play/room/${id}`
export const goRoom = (id, opts) => navigate(roomPath(id), opts)

/** Open a lobby and go to it. Returns the room id or false. */
export function startGame({ gameId, mode, player, opponentTable = null }) {
  const id = createRoom({ gameId, mode, host: player, opponentTable })
  if (!id) {
    toast(mode === 'versus' ? 'That table can’t play right now — pick another one.' : 'Couldn’t open the game. Is your table still open?', { tone: 'error' })
    return false
  }
  if (mode === 'versus') toast(`Challenge sent to ${tableLabel(opponentTable)}`, { tone: 'success' })
  goRoom(id)
  return id
}

export function acceptChallenge(challenge, player) {
  const id = respondChallenge(challenge.id, { accept: true, player })
  if (typeof id === 'string') {
    goRoom(id)
    return id
  }
  toast('That challenge isn’t open any more.', { tone: 'error' })
  return false
}

export function declineChallenge(challenge, player) {
  if (respondChallenge(challenge.id, { accept: false, player })) toast(`You declined ${tableLabel(challenge.from)}’s ${gameTitle(challenge.gameId)} challenge`)
}

export function joinLobby(room, player) {
  if (joinRoom(room.id, player)) {
    goRoom(room.id)
    return true
  }
  toast('That game is full or has already started.', { tone: 'error' })
  return false
}

/** Rematch: the first tap opens a lobby with everyone in it; later taps land in the same one. */
export function playAgain(room, player) {
  const id = rematch(room.id, player.id)
  if (!id) {
    toast('Couldn’t start a rematch.', { tone: 'error' })
    return false
  }
  joinRoom(id, player) // no-op if already in (it fails quietly if that match already started)
  goRoom(id, { replace: true })
  return id
}

export function leaveGame(room, playerId) {
  leaveRoom(room.id, playerId)
}

/** What's still missing before the host can start a lobby ([] = ready to go). */
export function lobbyMissing(room) {
  const logic = GAME_LOGIC[room.gameId]
  const out = []
  if (room.mode === 'versus') for (const t of room.teams) if (!room.players.some((p) => p.team === t)) out.push(`Waiting for someone from ${tableLabel(t)} to join.`)
  const need = logic.minPlayers - room.players.length
  if (need > 0) out.push(`Need ${need} more ${need === 1 ? 'player' : 'players'} to start.`)
  return out
}
