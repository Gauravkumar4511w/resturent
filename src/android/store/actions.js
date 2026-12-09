// Every change to the Android app goes through these functions (or games.js for game rooms).
// Each one mirrors a call / Socket.IO event the real server would handle (see README.md) and
// writes an entry to `state.events`, which the owner's live feed shows.

import { update, resetState } from './store.js'
import { STAFF, makeLine, makeDish, STATIONS } from './seed.js'
import { REQUEST_TYPES, sessionBill, LOYALTY, findDishByName, METHOD_LABEL } from './selectors.js'

const COMPANIONS = ['Priya', 'Arjun', 'Sam', 'Isha', 'Kabir']

export function logEvent(s, type, table, text) {
  s.events.push({ id: `E${s.seq.event++}`, type, at: Date.now(), table, text })
  if (s.events.length > 250) s.events.splice(0, s.events.length - 250)
}

/* ------------------------------------------------------------------ tables */

/**
 * Join a table from the QR code. Creates the table session if none is open and adds this phone
 * as a guest (taking a demo companion's seat if the table is full). Returns { sessionId, guestId }.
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
        COMPANIONS.slice(0, Math.min(2, Math.max(0, t.seats - 1))).forEach((n, i) => {
          const gid = `${id}-c${i + 1}`
          sess.guests.push({ id: gid, name: n, bot: true, joinedAt: Date.now() })
          s.games.players[gid] = { id: gid, name: n, table, sessionId: id, points: 0, lastGame: null, at: Date.now(), bot: true }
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
      if (sess.guests.length >= t.seats) {
        const bot = [...sess.guests].reverse().find((g) => g.bot)
        if (bot) {
          sess.guests = sess.guests.filter((g) => g.id !== bot.id)
          delete s.games.players[bot.id]
        }
      }
      sess.guests.push({ id: guestId, name: name || 'Guest', bot: false, joinedAt: Date.now() })
      s.games.players[guestId] = { id: guestId, name: name || 'Guest', table, sessionId: sess.id, points: 0, lastGame: null, at: Date.now(), bot: false }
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

/** This phone leaves the table (the session stays open for the others). */
export function leaveTable({ sessionId, guestId }) {
  return update((s) => {
    const sess = s.sessions[sessionId]
    if (!sess) return false
    const g = sess.guests.find((x) => x.id === guestId)
    sess.guests = sess.guests.filter((x) => x.id !== guestId)
    // Game rooms: leave lobbies (a host leaving cancels it); a bot finishes games in progress.
    for (const room of Object.values(s.games.rooms)) {
      if (!room.players.some((p) => p.id === guestId)) continue
      if (room.status === 'lobby') {
        if (room.hostId === guestId) room.status = 'cancelled'
        else room.players = room.players.filter((p) => p.id !== guestId)
      } else if (room.status === 'playing') {
        const p = room.players.find((x) => x.id === guestId)
        p.bot = true
        p.leftAt = Date.now()
      }
    }
    if (g) logEvent(s, 'table:left', sess.table, `${g.name} left ${sess.table}`)
  })
}

/** Owner: clear a table after the guests leave. Event: table:closed */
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
    Object.values(s.games.rooms).forEach((r) => {
      if (r.status !== 'finished' && r.teams.includes(table)) r.status = 'cancelled'
    })
    logEvent(s, 'table:closed', table, `${by} cleared ${table}`)
  })
}

/* ------------------------------------------------------------------ orders */

function comboItems(s, comboId, qty, guestId) {
  const combo = s.menu.combos.find((c) => c.id === comboId)
  if (!combo || combo.available === false) return []
  const dishes = combo.items.map((id) => s.menu.items[id])
  // A combo with a sold-out or removed dish can't be ordered.
  if (dishes.some((d) => !d || !d.available || d.archived)) return []
  const base = dishes.reduce((sum, d) => sum + d.price, 0) || 1
  let allocated = 0
  return dishes.map((d, i) => {
    const unit = i === dishes.length - 1 ? combo.price - allocated : Math.round((combo.price * d.price) / base)
    allocated += unit
    return makeLine(s.menu.items, d.id, { qty, unit, guestId, combo: combo.name, ...(d.spicy ? { spice: 'Medium' } : {}) })
  })
}

/**
 * Diner places the cart. `lines` are cart lines:
 *   { kind: 'dish', dishId, qty, portion: 'Full'|'Half', spice? }
 *   { kind: 'combo', comboId, qty }
 *   { kind: 'reward', dishId, reward: 'Free Masala Chai' }   (unit price 0)
 * Sold-out dishes are skipped. Returns the new order id ('#1044') or false. Event: order:placed
 */
export function placeOrder({ table, sessionId, guestId, guestName, lines, note = '' }) {
  return update((s) => {
    if (!lines?.length || !s.sessions[sessionId] || s.sessions[sessionId].status === 'closed') return false
    if (s.restaurant.open === false) return false // owner switched ordering off (Home → Open for orders)
    const items = []
    for (const l of lines) {
      if (l.kind === 'combo') items.push(...comboItems(s, l.comboId, l.qty, guestId))
      else if (l.kind === 'reward') {
        const d = s.menu.items[l.dishId]
        if (d && d.available && !d.archived) items.push({ ...makeLine(s.menu.items, l.dishId, { qty: 1, unit: 0, guestId }), reward: l.reward })
      } else {
        const d = s.menu.items[l.dishId]
        if (!d || !d.available || d.archived) continue
        items.push(makeLine(s.menu.items, l.dishId, { qty: l.qty, portion: l.portion ?? 'Full', spice: l.spice, guestId }))
      }
    }
    if (!items.length) return false
    const id = `#${s.seq.order++}`
    items.forEach((it, i) => (it.lineId = `${id}-${i + 1}`))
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

/** Owner/staff sends an order to the kitchen. Event: order:dispatched */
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
      it.startedAt = now
      changed++
    }
  }
  return changed ? o : false
}

/** Kitchen starts cooking queued items (optionally one station). Event: order:stage */
export function startItems(orderId, station = null) {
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

/** Kitchen bumps a whole station's part of a ticket (or the whole ticket when station is null). */
export function bumpStation(orderId, station = null) {
  return update((s) => {
    const o = setItems(s, orderId, (it) => !station || it.station === station, 'ready')
    if (!o) return false
    const all = o.items.every((i) => i.status === 'ready')
    logEvent(s, 'order:stage', o.table, all ? `${orderId} is ready for ${o.table}` : `${station} done for ${orderId}`)
  })
}

/** Kitchen undoes a bump. */
export function recallStation(orderId, station = null) {
  return update((s) => {
    const o = setItems(s, orderId, (it) => !station || it.station === station, 'recall')
    if (!o) return false
    logEvent(s, 'order:stage', o.table, `${station ?? 'Kitchen'} recalled ${orderId}`)
  })
}

/** Staff hands the food over. Event: order:served */
export function serveOrder(orderId, by = STAFF[0]) {
  return update((s) => {
    const o = s.orders[orderId]
    if (!o || o.servedAt) return false
    if (!o.dispatchedAt) o.dispatchedAt = Date.now()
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
 * Diner asks for help. type: 'waiter' | 'water' | 'napkins' | 'bill' | 'cutlery'.
 * An identical open request at the same table is reused. Returns the request id. Event: help:request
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

/** Diner withdraws an open request. */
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

export function earn(s, memberId, rupees, ref) {
  const m = memberId && s.loyalty.members[memberId]
  if (!m) return 0
  const pts = Math.floor(rupees / LOYALTY.pointsPer)
  if (!pts) return 0
  m.points += pts
  m.history.push({ at: Date.now(), delta: pts, reason: `Paid ${ref}` })
  logEvent(s, 'loyalty:earned', null, `${m.name} earned ${pts} points`)
  return pts
}

export function settleCheck(s, sessionId) {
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
 * Diner pays (part of) the bill at the table.
 *   amount: bill rupees (incl. GST) this payment covers; tip: extra rupees.
 *   method: 'upi' | 'google' | 'card' | 'cash' | 'bank'  (cash & bank stay 'pending' until staff confirm)
 *   share: 'full' | 'equal' | 'items' (how the diner split it — for the owner's records)
 * Returns { paymentId, status, points }. Event: payment:done / payment:pending
 */
export function pay({ table, sessionId, guestId, guestName, amount, tip = 0, method, memberId = null, share = 'full' }) {
  return update((s) => {
    if (!s.sessions[sessionId] || amount <= 0) return false
    const id = `P${s.seq.pay++}`
    const pending = method === 'cash' || method === 'bank'
    s.payments[id] = { id, table, sessionId, guestId, guestName, amount: Math.round(amount), tip: Math.round(tip), method, share, memberId, status: pending ? 'pending' : 'paid', at: Date.now(), confirmedAt: pending ? null : Date.now() }
    let points = 0
    if (!pending) points = earn(s, memberId, amount, id)
    logEvent(s, pending ? 'payment:pending' : 'payment:done', table, `${guestName} ${pending ? 'chose' : 'paid by'} ${METHOD_LABEL[method] ?? method} · ₹${Math.round(amount + tip).toLocaleString('en-IN')}`)
    settleCheck(s, sessionId)
    return { paymentId: id, status: pending ? 'pending' : 'paid', points }
  })
}

/** Owner confirms a cash / bank-transfer payment. Event: payment:done */
export function confirmPayment(id, by = STAFF[0]) {
  return update((s) => {
    const p = s.payments[id]
    if (!p || p.status !== 'pending') return false
    p.status = 'paid'
    p.confirmedAt = Date.now()
    earn(s, p.memberId, p.amount, id)
    logEvent(s, 'payment:done', p.table, `${by} confirmed ${METHOD_LABEL[p.method]} from ${p.table}`)
    settleCheck(s, p.sessionId)
  })
}

/* --------------------------------------------------------- after the meal */

/** One-tap rating (re-tapping updates it). Event: rating:submitted */
export function rate({ table, sessionId, guestId, stars, tags = [], comment = '' }) {
  return update((s) => {
    const existing = s.ratings.find((r) => r.sessionId === sessionId && r.guestId === guestId)
    if (existing) Object.assign(existing, { stars, tags, comment, at: Date.now() })
    else {
      s.ratings.push({ id: `R${s.ratings.length + 1}-${Date.now()}`, table, sessionId, guestId, stars, tags, comment, at: Date.now() })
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
    if (clean.length < 10) return false
    const found = Object.values(s.loyalty.members).find((m) => m.phone.replace(/\D/g, '') === clean)
    if (found) return found.id
    const id = `M${s.seq.member++}`
    s.loyalty.members[id] = { id, phone, name, points: LOYALTY.welcome, history: [{ at: Date.now(), delta: LOYALTY.welcome, reason: 'Welcome bonus' }] }
    logEvent(s, 'loyalty:joined', null, `${name} joined ${s.restaurant.name} Rewards`)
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
  })
}

/* -------------------------------------------------------------------- menu */

const slug = (name) =>
  String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40) || 'dish'

function cleanDish(d) {
  return {
    name: String(d.name ?? '').trim(),
    category: String(d.category ?? '').trim() || 'Mains',
    price: Math.max(0, Math.round(Number(d.price) || 0)),
    desc: String(d.desc ?? '').trim(),
    veg: !!d.veg,
    allergens: Array.isArray(d.allergens) ? d.allergens : [],
    spicy: !!d.spicy,
    halfOk: !!d.halfOk,
    station: STATIONS.includes(d.station) ? d.station : d.category === 'Drinks' || d.category === 'Desserts' ? 'Drinks' : 'Curry',
    minutes: Math.max(1, Math.round(Number(d.minutes) || 10)),
    emoji: d.emoji || '🍽️',
    popular: !!d.popular,
    available: d.available ?? true,
  }
}

function ensureCategory(s, category) {
  if (!s.menu.categories.includes(category)) s.menu.categories.push(category)
}

/** Owner adds a dish. Returns the new dish id. Event: menu:added */
export function addDish(input, { source = 'manual' } = {}) {
  return update((s) => {
    const d = cleanDish(input)
    if (!d.name) return false
    let id = slug(d.name)
    while (s.menu.items[id]) id = `${slug(d.name)}-${s.seq.dish++}`
    ensureCategory(s, d.category)
    s.menu.items[id] = makeDish({ ...d, id, source, createdAt: Date.now() })
    logEvent(s, 'menu:added', null, `Menu: added ${d.name} (${'₹' + d.price})`)
    return id
  })
}

/** Owner edits a dish (any fields). Event: menu:updated */
export function updateDish(id, patch) {
  return update((s) => {
    const cur = s.menu.items[id]
    if (!cur) return false
    const next = { ...cur, ...cleanDish({ ...cur, ...patch }) }
    ensureCategory(s, next.category)
    s.menu.items[id] = next
    logEvent(s, 'menu:updated', null, `Menu: updated ${next.name}`)
  })
}

/** Sold out / back on. Diners see it instantly. Event: menu:availability */
export function setDishAvailable(id, available) {
  return update((s) => {
    const d = s.menu.items[id]
    if (!d) return false
    d.available = !!available
    logEvent(s, 'menu:availability', null, `Menu: ${d.name} ${available ? 'back on' : 'sold out'}`)
  })
}

/** Remove a dish from the menu (kept archived so old orders and bills still read correctly). */
export function deleteDish(id) {
  return update((s) => {
    const d = s.menu.items[id]
    if (!d) return false
    d.archived = true
    d.available = false
    s.menu.combos.forEach((c) => {
      if (c.items.includes(id)) c.available = false
    })
    logEvent(s, 'menu:removed', null, `Menu: removed ${d.name}`)
  })
}

export function addCategory(name) {
  return update((s) => {
    const n = String(name).trim()
    if (!n || s.menu.categories.includes(n)) return false
    s.menu.categories.push(n)
  })
}

export function renameCategory(from, to) {
  return update((s) => {
    const n = String(to).trim()
    const i = s.menu.categories.indexOf(from)
    if (i < 0 || !n || s.menu.categories.includes(n)) return false
    s.menu.categories[i] = n
    Object.values(s.menu.items).forEach((d) => {
      if (d.category === from) d.category = n
    })
  })
}

/** Only empty categories can be deleted (move or remove their dishes first). */
export function deleteCategory(name) {
  return update((s) => {
    if (Object.values(s.menu.items).some((d) => d.category === name && !d.archived)) return false
    s.menu.categories = s.menu.categories.filter((c) => c !== name)
  })
}

/** Move a category one step up (-1) or down (+1) in the diner's tab order. */
export function moveCategory(name, dir) {
  return update((s) => {
    const c = s.menu.categories
    const i = c.indexOf(name)
    const j = i + dir
    if (i < 0 || j < 0 || j >= c.length) return false
    ;[c[i], c[j]] = [c[j], c[i]]
  })
}

export function setComboAvailable(id, available) {
  return update((s) => {
    const c = s.menu.combos.find((x) => x.id === id)
    if (!c) return false
    c.available = !!available
  })
}

/* ---------------------------------------------------------- AI menu scans */

/** Start a scan record (status 'processing'). `thumb` is a small data URL. Returns the scan id. */
export function createScan({ pages = 1, thumb = null }) {
  return update((s) => {
    const id = `SC${s.seq.scan++}`
    s.menuScans.unshift({ id, at: Date.now(), status: 'processing', provider: null, model: null, pages, thumb, items: [], publishedAt: null, added: 0, updated: 0, error: null })
    s.menuScans = s.menuScans.slice(0, 12)
    return id
  })
}

/** The AI finished: store the draft dishes for review (status 'review'). */
export function finishScan(id, { items, provider, model, notes = '' }) {
  return update((s) => {
    const sc = s.menuScans.find((x) => x.id === id)
    if (!sc) return false
    Object.assign(sc, { status: 'review', items, provider, model, notes, error: null })
  })
}

export function failScan(id, error) {
  return update((s) => {
    const sc = s.menuScans.find((x) => x.id === id)
    if (!sc) return false
    Object.assign(sc, { status: 'failed', error: String(error || 'Something went wrong') })
  })
}

/**
 * Publish reviewed dishes to the live menu. Each item: a dish draft (name, price, category, …)
 * plus optional `action`: 'add' (default) | 'update' (overwrite the same-named dish's price/desc)
 * | 'skip'. New categories are created. Returns { added, updated }. Event: menu:imported
 */
export function publishScan(id, items) {
  return update((s) => {
    const sc = s.menuScans.find((x) => x.id === id)
    let added = 0
    let updated = 0
    for (const raw of items) {
      if (raw.action === 'skip') continue
      const d = cleanDish(raw)
      if (!d.name || !d.price) continue
      const existing = findDishByName(s, d.name)
      ensureCategory(s, d.category)
      if (existing && raw.action !== 'add') {
        // "Update price": only the price (and a description if the dish had none). The owner's
        // category, veg/spice/allergen info and sold-out switch stay as they were.
        Object.assign(existing, { price: d.price, desc: existing.desc || d.desc })
        updated++
      } else {
        if (existing) {
          // "Add as new" with the same name: give it a distinct name so both can be edited.
          let n = 2
          while (findDishByName(s, `${d.name} (${n})`)) n++
          d.name = `${d.name} (${n})`
        }
        let did = slug(d.name)
        while (s.menu.items[did]) did = `${slug(d.name)}-${s.seq.dish++}`
        s.menu.items[did] = makeDish({ ...d, id: did, source: 'ai', createdAt: Date.now() })
        added++
      }
    }
    if (sc) Object.assign(sc, { status: 'published', publishedAt: Date.now(), added, updated, items })
    logEvent(s, 'menu:imported', null, `AI menu scan: ${added} dishes added, ${updated} updated`)
    return { added, updated }
  })
}

/** Remember the owner's review choices (ticks, edits) so reopening a scan resumes where they left off. */
export function saveScanDraft(id, rows) {
  return update((s) => {
    const sc = s.menuScans.find((x) => x.id === id)
    if (!sc || sc.status !== 'review') return false
    sc.draft = rows
  })
}

export function deleteScan(id) {
  return update((s) => {
    s.menuScans = s.menuScans.filter((x) => x.id !== id)
  })
}

/* --------------------------------------------------------- restaurant & demo */

/** Owner edits restaurant details: { name, tagline, address, phone, taxRate, open, wifi: {ssid,password} } */
export function updateRestaurant(patch) {
  return update((s) => {
    const { wifi, ...rest } = patch
    Object.assign(s.restaurant, rest)
    if (wifi) Object.assign(s.restaurant.wifi, wifi)
    logEvent(s, 'restaurant:updated', null, 'Restaurant details updated')
  })
}

/** Add tables up to `count` (removing only free tables from the end). */
export function setTableCount(count) {
  return update((s) => {
    const ids = Object.keys(s.tables).sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))
    const n = Math.max(1, Math.min(40, Math.round(count)))
    for (let i = ids.length + 1; i <= n; i++) s.tables[`T${i}`] = { id: `T${i}`, seats: 4, sessionId: null }
    for (let i = ids.length; i > n; i--) {
      const t = s.tables[`T${i}`]
      if (t && !t.sessionId) delete s.tables[`T${i}`]
      else break
    }
  })
}

export function setTableSeats(table, seats) {
  return update((s) => {
    if (!s.tables[table]) return false
    s.tables[table].seats = Math.max(1, Math.min(20, Math.round(seats)))
  })
}

/** Demo controls: { autopilot?, speed?, companions? } */
export function setSettings(patch) {
  return update((s) => {
    Object.assign(s.settings, patch)
  })
}

/** Games settings: { enabled?: {quiz: bool, …}, prize?: string, winBonus?: number } */
export function setGameSettings(patch) {
  return update((s) => {
    const { enabled, ...rest } = patch
    Object.assign(s.settings.games, rest)
    if (enabled) Object.assign(s.settings.games.enabled, enabled)
  })
}

export function resetDemo() {
  return resetState()
}
