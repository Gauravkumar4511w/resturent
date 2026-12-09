// Data + pattern maths for the table-QR demo (QrOrdering).
// The QR is decorative: three finder squares, timing rows and seeded
// random modules. It is not scannable, but each table gets its own
// stable pattern, so the "every table has its own code" idea is visible.

import { RESTAURANT } from '../../../data/menu.js'

/** Modules per side (QR "version 2" size). */
export const QR_N = 25

/** Table tents visitors can switch between. `seed` drives the pattern. */
export const QR_TABLES = [
  { id: 'T2', number: 2, label: 'Table 2', seed: 2702 },
  { id: 'T5', number: 5, label: 'Table 5', seed: 5705 },
  { id: 'T8', number: 8, label: 'Table 8', seed: 8708 },
]

export const qrTableById = Object.fromEntries(QR_TABLES.map((t) => [t.id, t]))

/** How long the camera "looks" before it finds the code. */
export const SCAN_MS = 1800

/** The three steps shown beside and under the demo. */
export const QR_STEPS = ['Point your camera', 'Tap the link', 'The menu opens']

/** Address the code points to, e.g. embertable.app/spice-route/menu?table=T5 */
export const menuHost = RESTAURANT.domain
export const menuPath = `/${RESTAURANT.slug}/menu?table=`
export const menuUrl = (tableId) => `${menuHost}${menuPath}${tableId}`

function mulberry32(seed) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function buildPath(seed) {
  const rand = mulberry32(seed)
  const dark = Array.from({ length: QR_N }, () => Array(QR_N).fill(false))
  const fixed = Array.from({ length: QR_N }, () => Array(QR_N).fill(false))
  const set = (x, y, on) => {
    if (x < 0 || y < 0 || x >= QR_N || y >= QR_N) return
    fixed[y][x] = true
    dark[y][x] = on
  }

  // Three finder squares, each with a light separator ring around it.
  for (const [ox, oy] of [
    [0, 0],
    [QR_N - 7, 0],
    [0, QR_N - 7],
  ]) {
    for (let y = -1; y <= 7; y++) {
      for (let x = -1; x <= 7; x++) {
        const inside = x >= 0 && x <= 6 && y >= 0 && y <= 6
        const ring = inside && (x === 0 || x === 6 || y === 0 || y === 6)
        const core = x >= 2 && x <= 4 && y >= 2 && y <= 4
        set(ox + x, oy + y, ring || core)
      }
    }
  }
  // Small alignment square near the bottom-right corner.
  for (let y = -2; y <= 2; y++) {
    for (let x = -2; x <= 2; x++) set(18 + x, 18 + y, Math.max(Math.abs(x), Math.abs(y)) !== 1)
  }
  // Timing rows between the finders.
  for (let i = 8; i < QR_N - 8; i++) {
    set(i, 6, i % 2 === 0)
    set(6, i, i % 2 === 0)
  }
  // Clear the centre for the table badge.
  for (let y = 9; y <= 15; y++) for (let x = 9; x <= 15; x++) set(x, y, false)

  // Merge horizontal runs so the path stays short.
  let d = ''
  for (let y = 0; y < QR_N; y++) {
    let run = 0
    for (let x = 0; x <= QR_N; x++) {
      const on = x < QR_N && (fixed[y][x] ? dark[y][x] : rand() < 0.5)
      if (on) {
        run++
      } else if (run) {
        d += `M${x - run} ${y}h${run}v1h-${run}z`
        run = 0
      }
    }
  }
  return d
}

const cache = new Map()

/** SVG path data for a table's pattern (25×25 units), memoised per seed. */
export function qrPath(seed) {
  if (!cache.has(seed)) cache.set(seed, buildPath(seed))
  return cache.get(seed)
}
