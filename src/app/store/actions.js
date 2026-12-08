// Every change to the app goes through these functions. Each one mirrors a
// Socket.IO event the real server would broadcast (see README.md) and writes
// an entry to `state.events`, which the manager's live feed shows.

import { COMBOS, byId } from '../../data/menu.js'
import { update, resetState } from './store.js'
import { STAFF, makeLine } from './seed.js'
import { REQUEST_TYPES, sessionBill } from './selectors.js'

const COMPANIONS = ['Priya', 'Arjun', 'Sam']

function logEvent(s, type, table, text) {
  s.events.push({ id: `E${s.seq.event++}`, type, at: Date.now(), table, text })
  if (s.events.length > 250) s.events.splice(0, s.events.length - 250)
}

/* ------------------------------------------------------------------ tables */

/**
 * Join a table from the QR link. Creates the table session if none is open and
 * adds this phone as a guest. Returns { sessionId, guestId }.
 * Event: table:joined
 */
export function joinTable({ table, guestId, name = 'Guest' }) {
  return update((s) => {
    const t = s.tables[table]
    if (!t) return false
    let sess = t.sessionId ? s.sessions[t.sessionId] : null
    if (!sess || sess.status === 'closed') {
      const id = `S${s.seq.session++}`
      sess = { id, table, openedAt: Date.now(), paidAt: null, closedAt: null, status: 'open', guests: [] }
      if (s.settings.companions) {
        COMPANIONS.slice(0, Math.max(0, t.seats - 1)).forEach((n, i) => {
          sess.guests.push({ id: `${id}-c${i + 1}`, name: n, bot: true, joinedAt: Date.now() })
          s.games.players[`${id}-c${i + 1}`] = { id: `${id}-c${i + 1}`, name: n, table, sessionId: id, points: 0, lastGame: null, at: Date.now(), bot: true }
        })
      }
      s.sessions[id] = sess
      t.sessionId = id
      s.games.tables[table] = 0
      logEvent(s, 'table:opened', table, `${table} opened from the table QR`)
    }
    const existing = sess.guests.find((g) => g.id === guestId)
    if (existing) {
      existing.name = name || existing.name
    } else {
      // A real phone takes a companion's seat when the table is full.
      if (sess.guests.length >= t.seats) {
        const bot = [...sess.guests].reverse().find((g) => g.bot)
        if (bot) {
          sess.guests = sess.guests.filter((g) => g.id !== bot.id)
          delete s.games.players[bot.id]
        }
      }
      sess.guests.push({ id: guestId, name: name || 'Guest', bot: false, joinedAt: Date.now() })
      logEvent(s, 'table:joined', table, `${name || 'A guest'} joined ${table}`)
    }
    return { sessionId: sess.id, guestId }
  })
}

/** Change this phone's display name at the table. */
export function renameGuest({ sessionId, guestId, name }) {
  return update((s) => {
    const g = s.sessions[sessionId]?.guests.find((x) => x.id === guestId)
    if (!g) return false
    g.name = name
    if (s.games.players[guestId]) s.games.players[guestId].name = name
  })
}

/** Staff: clear a table after the guests leave. Event: table:closed */
export function closeTable(table, by = STAFF[0]) {
  return update((s) => {
    const t = s.tables[table]
    const sess = t?.sessionId && s.sessions[t.sessionId]
    if (!sess) return false
    sess.status = 'closed'
    sess.closedAt = Date.now()
    t.sessionId = null
    Object.values(s.requests).forEach((q) => {
      if (q.sessionId === sess.id && q.status !== 'done') {
        q.status = 'done'
        q.doneAt = Date.now()
      }
    })
    logEvent(s, 'table:closed', table, `${by} cleared ${table}`)
  })
}

/* ------------------------------------------------------------------ orders */

function comboItems(comboId, qty, guestId) {
  const combo = COMBOS.find((c) => c.id === comboId)
  if (!combo) return []
  const dishes = combo.items.map((id) => byId[id]).filter(Boolean)
  const base = dishes.reduce((sum, d) => sum + d.price, 0) || 1
  let allocated = 0
  return dishes.map((d, i) => {
    const unit = i === dishes.length - 1 ? combo.price - allocated : Math.round((combo.price * d.price) / base)
    allocated += unit
    return makeLine(d.id, { qty, unit, guestId, combo: combo.name, ...(d.spicy ? { spice: 'Medium' } : {}) })
  })
}

/**
 * Guest places the cart. `lines` are cart lines:
 *   { kind: 'dish', dishId, qty, portion: 'Full'|'Half', spice? }
 *   { kind: 'combo', comboId, qty }
 *   { kind: 'reward', dishId, qty: 1, reward: 'Free Masala Chai' }   (unit price 0)
 * Returns the new order id, e.g. '#1044'. Event: order:placed
 */
export function placeOrder({ table, sessionId, guestId, guestName, lines, note = '' }) {
  return update((s) => {
    if (!lines?.length || !s.sessions[sessionId] || s.sessions[sessionId].status === 'closed') return false
    const items = []
    for (const l of lines) {
      if (l.kind === 'combo') items.push(...comboItems(l.comboId, l.qty, guestId))
      else if (l.kind === 'reward') items.push({ ...makeLine(l.dishId, { qty: 1, unit: 0, guestId }), reward: l.reward })
      else items.push(makeLine(l.dishId, { qty: l.qty, portion: l.portion ?? 'Full', spice: l.spice, guestId }))
    }
    if (!items.length) return false
    const id = `#${s.seq.order++}`
    // Line ids are unique per order, whichever tab created them.
    items.forEach((it, i) => (it.lineId = `${id}-${i + 1}`))
    // Ordering more after the table settled reopens the bill.
    const sess = s.sessions[sessionId]
    if (sess.status === 'paid') {
      sess.status = 'open'
      sess.paidAt = null
      logEvent(s, 'table:reopened', table, `${table} ordered more after paying — bill reopened`)
    }
    s.orders[id] = {
      id,
      table,
      sessionId,
      guestId,
      guestName,
      placedAt: Date.now(),
      dispatchedAt: null,
      servedAt: null,
      items,
      subtotal: items.reduce((sum, i) => sum + i.unit * i.qty, 0),
      etaMin: Math.max(...items.map((i) => i.minutes)) + 3,
      note,
    }
    logEvent(s, 'order:placed', table, `${table} placed order ${id} (${items.reduce((n, i) => n + i.qty, 0)} items)`)
    return id
  })
}

/** Staff sends an order to the kitchen display. Event: order:dispatched */
export function dispatchOrder(orderId, by = STAFF[0]) {
  return update((s) => {
    const o = s.orders[orderId]
    if (!o || o.dispatchedAt) return false
    o.dispatchedAt = Date.now()
    logEvent(s, 'order:dispatched', o.table, `${by} sent ${orderId} to the kitchen`)
  })
}

function setItems(s, orderId, pred, to) {
  const o = s.orders[orderId]
  if (!o || !o.dispatchedAt) return false
  let changed = 0
  const now = Date.now()
  for (const it of o.items) {
    if (!pred(it)) continue
    if (to === 'cooking' && it.status === 'queued') {
      it.status = 'cooking'
      it.startedAt = now
      changed++
    } else if (to === 'ready' && it.status !== 'ready') {
      it.startedAt = it.startedAt ?? now
      it.status = 'ready'
      it.readyAt = now
      changed++
    } else if (to === 'recall' && it.status === 'ready') {
      it.status = 'cooking'
      it.readyAt = null
      it.startedAt = now // fresh cook clock, so the autopilot doesn't re-bump it straight away
      changed++
    }
  }
  return changed ? o : false
}

/** Kitchen starts cooking queued items (optionally one station). Event: order:stage */
export function startItems(orderId, station) {
  return update((s) => {
    const o = setItems(s, orderId, (it) => !station || it.station === station, 'cooking')
    if (!o) return false
    logEvent(s, 'order:stage', o.table, `Kitchen started ${orderId}${station ? ` · ${station}` : ''}`)
  })
}

/** Kitchen marks one item ready. Event: item:ready */
export function bumpItem(orderId, lineId) {
  return update((s) => {
    const o = setItems(s, orderId, (it) => it.lineId === lineId, 'ready')
    if (!o) return false
    const it = o.items.find((x) => x.lineId === lineId)
    logEvent(s, 'item:ready', o.table, `${it.name} ready for ${o.table}`)
  })
}

/** Kitchen bumps a whole station's part of a ticket. Event: order:stage */
export function bumpStation(orderId, station) {
  return update((s) => {
    const o = setItems(s, orderId, (it) => it.station === station, 'ready')
    if (!o) return false
    const all = o.items.every((i) => i.status === 'ready')
    logEvent(s, 'order:stage', o.table, all ? `${orderId} is ready for ${o.table}` : `${station} done for ${orderId}`)
  })
}

/** Kitchen undoes a bump (puts a station's items back to cooking). */
export function recallStation(orderId, station) {
  return update((s) => {
    const o = setItems(s, orderId, (it) => it.station === station, 'recall')
    if (!o) return false
    logEvent(s, 'order:stage', o.table, `${station} recalled ${orderId}`)
  })
}

/** Staff hands the food over. Event: order:served */
export function serveOrder(orderId, by = STAFF[0]) {
  return update((s) => {
    const o = s.orders[orderId]
    if (!o || o.servedAt) return false
    o.items.forEach((it) => {
      if (it.status !== 'ready') {
        it.status = 'ready'
        it.readyAt = Date.now()
      }
    })
    o.servedAt = Date.now()
    logEvent(s, 'order:served', o.table, `${by} served ${orderId} at ${o.table}`)
  })
}

/* ---------------------------------------------------------------- requests */

/**
 * Guest asks for help. type: 'waiter' | 'water' | 'napkins' | 'bill' | 'cutlery'.
 * An identical open request at the same table is reused. Returns the request id.
 * Event: help:request
 */
export function requestHelp({ table, sessionId, type, guestName = 'Guest' }) {
  return update((s) => {
    const open = Object.values(s.requests).find((q) => q.table === table && q.type === type && q.status !== 'done')
    if (open) return open.id
    const id = `Q${s.seq.req++}`
    s.requests[id] = { id, table, sessionId, type, at: Date.now(), status: 'open', ackAt: null, ackBy: null, doneAt: null, guestName }
    logEvent(s, 'help:request', table, `${table} asked for ${REQUEST_TYPES[type]?.label.toLowerCase() ?? type}`)
    return id
  })
}

/** Staff has seen it and is on the way. Event: help:ack */
export function ackRequest(id, by = STAFF[0]) {
  return update((s) => {
    const q = s.requests[id]
    if (!q || q.status !== 'open') return false
    q.status = 'ack'
    q.ackAt = Date.now()
    q.ackBy = by
    logEvent(s, 'help:ack', q.table, `${by} is on the way to ${q.table}`)
  })
}

/** Request handled. Event: help:resolved */
export function resolveRequest(id, by = STAFF[0]) {
  return update((s) => {
    const q = s.requests[id]
    if (!q || q.status === 'done') return false
    q.status = 'done'
    q.ackAt = q.ackAt ?? Date.now()
    q.ackBy = q.ackBy ?? by
    q.doneAt = Date.now()
    logEvent(s, 'help:resolved', q.table, `${REQUEST_TYPES[q.type]?.label ?? q.type} done at ${q.table}`)
  })
}

/** Guest withdraws an open request. */
export function cancelRequest(id) {
  return update((s) => {
    const q = s.requests[id]
    if (!q || q.status === 'done') return false
    q.status = 'done'
    q.doneAt = Date.now()
    q.cancelled = true
  })
}

/* ---------------------------------------------------------------- payments */

function earn(s, memberId, rupees, ref) {
  const m = memberId && s.loyalty.members[memberId]
  if (!m) return 0
  const pts = Math.floor(rupees / 10)
  if (!pts) return 0
  m.points += pts
  m.history.push({ at: Date.now(), delta: pts, reason: `Paid ${ref}` })
  logEvent(s, 'loyalty:earned', null, `${m.name} earned ${pts} points`)
  return pts
}

function settleCheck(s, sessionId) {
  const sess = s.sessions[sessionId]
  if (!sess || sess.status !== 'open') return
  const bill = sessionBill(s, sessionId)
  if (bill.total > 0 && bill.remaining <= 0 && bill.pending <= 0) {
    sess.status = 'paid'
    sess.paidAt = Date.now()
    logEvent(s, 'table:paid', sess.table, `${sess.table} has paid in full`)
  }
}

/**
 * Guest pays (part of) the bill at the table.
 *   amount: rupees of the bill (incl. GST) this payment covers; tip: extra rupees.
 *   method: 'cash' | 'bank' | 'card' | 'apple' | 'google'
 * Cash and bank transfers stay 'pending' until staff confirm them.
 * Returns { paymentId, status, points }. Event: payment:done / payment:pending
 */
export function pay({ table, sessionId, guestId, guestName, amount, tip = 0, method, memberId = null, share = 'full' }) {
  return update((s) => {
    if (!s.sessions[sessionId] || amount <= 0) return false
    const id = `P${s.seq.pay++}`
    const pending = method === 'cash' || method === 'bank'
    s.payments[id] = {
      id,
      table,
      sessionId,
      guestId,
      guestName,
      amount: Math.round(amount),
      tip: Math.round(tip),
      method,
      share,
      memberId,
      status: pending ? 'pending' : 'paid',
      at: Date.now(),
      confirmedAt: pending ? null : Date.now(),
    }
    let points = 0
    if (!pending) points = earn(s, memberId, amount, id)
    logEvent(s, pending ? 'payment:pending' : 'payment:done', table, `${guestName} ${pending ? 'chose' : 'paid by'} ${METHOD_WORD[method] ?? method} · ₹${Math.round(amount + tip).toLocaleString('en-IN')}`)
    settleCheck(s, sessionId)
    return { paymentId: id, status: pending ? 'pending' : 'paid', points }
  })
}

const METHOD_WORD = { cash: 'cash', bank: 'bank transfer', card: 'card', apple: 'Apple Pay', google: 'Google Pay' }

/** Staff confirms a cash / bank-transfer payment. Event: payment:done */
export function confirmPayment(id, by = STAFF[0]) {
  return update((s) => {
    const p = s.payments[id]
    if (!p || p.status !== 'pending') return false
    p.status = 'paid'
    p.confirmedAt = Date.now()
    earn(s, p.memberId, p.amount, id)
    logEvent(s, 'payment:done', p.table, `${by} confirmed ${METHOD_WORD[p.method]} from ${p.table}`)
    settleCheck(s, p.sessionId)
  })
}

/* --------------------------------------------------------- after the meal */

/** One-tap rating (re-tapping updates it). Event: rating:submitted */
export function rate({ table, sessionId, guestId, stars, tags = [] }) {
  return update((s) => {
    const existing = s.ratings.find((r) => r.sessionId === sessionId && r.guestId === guestId)
    if (existing) {
      existing.stars = stars
      existing.tags = tags
      existing.at = Date.now()
    } else {
      s.ratings.push({ id: `R${s.ratings.length + 1}-${Date.now()}`, table, sessionId, guestId, stars, tags, at: Date.now() })
      logEvent(s, 'rating:submitted', table, `${table} rated the meal ${stars}★`)
    }
  })
}

/** Email the itemized receipt (demo: recorded, nothing is sent). Event: receipt:sent */
export function sendReceipt({ table, sessionId, guestId, email }) {
  return update((s) => {
    const id = `RC${s.seq.rcpt++}`
    s.receipts.push({ id, table, sessionId, guestId, email, at: Date.now() })
    logEvent(s, 'receipt:sent', table, `Receipt emailed for ${table}`)
    return id
  })
}

/* ----------------------------------------------------------------- loyalty */

/** Join (or log back into) rewards with a phone number. Returns the member id. */
export function joinRewards({ phone, name = 'Member' }) {
  return update((s) => {
    const clean = phone.replace(/\D/g, '')
    const found = Object.values(s.loyalty.members).find((m) => m.phone.replace(/\D/g, '') === clean)
    if (found) return found.id
    const id = `M${s.seq.member++}`
    s.loyalty.members[id] = { id, phone, name, points: 50, history: [{ at: Date.now(), delta: 50, reason: 'Welcome bonus' }] }
    logEvent(s, 'loyalty:joined', null, `${name} joined Spice Route Rewards`)
    return id
  })
}

/** Spend points on a reward. Returns true if there were enough points. */
export function redeemReward(memberId, { points, label }) {
  return update((s) => {
    const m = s.loyalty.members[memberId]
    if (!m || m.points < points) return false
    m.points -= points
    m.history.push({ at: Date.now(), delta: -points, reason: label })
    logEvent(s, 'loyalty:redeemed', null, `${m.name} redeemed ${label}`)
    return true
  })
}

/** Give points back when a redeemed free item is removed from the cart before ordering. */
export function refundReward(memberId, { points, label }) {
  return update((s) => {
    const m = s.loyalty.members[memberId]
    if (!m || !points) return false
    m.points += points
    m.history.push({ at: Date.now(), delta: points, reason: `Refund: ${label}` })
    logEvent(s, 'loyalty:refunded', null, `${m.name} got ${points} points back (${label} removed)`)
    return true
  })
}

/* ------------------------------------------------------------------- games */

/**
 * Add game points for a player; they also count toward their table.
 * (Not written to the event log — scores change too often for the manager feed.)
 */
export function addGameScore({ table, sessionId, guestId, name, game, points }) {
  return update((s) => {
    const prev = s.games.players[guestId]
    // A new visit (new table session) starts the player from zero.
    const p = prev && prev.sessionId === sessionId ? prev : { id: guestId, name, table, sessionId, points: 0, bot: false }
    p.points += points
    p.lastGame = game
    p.at = Date.now()
    p.name = name
    s.games.players[guestId] = p
    s.games.tables[table] = (s.games.tables[table] ?? 0) + points
  })
}

/** Accept / decline / finish a challenge from another table. status: 'accepted'|'declined'|'won'|'lost' */
export function setChallenge(id, status) {
  return update((s) => {
    const c = s.games.challenges.find((x) => x.id === id)
    if (!c) return false
    c.status = status
    if (status === 'won') {
      s.games.tables[c.to] = (s.games.tables[c.to] ?? 0) + 20
      logEvent(s, 'game:challenge', c.to, `${c.to} beat ${c.from} at ${c.gameLabel}`)
    }
  })
}

/* ---------------------------------------------------------------- settings */

/** Demo controls: { autopilot?: boolean, speed?: 1 | 15, companions?: boolean } */
export function setSettings(patch) {
  return update((s) => {
    Object.assign(s.settings, patch)
  })
}

export function resetDemo() {
  resetState()
}

// Internal helpers shared with the simulator (sim.js). Not for UI code.
export { logEvent as _logEvent, earn as _earn, settleCheck as _settleCheck, METHOD_WORD as _METHOD_WORD }
