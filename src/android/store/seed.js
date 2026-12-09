// Initial demo state for EmberTable for Android: a dinner service already under way at
// Spice Route Kitchen. Table T5 is left free for the visitor to scan into. Everything is fictional.
//
// Unlike the web app, the menu lives IN the state (s.menu), because the owner edits it from the
// app and the AI menu scanner adds dishes to it — every diner's phone updates live.

import { MENU, COMBOS, RESTAURANT } from '../../data/menu.js'

export const STATE_VERSION = 3

export const TABLE_IDS = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12']
export const TABLE_SEATS = { T1: 2, T2: 4, T3: 2, T4: 4, T5: 4, T6: 6, T7: 4, T8: 4, T9: 2, T10: 6, T11: 4, T12: 8 }

export const STAFF = ['Ravi', 'Meena', 'Joseph']

/** Kitchen stations a dish can be cooked at. */
export const STATIONS = ['Tandoor', 'Curry', 'Drinks']

const MIN = 60_000

// Deterministic PRNG so every reset starts from the same evening.
export function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A menu item as stored in s.menu.items. */
export function makeDish(d, extra = {}) {
  return {
    id: d.id,
    name: d.name,
    category: d.category,
    price: d.price,
    desc: d.desc ?? '',
    veg: d.veg ?? true,
    allergens: d.allergens ?? [],
    spicy: d.spicy ?? false,
    halfOk: d.halfOk ?? false,
    station: d.station ?? 'Curry',
    minutes: d.minutes ?? 10,
    emoji: d.emoji ?? '🍽️',
    popular: d.popular ?? false,
    available: d.available ?? true,
    source: d.source ?? 'seed', // 'seed' | 'manual' | 'ai'
    createdAt: d.createdAt ?? 0,
    ...extra,
  }
}

let lineNo = 0
/** Build one order line from a dish (looked up in the given menu items map). */
export function makeLine(items, dishId, { qty = 1, portion = 'Full', spice, guestId = null, status = 'queued', startedAt = null, readyAt = null, combo = null, unit } = {}) {
  const d = items[dishId]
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
  const items = Object.fromEntries(MENU.map((d) => [d.id, makeDish(d)]))

  const s = {
    version: STATE_VERSION,
    rev: 0,
    createdAt: now,
    restaurant: {
      name: RESTAURANT.name,
      slug: RESTAURANT.slug,
      tagline: 'North & South Indian kitchen',
      address: '14 Residency Road, Bengaluru',
      phone: '+91 80 4000 2026',
      emoji: '🔥',
      wifi: { ...RESTAURANT.wifi },
      taxRate: 0.05,
      open: true,
    },
    owner: { name: 'Kavya Rao', pin: '2026' },
    settings: {
      autopilot: true, // simulated staff & kitchen act on their own (demo)
      speed: 15, // kitchen speed: 1 = real time, 15 = fast demo
      companions: true, // fill empty seats at your table with demo companions
      games: {
        enabled: { quiz: true, tap: true, emoji: true, memory: true, boxes: true },
        prize: 'Tonight’s top table wins a free Gulab Jamun for everyone',
        winBonus: 25, // table points for winning a table-vs-table match
      },
    },
    lastTickAt: 0,
    seq: { order: 1044, req: 1, pay: 1, rcpt: 1, session: 1, event: 1, member: 2, dish: 1, scan: 1, room: 1, challenge: 1 },
    menu: {
      categories: ['Starters', 'Mains', 'Breads', 'Drinks', 'Desserts'],
      items,
      combos: COMBOS.map((c) => ({ ...c, available: true })),
    },
    menuScans: [], // newest first: { id, at, status, provider, model, pages, thumb, items, publishedAt, added, updated, error }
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
    games: {
      rooms: {}, // see games.js
      players: {}, // guestId → { id, name, table, sessionId, points, bot, lastGame, at }
      tables: {}, // tableId → points tonight
      challenges: [], // { id, from, to, gameId, status, at, roomId }
      history: [], // finished matches: { roomId, gameId, mode, at, winnerTeam, winners, teams, scores }
      lastTickAt: 0,
    },
    events: [],
  }

  // ---- Past service: closed sessions over the last ~7 hours (drives the owner's numbers)
  const methods = ['card', 'card', 'upi', 'upi', 'google', 'cash', 'bank']
  let orderNo = 1000
  for (let i = 0; i < 26; i++) {
    const table = pick(TABLE_IDS)
    const openedAt = now - (7 * 60 - i * 15 - Math.floor(r() * 8)) * MIN
    const sessionId = `S${s.seq.session++}`
    const dishes = MENU.filter(() => r() < 0.28).slice(0, 6)
    if (dishes.length < 2) dishes.push(items['garlic-naan'], items['dal-makhani'])
    const placedAt = openedAt + 4 * MIN
    const lines = dishes.map((d) =>
      makeLine(items, d.id, {
        qty: d.category === 'Breads' ? 2 : 1,
        status: 'ready',
        startedAt: placedAt + MIN,
        readyAt: placedAt + (d.minutes + 1) * MIN,
      }),
    )
    const id = `#${orderNo++}`
    const subtotal = subtotalOf(lines)
    s.orders[id] = {
      id,
      table,
      sessionId,
      guestId: null,
      guestName: 'Guest',
      placedAt,
      dispatchedAt: placedAt + 30_000,
      servedAt: placedAt + 20 * MIN,
      items: lines,
      subtotal,
      etaMin: Math.max(...lines.map((x) => x.minutes)) + 3,
      note: '',
    }
    const total = Math.round(subtotal * 1.05)
    const tipPct = pick([0, 5, 10, 10])
    const paidAt = Math.min(openedAt + 55 * MIN, now - 6 * MIN)
    const pid = `P${s.seq.pay++}`
    s.payments[pid] = { id: pid, table, sessionId, guestId: null, guestName: 'Guest', amount: total, tip: Math.round((subtotal * tipPct) / 100), method: pick(methods), status: 'paid', at: paidAt, confirmedAt: paidAt }
    if (r() < 0.75) s.ratings.push({ id: `R${i + 1}`, table, sessionId, stars: pick([5, 5, 5, 4, 4, 3]), tags: [], at: paidAt + 2 * MIN })
    s.sessions[sessionId] = { id: sessionId, table, openedAt, paidAt, closedAt: paidAt + 5 * MIN, status: 'closed', guests: [{ id: `${sessionId}-g1`, name: 'Guest', bot: true, joinedAt: openedAt }] }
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
    s.orders[id] = {
      id,
      table: sess.table,
      sessionId: sess.id,
      guestId: sess.guests[0].id,
      guestName: sess.guests[0].name,
      placedAt,
      dispatchedAt: dispatched ? placedAt + 20_000 : null,
      servedAt: served ? now - 10 * MIN : null,
      items: lines,
      subtotal: subtotalOf(lines),
      etaMin: Math.max(...lines.map((x) => x.minutes)) + 3,
      note: '',
    }
    return s.orders[id]
  }
  const L = (dishId, opts) => makeLine(items, dishId, opts)

  // T2 — eating (served)
  const t2 = live('T2', { openedAgoMin: 48, guests: ['Anita', 'Dev', 'Kiran'] })
  liveOrder(
    t2,
    [
      L('chicken-tikka', { status: 'ready', guestId: t2.guests[0].id, spice: 'Hot', startedAt: now - 38 * MIN, readyAt: now - 24 * MIN }),
      L('dal-makhani', { status: 'ready', guestId: t2.guests[1].id, startedAt: now - 38 * MIN, readyAt: now - 28 * MIN }),
      L('garlic-naan', { qty: 3, status: 'ready', startedAt: now - 30 * MIN, readyAt: now - 25 * MIN }),
      L('nimbu-soda', { qty: 2, status: 'ready', startedAt: now - 40 * MIN, readyAt: now - 38 * MIN }),
    ],
    { placedAgoSec: 42 * 60, served: true },
  )

  // T3 — cooking
  const t3 = live('T3', { openedAgoMin: 18, guests: ['Neha', 'Omar'] })
  liveOrder(
    t3,
    [
      L('butter-chicken', { status: 'cooking', guestId: t3.guests[0].id, spice: 'Medium', startedAt: now - 30_000 }),
      L('veg-biryani', { status: 'cooking', guestId: t3.guests[1].id, spice: 'Mild', startedAt: now - 20_000 }),
      L('laccha-paratha', { qty: 2, status: 'queued' }),
      L('mango-lassi', { qty: 2, status: 'ready', startedAt: now - 60_000, readyAt: now - 40_000 }),
    ],
    { placedAgoSec: 90 },
  )

  // T7 — just ordered, waiting for staff to send it to the kitchen
  const t7 = live('T7', { openedAgoMin: 6, guests: ['Farah', 'Leo', 'Ishaan', 'Maya'] })
  liveOrder(
    t7,
    [
      L('paneer-tikka', { spice: 'Medium', guestId: t7.guests[0].id }),
      L('gobi-65', { spice: 'Hot', guestId: t7.guests[1].id }),
      L('malai-kofta', { spice: 'Mild', guestId: t7.guests[2].id }),
      L('tandoori-roti', { qty: 4 }),
      L('masala-chai', { qty: 2 }),
    ],
    { placedAgoSec: 12, dispatched: false },
  )

  // T8 — paying in cash, waiting for staff to confirm
  const t8 = live('T8', { openedAgoMin: 72, guests: ['Sara', 'Vikram'] })
  const o8 = liveOrder(
    t8,
    [
      L('fish-moilee', { status: 'ready', guestId: t8.guests[0].id, startedAt: now - 60 * MIN, readyAt: now - 45 * MIN }),
      L('dal-makhani', { portion: 'Half', status: 'ready', guestId: t8.guests[1].id, startedAt: now - 60 * MIN, readyAt: now - 50 * MIN }),
      L('garlic-naan', { qty: 2, status: 'ready', startedAt: now - 52 * MIN, readyAt: now - 47 * MIN }),
      L('gulab-jamun', { qty: 2, status: 'ready', startedAt: now - 20 * MIN, readyAt: now - 16 * MIN }),
    ],
    { placedAgoSec: 66 * 60, served: true },
  )
  const p8 = `P${s.seq.pay++}`
  s.payments[p8] = { id: p8, table: 'T8', sessionId: t8.id, guestId: t8.guests[0].id, guestName: 'Sara', amount: Math.round(o8.subtotal * 1.05), tip: Math.round(o8.subtotal * 0.1), method: 'cash', status: 'pending', at: now - 40_000, confirmedAt: null }

  // T11 — seated, asked for water
  const t11 = live('T11', { openedAgoMin: 9, guests: ['Rhea', 'Arun', 'Zoya'] })
  const rq = `Q${s.seq.req++}`
  s.requests[rq] = { id: rq, table: 'T11', sessionId: t11.id, type: 'water', at: now - 25_000, status: 'open', ackAt: null, ackBy: null, doneAt: null, guestName: 'Rhea' }

  s.seq.order = Math.max(1044, orderNo)

  // ---- Games: other tables already playing tonight
  s.games.tables = { T2: 140, T3: 95, T7: 60, T8: 175, T11: 30 }
  for (const sess of [t2, t3, t7, t8, t11]) {
    sess.guests.forEach((g, gi) => {
      s.games.players[g.id] = {
        id: g.id,
        name: g.name,
        table: sess.table,
        sessionId: sess.id,
        points: Math.round((s.games.tables[sess.table] / sess.guests.length) * (gi === 0 ? 1.2 : 0.9)),
        lastGame: pick(['quiz', 'tap', 'emoji', 'memory', 'boxes']),
        at: now - gi * MIN,
        bot: true,
      }
    })
  }
  s.games.history.push(
    { roomId: 'R-seed-1', gameId: 'quiz', mode: 'versus', at: now - 25 * MIN, winnerTeam: 'T8', teams: ['T8', 'T2'], winners: [], scores: {} },
    { roomId: 'R-seed-2', gameId: 'boxes', mode: 'table', at: now - 12 * MIN, winnerTeam: null, teams: ['T3'], winners: [t3.guests[1].id], scores: {} },
  )

  s.events.push({ id: 'E0', type: 'service:open', at: now - 7 * 60 * MIN, table: null, text: 'Dinner service opened' })
  return s
}
