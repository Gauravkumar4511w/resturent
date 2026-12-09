// The dining-room floor, shared by the staff console's table map (HTML) and the
// WebGL floor plan. Keep this file free of three.js and icon imports: the
// React section imports it statically, the 3D scene lazily.

/**
 * Table states. `cls` / `text` / `dot` style the HTML floor-map tile (full static
 * class strings so Tailwind generates them); `pin` / `rug` colour the table's
 * beacon and rug in 3D, so both views read the same. `alert` = needs staff now.
 */
export const TABLE_STATES = {
  free: { label: 'Free', cls: 'bg-white ring-line', text: 'text-ink-500', dot: 'bg-white ring-1 ring-ink-400', pin: '#ffffff', rug: '#fbf6ef' },
  eating: { label: 'Eating', cls: 'bg-canvas ring-line-strong', text: 'text-ink-700', dot: 'bg-ink-300', pin: '#c4bbb1', rug: '#efe3d3' },
  request: { label: 'Water ×4', cls: 'bg-tomato-50 ring-tomato-200', text: 'text-tomato-700', dot: 'bg-tomato-500', pin: '#ee5228', rug: '#ffd9cc', alert: true },
  coming: { label: 'On the way', cls: 'bg-basil-50 ring-basil-200', text: 'text-basil-700', dot: 'bg-basil-500', pin: '#2f9e5a', rug: '#cdeacf' },
  new: { label: 'New order', cls: 'bg-ocean-50 ring-ocean-200', text: 'text-ocean-700', dot: 'bg-ocean-500', pin: '#2f7fd8', rug: '#cfe3f8', alert: true },
  kitchen: { label: 'In kitchen', cls: 'bg-saffron-50 ring-saffron-200', text: 'text-saffron-700', dot: 'bg-saffron-400', pin: '#f7b32b', rug: '#ffe9a8' },
  paying: { label: 'Paying', cls: 'bg-plum-50 ring-plum-200', text: 'text-plum-700', dot: 'bg-plum-500', pin: '#7c5ce0', rug: '#e3d9fa' },
}

/** Legend under the 3D floor (what each beacon colour means). */
export const LEGEND = [
  { state: 'free', label: 'Free' },
  { state: 'eating', label: 'Eating' },
  { state: 'new', label: 'New order' },
  { state: 'kitchen', label: 'In kitchen' },
  { state: 'request', label: 'Guest request' },
  { state: 'coming', label: 'On the way' },
  { state: 'paying', label: 'Paying' },
]

/**
 * Six of the twelve tables. x/z place them on the 3D floor (two rows: the back row
 * nearer the kitchen pass, the front row nearer the viewer); `guests` seated.
 * T5 and T7 change when staff press the console's buttons.
 */
export const FLOOR = [
  { id: 'T2', state: 'eating', x: -2.2, z: -0.6, guests: 2 },
  { id: 'T3', state: 'free', x: 0, z: -0.6, guests: 0 },
  { id: 'T11', state: 'eating', x: 2.2, z: -0.6, guests: 3 },
  { id: 'T5', state: 'request', x: -2.2, z: 1.7, guests: 4 },
  { id: 'T7', state: 'new', x: 0, z: 1.7, guests: 3 },
  { id: 'T8', state: 'paying', x: 2.2, z: 1.7, guests: 2 },
]

/** Same tables in number order, for the HTML table map. */
export const FLOOR_MAP = [...FLOOR].sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)))

const DEFAULT = Object.fromEntries(FLOOR.map((t) => [t.id, t.state]))

/** States of the two tables the staff demo changes. */
export const demoStates = ({ sent, acked }) => ({ T5: acked ? 'coming' : 'request', T7: sent ? 'kitchen' : 'new' })

/* ----------------------------------------------------------------------------
   Live floor store: the React section pushes the demo's state here, the WebGL
   scene reads it each frame and subscribes so it can re-render a still frame
   under reduced motion.
---------------------------------------------------------------------------- */

const live = { ...DEFAULT }
let rev = 0
const subs = new Set()

/** Current state of a table. */
export const tableState = (id) => live[id]

/** Bumps on every change (the scene compares it each frame). */
export const floorRev = () => rev

/** Update some tables' states, e.g. pushFloor({ T7: 'kitchen' }). */
export function pushFloor(patch) {
  let changed = false
  for (const [id, state] of Object.entries(patch)) {
    if (live[id] !== state) {
      live[id] = state
      changed = true
    }
  }
  if (!changed) return
  rev += 1
  subs.forEach((fn) => fn())
}

/** Listen for changes; returns an unsubscribe function. */
export function subscribeFloor(fn) {
  subs.add(fn)
  return () => {
    subs.delete(fn)
  }
}
