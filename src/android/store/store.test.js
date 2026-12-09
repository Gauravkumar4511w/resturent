// node --test src/android  — store + game-room smoke tests (no browser needed).
import test from 'node:test'
import assert from 'node:assert/strict'
import { getState, resetState } from './store.js'
import { joinTable, placeOrder, dispatchOrder, bumpStation, serveOrder, requestHelp, ackRequest, pay, confirmPayment, addDish, setDishAvailable, publishScan, createScan, finishScan } from './actions.js'
import { createRoom, startRoom, tickGames, roomMove, joinRoom } from './games.js'
import { sessionBill, orderStage, parseTableCode } from './selectors.js'

test('diner joins, orders, kitchen cooks, staff serve, table pays', () => {
  resetState()
  const { sessionId } = joinTable({ table: 'T5', guestId: 'g-a', name: 'Aarav' })
  assert.ok(sessionId)
  const id = placeOrder({ table: 'T5', sessionId, guestId: 'g-a', guestName: 'Aarav', lines: [{ kind: 'dish', dishId: 'paneer-tikka', qty: 1, portion: 'Half', spice: 'Hot' }, { kind: 'combo', comboId: 'combo-sweet', qty: 1 }] })
  assert.match(id, /^#\d+$/)
  assert.equal(orderStage(getState().orders[id]), 'ordered')
  dispatchOrder(id)
  bumpStation(id, null)
  assert.equal(orderStage(getState().orders[id]), 'ready')
  serveOrder(id)
  assert.equal(orderStage(getState().orders[id]), 'served')
  const q = requestHelp({ table: 'T5', sessionId, type: 'water', guestName: 'Aarav' })
  ackRequest(q)
  assert.equal(getState().requests[q].status, 'ack')
  const bill = sessionBill(getState(), sessionId)
  const r = pay({ table: 'T5', sessionId, guestId: 'g-a', guestName: 'Aarav', amount: bill.remaining, tip: 20, method: 'cash' })
  assert.equal(r.status, 'pending')
  confirmPayment(r.paymentId)
  assert.equal(getState().sessions[sessionId].status, 'paid')
})

test('owner menu edits and AI scan publish reach the live menu', () => {
  resetState()
  const id = addDish({ name: 'Masala Dosa', category: 'South Indian', price: 180, veg: true })
  assert.ok(getState().menu.items[id])
  assert.ok(getState().menu.categories.includes('South Indian'))
  setDishAvailable(id, false)
  assert.equal(getState().menu.items[id].available, false)
  const sc = createScan({ pages: 1 })
  finishScan(sc, { items: [{ name: 'Filter Coffee', price: 80, category: 'Drinks' }, { name: 'Paneer Tikka', price: 340, category: 'Starters' }], provider: 'demo', model: 'demo' })
  const res = publishScan(sc, getState().menuScans[0].items)
  assert.deepEqual(res, { added: 1, updated: 1 })
  assert.equal(getState().menu.items['paneer-tikka'].price, 340)
})

test('QR codes parse', () => {
  assert.equal(parseTableCode('https://embertable.app/t/spice-route/T5'), 'T5')
  assert.equal(parseTableCode('table 7'), 'T7')
  assert.equal(parseTableCode('/app/guest?table=T12'), 'T12')
  assert.equal(parseTableCode('hello'), null)
})

test('quiz: table lobby fills with companions, bots play to the end, points awarded', () => {
  resetState()
  joinTable({ table: 'T5', guestId: 'g-a', name: 'Aarav' })
  const roomId = createRoom({ gameId: 'quiz', mode: 'table', host: { id: 'g-a', name: 'Aarav', table: 'T5' } })
  assert.ok(roomId)
  let now = Date.now() + 5000
  tickGames(now)
  const room = getState().games.rooms[roomId]
  assert.ok(room.players.length >= 2, 'companions joined')
  assert.ok(startRoom(roomId, 'g-a'))
  // The human answers question 1 correctly, then idles; bots + timers do the rest.
  let guard = 0
  while (getState().games.rooms[roomId].status === 'playing' && guard++ < 400) {
    now += 1000
    const st = getState().games.rooms[roomId].state
    if (st.phase === 'question' && !st.answers[st.round]?.['g-a']) roomMove(roomId, 'g-a', { type: 'answer', choice: st.questions[st.round].answer })
    tickGames(now)
  }
  const done = getState().games.rooms[roomId]
  assert.equal(done.status, 'finished')
  assert.ok(done.results.ranking.length >= 2)
  assert.ok(getState().games.tables.T5 > 0)
})

test('quiz: versus another table (demo table joins as opponents)', () => {
  resetState()
  joinTable({ table: 'T5', guestId: 'g-a', name: 'Aarav' })
  const roomId = createRoom({ gameId: 'quiz', mode: 'versus', host: { id: 'g-a', name: 'Aarav', table: 'T5' }, opponentTable: 'T3' })
  assert.ok(roomId)
  let now = Date.now() + 8000
  tickGames(now)
  const room = getState().games.rooms[roomId]
  assert.ok(room.players.some((p) => p.team === 'T3'), 'T3 joined')
  assert.equal(joinRoom(roomId, { id: 'x', name: 'X', table: 'T9' }), false, 'outsiders cannot join')
  assert.ok(startRoom(roomId, 'g-a'))
  let guard = 0
  while (getState().games.rooms[roomId].status === 'playing' && guard++ < 400) {
    now += 1000
    tickGames(now)
  }
  const done = getState().games.rooms[roomId]
  assert.equal(done.status, 'finished')
  assert.ok('T5' in done.results.teamTotals && 'T3' in done.results.teamTotals)
})

test('a closed restaurant takes no new orders; AI scan updates keep the owner’s settings', async () => {
  const { updateRestaurant } = await import('./actions.js')
  resetState()
  const { sessionId } = joinTable({ table: 'T5', guestId: 'g-a', name: 'Aarav' })
  updateRestaurant({ open: false })
  assert.equal(placeOrder({ table: 'T5', sessionId, guestId: 'g-a', guestName: 'Aarav', lines: [{ kind: 'dish', dishId: 'garlic-naan', qty: 1 }] }), false)
  updateRestaurant({ open: true })
  assert.match(placeOrder({ table: 'T5', sessionId, guestId: 'g-a', guestName: 'Aarav', lines: [{ kind: 'dish', dishId: 'garlic-naan', qty: 1 }] }), /^#/)

  setDishAvailable('paneer-tikka', false)
  const sc = createScan({ pages: 1 })
  finishScan(sc, { items: [{ name: 'Paneer Tikka', price: 360, category: 'Specials', veg: false }, { name: 'Gobi 65', price: 250, category: 'Starters', action: 'add' }], provider: 'demo', model: 'demo' })
  publishScan(sc, [{ name: 'Paneer Tikka', price: 360, category: 'Specials', veg: false, action: 'update' }, { name: 'Gobi 65', price: 250, category: 'Starters', action: 'add' }])
  const pt = getState().menu.items['paneer-tikka']
  assert.equal(pt.price, 360)
  assert.equal(pt.category, 'Starters', 'category kept')
  assert.equal(pt.veg, true, 'veg kept')
  assert.equal(pt.available, false, 'still sold out')
  assert.ok(Object.values(getState().menu.items).some((d) => d.name === 'Gobi 65 (2)'), 'add-as-new gets a distinct name')
})
