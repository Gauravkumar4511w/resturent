// Small helpers shared by the Spice Quiz, Chili Tap and Emoji Dish Guess boards (UI only).
import { tintFor } from '../../ui/tints.js'

/** Versus mode: one tint per table (team). Free-for-all: a stable tint per player. */
export const TEAM_TINTS = ['ocean', 'plum']

export function playerTint(room, player) {
  if (room?.mode === 'versus' && room.teams?.length > 1) {
    const i = room.teams.indexOf(player?.team)
    if (i >= 0) return TEAM_TINTS[i] ?? 'saffron'
  }
  return tintFor(player?.id)
}

export const tableName = (t) => `Table ${String(t ?? '').replace(/^T/, '')}`

export const firstName = (name = '') => String(name).trim().split(/\s+/)[0] || 'Player'

/** "You" for this phone's player, otherwise the first name. */
export const nameOf = (player, me) => (me && player?.id === me.id ? 'You' : firstName(player?.name))

export const initials = (name = '') =>
  String(name)
    .split(/\s+/)
    .map((w) => w[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase() || '?'

/** "Asha", "Asha and Ben", "Asha, Ben and Chirag". */
export function listNames(names) {
  if (names.length <= 1) return names.join('')
  return `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
}

export const ordinal = (n) => {
  const s = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'
  return `${n}${s}`
}

/** Points with a sign: +10, −3, 0 (true minus sign for readability). */
export const signed = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0')

/** Whole seconds left until `at` (never below 0). */
export const secondsLeft = (at, now) => Math.max(0, Math.ceil((at - now) / 1000))
