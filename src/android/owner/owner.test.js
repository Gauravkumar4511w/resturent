// node --test — owner app pure helpers (aging, formatting, alerts, QR, dish form, analytics).
import test from 'node:test'
import assert from 'node:assert/strict'
import { getState, resetState } from '../store/store.js'
import { joinTable, placeOrder, requestHelp, addDish } from '../store/actions.js'
import { ageLevel, AGE, fmtPrep, fmtRating, greeting, firstName, hourLabel, hourShort, lineDetails, pctOf, feedMeta, recentEvents, plural } from './lib/owner.js'
import { needsYou, alertCounts, arrivalKeys, newArrivals } from './lib/alerts.js'
import { qrMatrix, matrixToPath, qrSvg } from './lib/qr.js'
import { emptyForm, dishToForm, validateDish, formToDish, categoryCounts, NEW_CATEGORY } from './lib/dish.js'
import { hourSeries, peakOf, methodRows, ratingDistribution, matchWinner } from './lib/analytics.js'

test('ticket aging: basil < 8 min, saffron 8–15, tomato > 15', () => {
  assert.equal(ageLevel(0), 'ok')
  assert.equal(ageLevel(7.9), 'ok')
  assert.equal(ageLevel(8), 'soon')
  assert.equal(ageLevel(15), 'soon')
  assert.equal(ageLevel(15.1), 'late')
  assert.equal(AGE.ok.tint, 'basil')
  assert.equal(AGE.soon.tint, 'saffron')
  assert.equal(AGE.late.tint, 'tomato')
})

test('formatting helpers', () => {
  assert.equal(fmtPrep(0), '—')
  assert.equal(fmtPrep(14 * 60_000 + 20_000), '14 min')
  assert.equal(fmtPrep(5_000), '1 min')
  assert.equal(fmtRating(0), '—')
  assert.equal(fmtRating(4.567), '4.6')
  assert.equal(greeting(9), 'Good morning')
  assert.equal(greeting(14), 'Good afternoon')
  assert.equal(greeting(20), 'Good evening')
  assert.equal(firstName('Kavya Rao'), 'Kavya')
  assert.equal(hourLabel(0), '12 am')
  assert.equal(hourLabel(12), '12 pm')
  assert.equal(hourLabel(19), '7 pm')
  assert.equal(hourShort(19), '7p')
  assert.equal(pctOf(1, 4), 25)
  assert.equal(pctOf(1, 0), 0)
  assert.equal(plural(1, 'item'), '1 item')
  assert.equal(plural(3, 'item'), '3 items')
  assert.deepEqual(lineDetails({ portion: 'Half', spice: 'Hot', combo: 'Thali' }), ['Half', 'Hot', 'Combo: Thali'])
  assert.deepEqual(lineDetails({ portion: 'Full' }), [])
  assert.equal(feedMeta('order:placed').tint, 'saffron')
  assert.equal(feedMeta('nope').tint, 'neutral')
})

test('needs-you list, badge counts and new-arrival detection', () => {
  resetState()
  const s0 = getState()
  const items = needsYou(s0)
  // Seed: T11 water request, T7 new order, T8 cash payment pending.
  assert.equal(items[0].kind, 'request')
  assert.ok(items.some((i) => i.kind === 'order' && i.table === 'T7'))
  assert.ok(items.some((i) => i.kind === 'payment' && i.table === 'T8'))
  const c = alertCounts(s0)
  assert.equal(c.home, items.length)
  assert.equal(c.tables, c.requests + c.payments)

  const seen = arrivalKeys(s0)
  assert.deepEqual(newArrivals(seen, s0).orders, [])
  const { sessionId } = joinTable({ table: 'T5', guestId: 'g-t', name: 'Test' })
  placeOrder({ table: 'T5', sessionId, guestId: 'g-t', guestName: 'Test', lines: [{ kind: 'dish', dishId: 'paneer-tikka', qty: 1 }] })
  requestHelp({ table: 'T5', sessionId, type: 'waiter', guestName: 'Test' })
  const next = newArrivals(seen, getState())
  assert.equal(next.orders.length, 1)
  assert.equal(next.orders[0].table, 'T5')
  assert.equal(next.requests.length, 1)
  assert.equal(newArrivals(next.keys, getState()).orders.length, 0)
  assert.ok(recentEvents(getState(), 3).length <= 3)
  assert.ok(recentEvents(getState(), 50)[0].at >= recentEvents(getState(), 50).at(-1).at)
})

test('QR matrix renders to a scannable-shaped SVG path', () => {
  const m = qrMatrix('https://embertable.app/t/spice-route/T5')
  assert.ok(m.length >= 21 && (m.length - 17) % 4 === 0, 'valid QR version size')
  // Finder pattern: top row of the top-left square is 7 dark modules then a light one.
  assert.deepEqual(m[0].slice(0, 8), [true, true, true, true, true, true, true, false])
  assert.equal(matrixToPath([[true, true, false, true]], 1), 'M1 1h2v1h-2zM4 1h1v1h-1z')
  assert.equal(matrixToPath([[false]]), '')
  const svg = qrSvg('T5', { margin: 2 })
  assert.equal(svg.size, svg.modules + 4)
  assert.match(svg.path, /^M2 2h7/)
})

test('dish form: validation and conversion', () => {
  resetState()
  const s = getState()
  const f = emptyForm('Mains')
  assert.ok(validateDish(f, s).name)
  assert.ok(validateDish(f, s).price)
  const ok = { ...f, name: 'Masala Dosa', price: '180' }
  assert.deepEqual(validateDish(ok, s), {})
  assert.ok(validateDish({ ...ok, name: 'paneer tikka' }, s).name, 'duplicate name')
  assert.deepEqual(validateDish({ ...dishToForm(s.menu.items['paneer-tikka']) }, s, 'paneer-tikka'), {})
  assert.ok(validateDish({ ...ok, price: '0' }, s).price)
  assert.ok(validateDish({ ...ok, category: NEW_CATEGORY, newCategory: ' ' }, s).category)
  const d = formToDish({ ...ok, category: NEW_CATEGORY, newCategory: 'South Indian', price: '₹1,250', allergens: ['dairy', 'bogus'] })
  assert.equal(d.category, 'South Indian')
  assert.equal(d.price, 1250)
  assert.deepEqual(d.allergens, ['dairy'])
  const id = addDish(d)
  assert.equal(getState().menu.items[id].category, 'South Indian')
  assert.equal(categoryCounts(getState())['South Indian'], 1)
})

test('analytics shaping', () => {
  const series = hourSeries({ 18: 100, 20: 300 }, 21)
  assert.deepEqual(series.map((b) => b.hour), [18, 19, 20, 21])
  assert.equal(series[1].value, 0)
  assert.equal(peakOf(series).hour, 20)
  assert.deepEqual(hourSeries({}, 20), [])
  const rows = methodRows({ upi: 300, card: 100, cash: 0, google: 0, bank: 0 })
  assert.equal(rows.find((r) => r.id === 'upi').pct, 75)
  assert.equal(rows.length, 5)
  const dist = ratingDistribution([{ stars: 5 }, { stars: 5 }, { stars: 3 }])
  assert.deepEqual(dist.map((d) => d.count), [2, 0, 1, 0, 0])
  const s = { games: { players: { a: { name: 'Neha' } } } }
  assert.equal(matchWinner({ winnerTeam: 'T8' }, s), 'Table 8')
  assert.equal(matchWinner({ winnerTeam: null, winners: ['a'] }, s), 'Neha')
  assert.equal(matchWinner({ winnerTeam: null, winners: [] }, s), 'Draw')
})
