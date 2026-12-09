// Small display helpers for the diner screens (pure).
import { ago, fmtTime } from '../store/selectors.js'

const DAY = 24 * 60 * 60_000

/** 'just now' · '12 min ago' · '9:41 pm' (earlier today) · '3 Dec' (older). */
export function when(ts, now = Date.now()) {
  if (now - ts < 60 * 60_000) return ago(ts, now)
  if (now - ts < DAY) return fmtTime(ts)
  return new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

/** '9 Dec 2026, 9:41 pm' */
export const fmtDateTime = (ts) => `${new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}, ${fmtTime(ts)}`

/** 'Priya', 'Priya and Sam', 'Priya, Sam and Isha' */
export function listNames(names) {
  if (names.length <= 1) return names[0] ?? ''
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}
