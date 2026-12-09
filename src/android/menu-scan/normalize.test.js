// node --test src/android/menu-scan — AI menu scan normalisation (pure, no browser needed).
import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeItem, normalizeItems, mapCategory, parsePrice, titleCase, guessStation, guessEmoji, MAX_PRICE } from './normalize.js'
import { DEMO_PAGE, SAMPLE_MENU, sampleMenuItems } from './demoMenus.js'

test('maps printed headings onto the app categories', () => {
  assert.equal(mapCategory('Main Course'), 'Mains')
  assert.equal(mapCategory('MAINS'), 'Mains')
  assert.equal(mapCategory('Curries'), 'Mains')
  assert.equal(mapCategory('Appetisers'), 'Starters')
  assert.equal(mapCategory('starters'), 'Starters')
  assert.equal(mapCategory('Beverages'), 'Drinks')
  assert.equal(mapCategory('Drinks'), 'Drinks')
  assert.equal(mapCategory('Rotis'), 'Breads')
  assert.equal(mapCategory('Sweets'), 'Desserts')
  assert.equal(mapCategory('Main Course (Veg)'), 'Mains')
  assert.equal(mapCategory("CHEF'S SPECIALS"), "Chef's Specials")
  assert.equal(mapCategory('south indian'), 'South Indian')
  assert.equal(mapCategory(''), 'Mains')
  assert.equal(titleCase('rice and noodles'), 'Rice and Noodles')
})

test('parses and clamps prices', () => {
  assert.deepEqual(parsePrice(320), { price: 320, half: 0 })
  assert.deepEqual(parsePrice('₹ 320'), { price: 320, half: 0 })
  assert.deepEqual(parsePrice('Rs. 1,200/-'), { price: 1200, half: 0 })
  assert.deepEqual(parsePrice('180 / 320'), { price: 320, half: 180 })
  assert.deepEqual(parsePrice('₹349 (serves 2)'), { price: 349, half: 0 })
  assert.deepEqual(parsePrice('MRP'), { price: 0, half: 0 })
  assert.equal(parsePrice(-40).price, 0)
  assert.equal(parsePrice(99999999).price, MAX_PRICE)
  assert.equal(parsePrice(149.5).price, 150)
})

test('turns a provider item into an app dish draft', () => {
  const d = normalizeItem({ name: 'Hyderabadi Chicken Biryani', price: 420, category: 'Main Course', description: 'Dum-cooked basmati', veg: false, spicy: true, allergens: ['dairy', 'NUTS', 'peanut', 'msg'], half_price: 260, confidence: 'high' })
  assert.deepEqual(d, {
    name: 'Hyderabadi Chicken Biryani',
    price: 420,
    category: 'Mains',
    desc: 'Dum-cooked basmati',
    veg: false,
    spicy: true,
    allergens: ['dairy', 'nuts'],
    halfOk: true,
    station: 'Curry',
    minutes: 18,
    emoji: '🍚',
    confidence: 'high',
  })
})

test('guesses station, emoji, veg and casing', () => {
  assert.equal(guessStation('Paneer Tikka', 'Starters'), 'Tandoor')
  assert.equal(guessStation('Butter Naan', 'Breads'), 'Tandoor')
  assert.equal(guessStation('Tandoori Chai', 'Drinks'), 'Drinks')
  assert.equal(guessStation('Rasmalai', 'Desserts'), 'Drinks')
  assert.equal(guessStation('Dal Tadka', 'Mains'), 'Curry')
  assert.equal(guessEmoji('Masala Dosa'), '🥞')
  assert.equal(guessEmoji('Filter Coffee'), '☕')
  assert.equal(guessEmoji('Something Unusual'), '🍽️')
  const d = normalizeItem({ name: 'MUTTON SEEKH KEBAB', price: '₹ 450' })
  assert.equal(d.name, 'Mutton Seekh Kebab')
  assert.equal(d.veg, false, 'meat words mark a dish non-veg when the provider sent no veg flag')
  assert.equal(d.station, 'Tandoor')
  assert.equal(d.confidence, 'medium')
  assert.equal(normalizeItem({ name: 'Aloo Gobi' }).veg, true)
})

test('drops empty names, dedupes within a scan and is idempotent', () => {
  const items = normalizeItems([
    { name: '  ', price: 100 },
    null,
    { name: 'Masala Dosa', price: 0, category: 'South Indian' },
    { name: 'masala  dosa!', price: 160, description: 'Crisp crêpe' },
    { name: 'पनीर टिक्का', price: 300 },
    { name: 'छोले भटूरे', price: 200 },
  ])
  assert.equal(items.length, 3, 'non-Latin names are kept and not merged with each other')
  assert.equal(items[0].price, 160, 'a repeat fills in the missing price')
  assert.equal(items[0].desc, 'Crisp crêpe')
  assert.deepEqual(normalizeItems(items), items)
  assert.deepEqual(normalizeItems('nope'), [])
})

test('demo data normalises cleanly', () => {
  const sample = normalizeItems(sampleMenuItems())
  assert.equal(sample.length, SAMPLE_MENU.sections.reduce((n, s) => n + s.items.length, 0))
  assert.ok(sample.every((d) => d.price > 0))
  assert.equal(sample.filter((d) => d.confidence === 'low').length, 1)
  assert.ok(!('stain' in sampleMenuItems()[1]))
  const demo = normalizeItems(DEMO_PAGE.items)
  assert.equal(demo.length, DEMO_PAGE.items.length)
  assert.ok(demo.some((d) => d.name === 'Paneer Tikka' && d.category === 'Starters'))
  assert.ok(demo.some((d) => d.price === 0), 'one dish has no readable price')
  assert.deepEqual([...new Set(demo.map((d) => d.category))], ['Mains', 'South Indian', 'Starters', 'Drinks', 'Desserts'])
})
