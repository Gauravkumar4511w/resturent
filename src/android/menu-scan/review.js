// AI menu scan — pure helpers for the review step (no React; tested in review.test.js).
//
// A review row is a dish draft plus UI state: { rowId, include, action, ...draft }.
// `action` only matters for duplicates of a live dish: 'update' (new price/description on the
// existing dish) | 'add' (keep both) | 'skip'. Unticked rows publish as 'skip'.

import { dishKey, findDishByName } from '../store/selectors.js'

const DRAFT_FIELDS = ['name', 'price', 'category', 'desc', 'veg', 'spicy', 'allergens', 'halfOk', 'station', 'minutes', 'emoji', 'confidence']

/** The live (non-archived) dish this name would overwrite, if any. */
export function duplicateOf(s, name) {
  return dishKey(name) ? findDishByName(s, name) : null
}

/** Scan drafts → review rows. Duplicates default to "Update price". */
export function buildRows(items, s) {
  return (items ?? []).map((it, i) => ({
    ...it,
    rowId: `r${i}`,
    include: it.action !== 'skip',
    action: duplicateOf(s, it.name) ? (it.action === 'add' || it.action === 'skip' ? it.action : 'update') : 'add',
  }))
}

export const needsPrice = (row) => !(Number(row.price) > 0)
export const isIncluded = (row) => row.include && row.action !== 'skip'

/** Counts for the summary line and the publish button. */
export function summarize(rows, s) {
  const out = { add: 0, update: 0, skip: 0, fix: 0, low: 0, total: rows.length }
  for (const r of rows) {
    if (!isIncluded(r)) {
      out.skip++
      continue
    }
    if (duplicateOf(s, r.name) && r.action === 'update') out.update++
    else out.add++
    if (needsPrice(r)) out.fix++
    if (r.confidence === 'low') out.low++
  }
  return out
}

/** "9 new · 1 update · 1 skipped" */
export function summaryText({ add, update, skip }) {
  const parts = [`${add} new`]
  if (update) parts.push(`${update} update${update === 1 ? '' : 's'}`)
  if (skip) parts.push(`${skip} skipped`)
  return parts.join(' · ')
}

/** Rows → the items publishScan expects (draft fields + action). */
export function toPublish(rows, s) {
  return rows.map((r) => {
    const item = Object.fromEntries(DRAFT_FIELDS.map((k) => [k, r[k]]))
    item.action = !isIncluded(r) ? 'skip' : duplicateOf(s, r.name) ? r.action : 'add'
    return item
  })
}

/** Rows grouped by category, in the order categories first appear. */
export function groupRows(rows) {
  const groups = new Map()
  for (const r of rows) {
    if (!groups.has(r.category)) groups.set(r.category, [])
    groups.get(r.category).push(r)
  }
  return [...groups].map(([category, list]) => ({ category, rows: list }))
}
