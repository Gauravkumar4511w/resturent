// Waiter-call demo data + pure helpers (behaviour carried over from the v2 demo).
// Each request goes: sent → seen (lands on the staff tablet) → onway (acknowledged) → done.

export const STAFF = { name: 'Ravi', initials: 'RA', role: 'Floor staff · Tables 1–8' }

/**
 * Every request a guest can send.
 * staff:  how it reads on the staff tablet
 * onWay:  what the guest sees once staff acknowledge it
 * done:   what the guest sees once staff mark it done
 */
export const REQUEST_TYPES = {
  waiter: {
    id: 'waiter',
    label: 'Call waiter',
    short: 'Waiter call',
    staff: 'Come to the table',
    emoji: '🙋',
    onWay: 'Ravi is on his way to your table',
    done: 'Ravi came to your table',
  },
  water: {
    id: 'water',
    label: 'Water',
    short: 'Water',
    staff: 'Water',
    emoji: '💧',
    onWay: 'Ravi is on his way with water',
    done: 'Ravi brought water',
  },
  napkins: {
    id: 'napkins',
    label: 'Napkins',
    short: 'Napkins',
    staff: 'Napkins',
    emoji: '🧻',
    onWay: 'Ravi is on his way with napkins',
    done: 'Ravi brought napkins',
  },
  bill: {
    id: 'bill',
    label: 'The bill',
    short: 'The bill',
    staff: 'Bring the bill',
    emoji: '🧾',
    onWay: 'Ravi is bringing the bill',
    done: 'Ravi brought the bill',
  },
  cutlery: {
    id: 'cutlery',
    label: 'Extra cutlery',
    short: 'Extra cutlery',
    staff: 'Extra cutlery',
    emoji: '🍴',
    onWay: 'Ravi is on his way with extra cutlery',
    done: 'Ravi brought extra cutlery',
  },
}

/** Quick-request tiles under the big button, in display order. */
export const QUICK_REQUESTS = ['water', 'napkins', 'bill', 'cutlery']

/** The three steps the guest sees, in order. */
export const STEPS = [
  { key: 'sent', label: 'Sent' },
  { key: 'seen', label: 'Seen by Ravi' },
  { key: 'onway', label: 'On the way' },
]

/** How long a request takes to fly to (and land on) the staff tablet (ms). */
export const SEEN_DELAY = 900
/** If nobody taps Acknowledge, Ravi does it himself after this long (ms). */
export const AUTO_ACK_DELAY = 6000
/** How long the "On the way" notification floats over the guest phone (ms). */
export const BANNER_MS = 4200

/** The first request is stamped this many seconds after 9:41 pm (the phone's status-bar time). */
export const FIRST_REQUEST_OFFSET_MS = 12_000

const CLOCK_START = (21 * 60 + 41) * 60 // 9:41:00 pm, in seconds since midnight
const pad = (n) => String(n).padStart(2, '0')

/** Demo wall-clock time for a moment `ms` after 9:41:00 pm, e.g. "9:41:12 pm". */
export function demoClock(ms) {
  const total = CLOCK_START + Math.max(0, Math.floor(ms / 1000))
  const h24 = Math.floor(total / 3600) % 24
  const m = Math.floor(total / 60) % 60
  const s = total % 60
  return `${h24 % 12 || 12}:${pad(m)}:${pad(s)} ${h24 >= 12 ? 'pm' : 'am'}`
}

/** Floor map on the staff tablet. Only T5 (our table) changes. */
export const FLOOR = [
  { id: 'T1', seats: 2, state: 'free' },
  { id: 'T2', seats: 4, state: 'seated' },
  { id: 'T3', seats: 2, state: 'seated' },
  { id: 'T4', seats: 6, state: 'free' },
  { id: 'T5', seats: 4, state: 'seated' },
  { id: 'T6', seats: 2, state: 'free' },
  { id: 'T7', seats: 4, state: 'seated' },
  { id: 'T8', seats: 4, state: 'seated' },
]

/** Status line for one request on the guest phone. */
export function guestStatusText(req) {
  const type = REQUEST_TYPES[req.type]
  if (req.status === 'sent') return 'Sent to staff'
  if (req.status === 'seen') return 'Ravi has seen it'
  if (req.status === 'onway') return type.onWay
  return type.done
}

/**
 * The one screen-reader announcement for a request's latest step, covering both devices
 * (the guest phone and the staff tablet share a single live region).
 */
export function announceText(req) {
  const type = REQUEST_TYPES[req.type]
  if (req.status === 'sent') return `${type.short}: sent to staff.`
  if (req.status === 'seen') return `${type.short}: landed on the staff tablet for Table 5. Ravi has seen it.`
  if (req.status === 'onway')
    return `${type.short}: ${req.auto ? 'Ravi acknowledged it himself' : 'acknowledged on the staff tablet'}. ${type.onWay}.`
  return `${type.short}: marked done. ${type.done}.`
}

/** Latest time a request changed (ms on the demo clock). */
const lastChange = (r) => r.t.done ?? r.t.onway ?? r.t.seen ?? r.t.sent

/** The request that changed most recently, or null. */
export function latestUpdate(requests) {
  let best = null
  for (const r of requests) if (!best || lastChange(r) >= lastChange(best)) best = r
  return best
}

/** Tiny uppercase label used for sub-headings inside the device screens. */
export const MINI_LABEL = 'font-gmono text-[10px] font-bold tracking-[0.14em] text-ink-500 uppercase'
