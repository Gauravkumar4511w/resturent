// Initial demo state: a dinner service already under way at Spice Route Kitchen.
// Table T5 is left free for the visitor to scan into. Everything is fictional.

import { MENU, RESTAURANT, byId } from '../../data/menu.js'

export const STATE_VERSION = 1

export const TABLE_IDS = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12']
export const TABLE_SEATS = { T1: 2, T2: 4, T3: 2, T4: 4, T5: 4, T6: 6, T7: 4, T8: 4, T9: 2, T10: 6, T11: 4, T12: 8 }

export const STAFF = ['Ravi', 'Meena', 'Joseph']

const MIN = 60_000

// Deterministic PRNG so every reset starts from the same evening.
function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

let lineNo = 0
/** Build one order line from a dish id. */
export function makeLine(dishId, { qty = 1, portion = 'Full', spice, guestId = null, status = 'queued', startedAt = null, readyAt = null, combo = null, unit } = {}) {
  const d = byId[dishId]
  lineNo += 1
  return {
    lineId: `L${lineNo}`,
    dishId,
    name: d.name,
    emoji: d.emoji,
    qty,
    unit: unit ?? Math.round(d.price * (portion === 'Half' ? 0.6 : 1)),
    portion,
    ...(spice ? { spice } : {}),
    ...(combo ? { combo } : {}),
    station: d.station,
    minutes: d.minutes,
    guestId,
    status,
    startedAt,
    readyAt,
  }
}

const subtotalOf = (items) => items.reduce((s, i) => s + i.unit * i.qty, 0)

export function createSeedState(now) {
  lineNo = 0
  const r = rng(1040)
  const pick = (arr) => arr[Math.floor(r() * arr.length)]

  const s = {
    version: STATE_VERSION,
    rev: 0,
    createdAt: now,
    restaurant: { name: RESTAURANT.name, slug: RESTAURANT.slug, wifi: RESTAURANT.wifi },
    settings: { autopilot: true, speed: 15, companions: true },
    lastTickAt: 0,
    seq: { order: 1044, req: 1, pay: 1, rcpt: 1, session: 1, event: 1, member: 2 },
    tables: Object.fromEntries(TABLE_IDS.map((id) => [id, { id, seats: TABLE_SEATS[id], sessionId: null }])),
    sessions: {},
    orders: {},
    requests: {},
    payments: {},
    ratings: [],
    receipts: [],
    loyalty: {
      members: {
        M1: { id: 'M1', phone: '90000 00000', name: 'Demo member', points: 420, history: [{ at: now - 9 * 24 * 60 * MIN, delta: 420, reason: 'Earlier visits' }] },
      },
    },
    games: { tables: {}, players: {}, challenges: [] },
    events: [],
  }

  // ---- Past service: closed sessions over the last ~7 hours (drives the manager's numbers)
  const methods = ['card', 'card', 'google', 'google', 'apple', 'cash', 'bank']
  let orderNo = 1000
  for (let i = 0; i < 26; i++) {
    const table = pick(TABLE_IDS)
    const openedAt = now - (7 * 60 - i * 15 - Math.floor(r() * 8)) * MIN
    const sessionId = `S${s.seq.session++}`
    const dishes = MENU.filter(() => r() < 0.28).slice(0, 6)
    if (dishes.length < 2) dishes.push(byId['garlic-naan'], byId['dal-makhani'])
    const placedAt = openedAt + 4 * MIN
    const items = dishes.map((d) =>
      makeLine(d.id, {
        qty: d.category === 'Breads' ? 2 : 1,
        status: 'ready',
        startedAt: placedAt + MIN,
        readyAt: placedAt + (d.minutes + 1) * MIN,
      }),
    )
    const id = `#${orderNo++}`
    const subtotal = subtotalOf(items)
    s.orders[id] = {
      id,
      table,
      sessionId,
      guestId: null,
      guestName: 'Guest',
      placedAt,
      dispatchedAt: placedAt + 30_000,
      servedAt: placedAt + 20 * MIN,
      items,
      subtotal,
      etaMin: Math.max(...items.map((x) => x.minutes)) + 3,
      note: '',
    }
    const total = Math.round(subtotal * 1.05)
    const tipPct = pick([0, 5, 10, 10])
    const paidAt = Math.min(openedAt + 55 * MIN, now - 6 * MIN) // never in the future
    const pid = `P${s.seq.pay++}`
    s.payments[pid] = {
      id: pid,
      table,
      sessionId,
      guestId: null,
      guestName: 'Guest',
      amount: total,
      tip: Math.round((subtotal * tipPct) / 100),
      method: pick(methods),
      status: 'paid',
      at: paidAt,
      confirmedAt: paidAt,
    }
    if (r() < 0.75) {
      s.ratings.push({ id: `R${i + 1}`, table, sessionId, stars: pick([5, 5, 5, 4, 4, 3]), tags: [], at: paidAt + 2 * MIN })
    }
    s.sessions[sessionId] = {
      id: sessionId,
      table,
      openedAt,
      paidAt,
      closedAt: paidAt + 5 * MIN,
      status: 'closed',
      guests: [{ id: `${sessionId}-g1`, name: 'Guest', bot: true, joinedAt: openedAt }],
    }
  }

  // ---- Live tables right now
  const live = (table, { openedAgoMin, guests }) => {
    const sessionId = `S${s.seq.session++}`
    s.sessions[sessionId] = {
      id: sessionId,
      table,
      openedAt: now - openedAgoMin * MIN,
      paidAt: null,
      closedAt: null,
      status: 'open',
      guests: guests.map((name, gi) => ({ id: `${sessionId}-g${gi + 1}`, name, bot: true, joinedAt: now - openedAgoMin * MIN })),
    }
    s.tables[table].sessionId = sessionId
    return s.sessions[sessionId]
  }
  const liveOrder = (sess, lines, { placedAgoSec, dispatched = true, served = false }) => {
    const id = `#${orderNo++}`
    const placedAt = now - placedAgoSec * 1000
    const items = lines
    s.orders[id] = {
      id,
      table: sess.table,
      sessionId: sess.id,
      guestId: sess.guests[0].id,
      guestName: sess.guests[0].name,
      placedAt,
      dispatchedAt: dispatched ? placedAt + 20_000 : null,
      servedAt: served ? now - 10 * MIN : null,
      items,
      subtotal: subtotalOf(items),
      etaMin: Math.max(...items.map((x) => x.minutes)) + 3,
      note: '',
    }
    return s.orders[id]
  }

  // T2 — eating (served)
  const t2 = live('T2', { openedAgoMin: 48, guests: ['Anita', 'Dev', 'Kiran'] })
  liveOrder(
    t2,
    [
      makeLine('chicken-tikka', { status: 'ready', guestId: t2.guests[0].id, spice: 'Hot', startedAt: now - 38 * MIN, readyAt: now - 24 * MIN }),
      makeLine('dal-makhani', { status: 'ready', guestId: t2.guests[1].id, startedAt: now - 38 * MIN, readyAt: now - 28 * MIN }),
      makeLine('garlic-naan', { qty: 3, status: 'ready', startedAt: now - 30 * MIN, readyAt: now - 25 * MIN }),
      makeLine('nimbu-soda', { qty: 2, status: 'ready', startedAt: now - 40 * MIN, readyAt: now - 38 * MIN }),
    ],
    { placedAgoSec: 42 * 60, served: true },
  )

  // T3 — cooking
  const t3 = live('T3', { openedAgoMin: 18, guests: ['Neha', 'Omar'] })
  liveOrder(
    t3,
    [
      makeLine('butter-chicken', { status: 'cooking', guestId: t3.guests[0].id, spice: 'Medium', startedAt: now - 30_000 }),
      makeLine('veg-biryani', { status: 'cooking', guestId: t3.guests[1].id, spice: 'Mild', startedAt: now - 20_000 }),
      makeLine('laccha-paratha', { qty: 2, status: 'queued' }),
      makeLine('mango-lassi', { qty: 2, status: 'ready', startedAt: now - 60_000, readyAt: now - 40_000 }),
    ],
    { placedAgoSec: 90 },
  )

  // T7 — just ordered, waiting for staff to dispatch
  const t7 = live('T7', { openedAgoMin: 6, guests: ['Farah', 'Leo', 'Ishaan', 'Maya'] })
  liveOrder(
    t7,
    [
      makeLine('paneer-tikka', { spice: 'Medium', guestId: t7.guests[0].id }),
      makeLine('gobi-65', { spice: 'Hot', guestId: t7.guests[1].id }),
      makeLine('malai-kofta', { spice: 'Mild', guestId: t7.guests[2].id }),
      makeLine('tandoori-roti', { qty: 4 }),
      makeLine('masala-chai', { qty: 2 }),
    ],
    { placedAgoSec: 12, dispatched: false },
  )

  // T8 — paying in cash, waiting for staff to confirm
  const t8 = live('T8', { openedAgoMin: 72, guests: ['Sara', 'Vikram'] })
  const o8 = liveOrder(
    t8,
    [
      makeLine('fish-moilee', { status: 'ready', guestId: t8.guests[0].id, startedAt: now - 60 * MIN, readyAt: now - 45 * MIN }),
      makeLine('dal-makhani', { portion: 'Half', status: 'ready', guestId: t8.guests[1].id, startedAt: now - 60 * MIN, readyAt: now - 50 * MIN }),
      makeLine('garlic-naan', { qty: 2, status: 'ready', startedAt: now - 52 * MIN, readyAt: now - 47 * MIN }),
      makeLine('gulab-jamun', { qty: 2, status: 'ready', startedAt: now - 20 * MIN, readyAt: now - 16 * MIN }),
    ],
    { placedAgoSec: 66 * 60, served: true },
  )
  const p8 = `P${s.seq.pay++}`
  s.payments[p8] = {
    id: p8,
    table: 'T8',
    sessionId: t8.id,
    guestId: t8.guests[0].id,
    guestName: 'Sara',
    amount: Math.round(o8.subtotal * 1.05),
    tip: Math.round(o8.subtotal * 0.1),
    method: 'cash',
    status: 'pending',
    at: now - 40_000,
    confirmedAt: null,
  }

  // T11 — seated, asked for water
  const t11 = live('T11', { openedAgoMin: 9, guests: ['Rhea', 'Arun', 'Zoya'] })
  const rq = `Q${s.seq.req++}`
  s.requests[rq] = { id: rq, table: 'T11', sessionId: t11.id, type: 'water', at: now - 25_000, status: 'open', ackAt: null, ackBy: null, doneAt: null, guestName: 'Rhea' }

  s.seq.order = Math.max(1044, orderNo)

  // ---- Games: other tables already playing
  s.games.tables = { T2: 140, T3: 95, T7: 60, T8: 175, T11: 30 }
  for (const sess of [t2, t3, t7, t8, t11]) {
    sess.guests.forEach((g, gi) => {
      s.games.players[g.id] = { id: g.id, name: g.name, table: sess.table, sessionId: sess.id, points: Math.round((s.games.tables[sess.table] / sess.guests.length) * (gi === 0 ? 1.2 : 0.9)), lastGame: 'trivia', at: now - gi * MIN, bot: true }
    })
  }

  s.events.push({ id: 'E0', type: 'service:open', at: now - 7 * 60 * MIN, table: null, text: 'Dinner service opened' })
  return s
}
