// One-tap request sending shared by the floating "Call waiter" pill, the
// "More requests" sheet and the quick row on the Order screen.

import { getState } from '../../store/store.js'
import { requestHelp } from '../../store/actions.js'
import { toast } from '../../ui/toast.js'
import { onWayLine, requestLabel } from './requests.js'

/**
 * Send a request (the store reuses an identical open one, so repeat taps never
 * duplicate). Toasts what happened. Returns the request id or false.
 */
export function sendRequest({ table, sessionId, type, guestName }) {
  if (!sessionId) return false
  const existing = Object.values(getState().requests).find((q) => q.sessionId === sessionId && q.type === type && q.status !== 'done')
  const id = requestHelp({ table, sessionId, type, guestName: guestName || 'Guest' })
  if (!id) {
    toast('That did not go through. Please try again.', { tone: 'warning' })
    return false
  }
  if (existing) {
    toast(existing.status === 'ack' ? `Already seen · ${onWayLine(existing)}` : `${requestLabel(type)} already sent · staff can see it`)
  } else {
    toast(type === 'waiter' ? 'Waiter called · staff can see it now' : `${requestLabel(type)} requested · staff can see it now`, { tone: 'success' })
  }
  return id
}
