// Guest requests at my table (pure helpers over s.requests).
export const QUICK_TYPES = ['water', 'napkins', 'bill', 'cutlery']
const RECENT_MS = 2 * 60_000

/** Open requests plus ones finished in the last 2 minutes (cancelled ones hidden), newest first. */
export function tableRequests(s, sessionId, now = Date.now()) {
  return Object.values(s.requests)
    .filter((q) => q.sessionId === sessionId && !q.cancelled && (q.status !== 'done' || now - (q.doneAt ?? 0) < RECENT_MS))
    .sort((a, b) => b.at - a.at)
}

export const openOf = (list) => list.filter((q) => q.status !== 'done')

/** What the waiter FAB shows: { label, busy } */
export function fabState(open) {
  const seen = open.find((q) => q.status === 'ack')
  if (seen) return { label: `${seen.ackBy ?? 'Staff'} is coming`, busy: true }
  if (open.length) return { label: 'Request sent', busy: true }
  return { label: 'Call waiter', busy: false }
}
