// Analytics shaping: hourly revenue buckets, payment-method rows, rating distribution and
// match winners. Pure — covered by owner/owner.test.js.

import { PAYMENT_METHODS, startOfDay, tableLabel } from '../../store/selectors.js'
import { hourLabel, hourShort } from './owner.js'

/**
 * Continuous hourly series from the first hour with revenue to the current hour.
 * byHour: { 18: 4200, 19: 9100 } → [{ hour, label, short, value }]
 */
export function hourSeries(byHour, nowHour) {
  const hours = Object.keys(byHour).map(Number)
  if (!hours.length) return []
  const from = Math.min(...hours)
  const to = Math.max(nowHour, ...hours)
  const out = []
  for (let h = from; h <= to; h++) out.push({ hour: h, label: hourLabel(h), short: hourShort(h), value: byHour[h] ?? 0 })
  return out
}

/** The bucket with the most revenue (null when empty). */
export const peakOf = (series) => series.reduce((best, b) => (!best || b.value > best.value ? b : best), null)

/** Payment totals per method with share of the day: [{ id, label, value, pct }] (all methods). */
export function methodRows(byMethod) {
  const total = Object.values(byMethod).reduce((a, b) => a + b, 0)
  return PAYMENT_METHODS.map((m) => ({ id: m.id, label: m.label, value: byMethod[m.id] ?? 0, pct: total ? Math.round(((byMethod[m.id] ?? 0) / total) * 100) : 0 }))
}

/** Count of ratings per star value, 5 down to 1. */
export function ratingDistribution(ratings) {
  return [5, 4, 3, 2, 1].map((stars) => ({ stars, count: ratings.filter((r) => Math.round(r.stars) === stars).length }))
}

/** Today's ratings. */
export const ratingsToday = (s, now) => s.ratings.filter((r) => r.at >= startOfDay(now))

/** Today's payments (paid and pending), newest first. */
export const paymentsToday = (s, now) =>
  Object.values(s.payments)
    .filter((p) => p.at >= startOfDay(now))
    .sort((a, b) => b.at - a.at)

/** Who won a finished match, in words. */
export function matchWinner(h, s) {
  if (h.winnerTeam) return tableLabel(h.winnerTeam)
  const names = (h.winners ?? []).map((id) => s.games.players[id]?.name).filter(Boolean)
  if (names.length) return names.join(' & ')
  return 'Draw'
}
