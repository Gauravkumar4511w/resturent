// node --test src/android/menu-scan — review rows → publish, against the real store.
import test from 'node:test'
import assert from 'node:assert/strict'
import { getState, resetState } from '../store/store.js'
import { createScan, finishScan, publishScan } from '../store/actions.js'
import { buildRows, summarize, summaryText, toPublish, groupRows, duplicateOf } from './review.js'
import { normalizeItems } from './normalize.js'
import { DEMO_PAGE } from './demoMenus.js'

test('duplicates default to update; summary and publish agree', () => {
  resetState()
  const s = getState()
  const items = normalizeItems(DEMO_PAGE.items)
  const rows = buildRows(items, s)
  const tikka = rows.find((r) => r.name === 'Paneer Tikka')
  assert.equal(tikka.action, 'update')
  assert.ok(duplicateOf(s, 'paneer tikka'))
  assert.equal(duplicateOf(s, ''), null)

  let sum = summarize(rows, s)
  assert.deepEqual([sum.add, sum.update, sum.skip, sum.fix], [8, 1, 0, 1])
  assert.equal(summaryText(sum), '8 new · 1 update')

  // Untick the dish with no price, add Paneer Tikka as a second dish instead of updating.
  const edited = rows.map((r) => (r.price ? (r.name === 'Paneer Tikka' ? { ...r, action: 'add' } : r) : { ...r, include: false }))
  sum = summarize(edited, s)
  assert.deepEqual([sum.add, sum.update, sum.skip, sum.fix], [8, 0, 1, 0])
  assert.equal(summaryText(sum), '8 new · 1 skipped')

  const out = toPublish(edited, s)
  assert.ok(out.every((it) => !('rowId' in it) && !('include' in it)))
  assert.equal(out.find((it) => it.price === 0).action, 'skip')

  const id = createScan({ pages: 1, thumb: null })
  finishScan(id, { items, provider: 'demo', model: 'sample-data' })
  const before = Object.keys(getState().menu.items).length
  const res = publishScan(id, toPublish(rows.map((r) => (r.price ? r : { ...r, include: false })), getState()))
  assert.deepEqual(res, { added: 7, updated: 1 })
  const after = getState()
  assert.equal(Object.keys(after.menu.items).length, before + 7)
  assert.equal(after.menu.items['paneer-tikka'].price, 360)
  assert.ok(after.menu.categories.includes('South Indian'))
  assert.equal(after.menuScans[0].status, 'published')
})

test('groups rows by category in first-seen order', () => {
  const g = groupRows([{ category: 'Mains', name: 'a' }, { category: 'Drinks', name: 'b' }, { category: 'Mains', name: 'c' }])
  assert.deepEqual(g.map((x) => [x.category, x.rows.length]), [['Mains', 2], ['Drinks', 1]])
})
