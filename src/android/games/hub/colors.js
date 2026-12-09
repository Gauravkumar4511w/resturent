// Player / team colours and small name helpers shared by the hub and the turn-game boards.
// Full Tailwind class strings only (Tailwind can't see built class names).

import { tableLabel } from '../../store/selectors.js'
import { gameTitle } from '../registry.js'

/** Versus: the host table is ocean, the challenged table tomato. */
export const TEAM_TINTS = ['ocean', 'tomato']
/** Table mode: one colour per seat, in join order. */
export const SEAT_TINTS = ['ocean', 'tomato', 'basil', 'plum', 'saffron', 'neutral']

export function playerTint(room, playerId) {
  if (room.mode === 'versus') {
    const p = room.players.find((x) => x.id === playerId)
    return TEAM_TINTS[room.teams.indexOf(p?.team)] ?? 'neutral'
  }
  const i = room.players.findIndex((p) => p.id === playerId)
  return i < 0 ? 'neutral' : SEAT_TINTS[i % SEAT_TINTS.length]
}

export const teamTint = (room, team) => TEAM_TINTS[room.teams.indexOf(team)] ?? 'neutral'

export const playerOf = (room, id) => room.players.find((p) => p.id === id) ?? null
export const firstName = (name = '') => String(name).trim().split(/\s+/)[0] || 'Someone'
export const nameOf = (room, id, meId) => (id && id === meId ? 'You' : firstName(playerOf(room, id)?.name))
export const initials = (name = '?') =>
  String(name)
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || '?'

export const teamName = (table, myTable) => (table === myTable ? 'Your table' : tableLabel(table))

/** One-line description of a lobby as seen from `table`. */
export function lobbyLine(room, table) {
  const host = room.players.find((p) => p.id === room.hostId)
  const who = firstName(host?.name)
  const title = gameTitle(room.gameId)
  if (room.mode !== 'versus') return `${who} opened ${title}`
  if (room.hostTable === table) return `${who} challenged ${tableLabel(room.teams.find((t) => t !== table))} to ${title}`
  return `${tableLabel(room.hostTable)} vs your table at ${title}`
}

/** Card face (memory) — wash + ring per tint. */
export const FACE = {
  ocean: 'bg-ocean-50 ring-ocean-500',
  tomato: 'bg-tomato-50 ring-tomato-500',
  basil: 'bg-basil-50 ring-basil-500',
  plum: 'bg-plum-50 ring-plum-500',
  saffron: 'bg-saffron-50 ring-saffron-400',
  neutral: 'bg-canvas-2 ring-ink-400',
}
/** SVG line stroke per tint (boxes). */
export const STROKE = {
  ocean: 'stroke-ocean-500',
  tomato: 'stroke-tomato-500',
  basil: 'stroke-basil-500',
  plum: 'stroke-plum-500',
  saffron: 'stroke-saffron-500',
  neutral: 'stroke-ink-500',
}
/** SVG claimed-box fill per tint. */
export const BOX_FILL = {
  ocean: 'fill-ocean-100',
  tomato: 'fill-tomato-100',
  basil: 'fill-basil-100',
  plum: 'fill-plum-100',
  saffron: 'fill-saffron-100',
  neutral: 'fill-canvas-3',
}
/** SVG text colour per tint (AA on the matching BOX_FILL). */
export const BOX_TEXT = {
  ocean: 'fill-ocean-700',
  tomato: 'fill-tomato-700',
  basil: 'fill-basil-700',
  plum: 'fill-plum-700',
  saffron: 'fill-saffron-700',
  neutral: 'fill-ink-700',
}
/** Ring used to mark "you" on chips. */
export const RING = {
  ocean: 'ring-ocean-500',
  tomato: 'ring-tomato-500',
  basil: 'ring-basil-500',
  plum: 'ring-plum-500',
  saffron: 'ring-saffron-400',
  neutral: 'ring-ink-400',
}
