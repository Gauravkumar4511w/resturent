// node --test src/android — cart and bill-split maths for the diner app.
import test from 'node:test'
import assert from 'node:assert/strict'
import { getState, resetState } from '../store/store.js'
import { createSeedState } from '../store/seed.js'
import { joinTable, placeOrder, pay, setDishAvailable } from '../store/actions.js'
import { sessionBill } from '../store/selectors.js'
import { EMPTY_CART, addLine, setLineQty, removeLine, priceCart, orderLines, kitchenNote, dishQtyInCart, MAX_QTY } from './cart/cart.js'
import { shareFor, tipFor, pointsFor, clampPeople, tableStatus, withTax, EMAIL_RE } from './bill/split.js'

const seed = () => createSeedState(Date.now())

test('cart: identical dishes merge, different options stay apart, rewards never merge', () => {
  let c = EMPTY_CART
  c = addLine(c, { kind: 'dish', dishId: 'paneer-tikka', qty: 1, portion: 'Full', spice: 'Hot' })
  c = addLine(c, { kind: 'dish', dishId: 'paneer-tikka', qty: 2, portion: 'Full', spice: 'Hot' })
  c = addLine(c, { kind: 'dish', dishId: 'paneer-tikka', qty: 1, portion: 'Half', spice: 'Hot' })
  c = addLine(c, { kind: 'dish', dishId: 'paneer-tikka', qty: 1, portion: 'Full', spice: 'Hot', note: 'no onion' })
  c = addLine(c, { kind: 'reward', dishId: 'masala-chai', reward: 'Free Masala Chai', points: 500 })
  c = addLine(c, { kind: 'reward', dishId: 'masala-chai', reward: 'Free Masala Chai', points: 500 })
  assert.equal(c.lines.length, 5)
  assert.equal(c.lines[0].qty, 3)
  assert.equal(dishQtyInCart(c, 'paneer-tikka'), 5)
  assert.equal(EMPTY_CART.lines.length, 0, 'the empty cart is never mutated')
})

test('cart: quantity changes, caps and removal', () => {
  let c = addLine(EMPTY_CART, { kind: 'dish', dishId: 'garlic-naan', qty: 2 })
  const id = c.lines[0].id
  c = setLineQty(c, id, 99)
  assert.equal(c.lines[0].qty, MAX_QTY)
  c = setLineQty(c, id, 0)
  assert.equal(c.lines.length, 0)
  c = addLine(c, { kind: 'combo', comboId: 'combo-sweet', qty: 1 })
  c = removeLine(c, c.lines[0].id)
  assert.equal(c.lines.length, 0)
})

test('cart: priced live from the menu; sold-out dishes are flagged and left out', () => {
  const s = seed()
  let c = EMPTY_CART
  c = addLine(c, { kind: 'dish', dishId: 'paneer-tikka', qty: 2, portion: 'Half', spice: 'Mild', note: 'less oil' })
  c = addLine(c, { kind: 'dish', dishId: 'garlic-naan', qty: 3 })
  c = addLine(c, { kind: 'combo', comboId: 'combo-sweet', qty: 1 })
  c = addLine(c, { kind: 'reward', dishId: 'masala-chai', reward: 'Free Masala Chai', points: 500 })
  let p = priceCart(s, c)
  // Half paneer tikka = 60% of 320 = 192
  assert.equal(p.subtotal, 192 * 2 + 90 * 3 + 199 + 0)
  assert.equal(p.count, 2 + 3 + 1 + 1)
  s.menu.items['garlic-naan'].available = false
  p = priceCart(s, c)
  assert.equal(p.blocked.length, 1)
  assert.equal(p.blocked[0].status, 'soldout')
  assert.equal(p.subtotal, 192 * 2 + 199)
  // A combo with a sold-out dish can't be ordered either
  s.menu.items['gulab-jamun'].available = false
  p = priceCart(s, c)
  assert.equal(p.lines.find((l) => l.kind === 'combo').status, 'soldout')
  // Removed dishes are 'gone'
  s.menu.items['paneer-tikka'].archived = true
  assert.equal(priceCart(s, c).lines[0].status, 'gone')
  assert.equal(kitchenNote(priceCart(s, addLine(EMPTY_CART, { kind: 'dish', dishId: 'dal-makhani', qty: 1, note: 'extra butter' })), 'birthday!'), 'Dal Makhani: extra butter · birthday!')
})

test('cart → placeOrder: the bill matches what the cart showed, sold-out lines are skipped', () => {
  resetState()
  const { sessionId } = joinTable({ table: 'T5', guestId: 'g-me', name: 'Me' })
  let c = EMPTY_CART
  c = addLine(c, { kind: 'dish', dishId: 'butter-chicken', qty: 1, spice: 'Hot' })
  c = addLine(c, { kind: 'combo', comboId: 'combo-curry', qty: 1 })
  c = addLine(c, { kind: 'dish', dishId: 'pista-kulfi', qty: 2 })
  setDishAvailable('pista-kulfi', false)
  const p = priceCart(getState(), c)
  const id = placeOrder({ table: 'T5', sessionId, guestId: 'g-me', guestName: 'Me', lines: orderLines(p), note: kitchenNote(p) })
  assert.match(id, /^#\d+$/)
  const bill = sessionBill(getState(), sessionId)
  assert.equal(bill.subtotal, p.subtotal)
  assert.equal(bill.subtotal, 420 + 799)
  assert.ok(!bill.lines.some((l) => l.dishId === 'pista-kulfi'))
})

test('split: full, equal and by my items — never more than the table still owes', () => {
  resetState()
  const { sessionId } = joinTable({ table: 'T5', guestId: 'g-a', name: 'Asha' })
  joinTable({ table: 'T5', guestId: 'g-b', name: 'Ben' })
  placeOrder({ table: 'T5', sessionId, guestId: 'g-a', guestName: 'Asha', lines: [{ kind: 'dish', dishId: 'butter-chicken', qty: 1 }] })
  placeOrder({ table: 'T5', sessionId, guestId: 'g-b', guestName: 'Ben', lines: [{ kind: 'dish', dishId: 'garlic-naan', qty: 2 }] })
  let bill = sessionBill(getState(), sessionId)
  assert.equal(bill.subtotal, 420 + 180)
  assert.equal(bill.total, 600 + 30)

  assert.equal(shareFor(bill, { mode: 'full', guestId: 'g-a' }).amount, 630)
  assert.equal(shareFor(bill, { mode: 'equal', people: 3, guestId: 'g-a' }).amount, 210)
  assert.equal(shareFor(bill, { mode: 'items', guestId: 'g-a' }).amount, withTax(bill, 420))
  assert.equal(shareFor(bill, { mode: 'items', guestId: 'g-a' }).amount, 441)
  assert.equal(shareFor(bill, { mode: 'items', guestId: 'nobody' }).amount, 0)

  // Asha pays an equal half by cash (pending): her equal share drops to 0, Ben's stays
  pay({ table: 'T5', sessionId, guestId: 'g-a', guestName: 'Asha', amount: shareFor(bill, { mode: 'equal', people: 2, guestId: 'g-a' }).amount, method: 'cash' })
  bill = sessionBill(getState(), sessionId)
  assert.equal(bill.pending, 315)
  assert.equal(shareFor(bill, { mode: 'equal', people: 2, guestId: 'g-a' }).amount, 0)
  assert.equal(shareFor(bill, { mode: 'equal', people: 2, guestId: 'g-b' }).amount, 315)
  assert.equal(shareFor(bill, { mode: 'items', guestId: 'g-b' }).amount, 189)
  assert.equal(shareFor(bill, { mode: 'full', guestId: 'g-b' }).amount, 315)

  const st = tableStatus(bill, getState().sessions[sessionId].guests)
  const asha = st.rows.find((r) => r.id === 'g-a')
  assert.equal(asha.pending, 315)
  assert.equal(asha.ordered, 441)
  assert.equal(st.settled, false)
  assert.ok(Math.abs(st.pendingPct - 50) < 0.01)
})

test('split helpers: tips, points, head count, email check', () => {
  assert.equal(tipFor(630, 10), 63)
  assert.equal(tipFor(630, 0), 0)
  assert.equal(tipFor(0, 15), 0)
  assert.equal(pointsFor(639), 63)
  assert.equal(pointsFor(-5), 0)
  assert.equal(clampPeople(1), 2)
  assert.equal(clampPeople(12), 8)
  assert.equal(clampPeople('4'), 4)
  assert.ok(EMAIL_RE.test('aarav@example.com'))
  assert.ok(!EMAIL_RE.test('aarav@example'))
  assert.ok(!EMAIL_RE.test('aarav example.com'))
})
