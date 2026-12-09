// Shared between the customer app and the games hub (owned by the foundation — don't fork it).
//
// const c = useCustomerSession()
//   c.me        this phone's prefs (useDevice)
//   c.s         the whole store state
//   c.table     'T5' | null
//   c.session   the open table session this phone belongs to, or null
//   c.guest     this phone's guest entry in the session, or null
//   c.player    { id, name, table } — pass as `host` / `player` to the game-room actions
//   c.closed    true when the table this phone sat at was closed by the restaurant
//
// openWaiter()  ask the customer shell to open the waiter / quick-requests sheet from anywhere.

import { useDevice } from '../device.js'
import { useStore } from '../store/store.js'

export function useCustomerSession() {
  const me = useDevice()
  const s = useStore()
  const raw = me.sessionId ? s.sessions[me.sessionId] : null
  const guest = raw?.guests.find((g) => g.id === me.guestId) ?? null
  const valid = !!raw && raw.status !== 'closed' && raw.table === me.table && !!guest
  return {
    me,
    s,
    table: me.table,
    session: valid ? raw : null,
    guest: valid ? guest : null,
    player: { id: me.guestId, name: guest?.name || me.name || 'Guest', table: me.table },
    closed: !!raw && raw.status === 'closed',
  }
}

export const OPEN_WAITER_EVENT = 'embertable:open-waiter'
export function openWaiter() {
  window.dispatchEvent(new CustomEvent(OPEN_WAITER_EVENT))
}
