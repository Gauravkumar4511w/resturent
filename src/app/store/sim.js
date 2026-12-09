// Autopilot: plays the staff and kitchen when nobody is driving those screens,
// and keeps the rest of the room alive (other tables playing games, challenges).
// Runs in every open tab, but `lastTickAt` in the shared state makes sure only
// one tab applies each tick.

import { useEffect } from 'react'
import { update } from './store.js'
import { STAFF } from './seed.js'
import { menuMinuteMs, REQUEST_TYPES } from './selectors.js'
import { _earn, _logEvent, _METHOD_WORD, _settleCheck } from './actions.js'

const GAME_LABELS = { trivia: 'Spice Trivia', memory: 'Memory Match', roti: 'Roti Flip' }

export function tick(now = Date.now()) {
  update((s) => {
    if (now - (s.lastTickAt || 0) < 900) return false
    let changed = false
    const rnd = Math.random

    // ---- The room: other tables and table companions keep playing
    const openSessions = Object.values(s.sessions).filter((x) => x.status === 'open')
    const hasReal = (sess) => sess.guests.some((g) => !g.bot)
    for (const sess of openSessions) {
      if (!hasReal(sess) && rnd() < 0.06) {
        const pts = 5 + Math.floor(rnd() * 3) * 5
        s.games.tables[sess.table] = (s.games.tables[sess.table] ?? 0) + pts
        const bot = sess.guests[Math.floor(rnd() * sess.guests.length)]
        if (s.games.players[bot.id]) s.games.players[bot.id].points += pts
        changed = true
      }
      if (hasReal(sess)) {
        for (const g of sess.guests.filter((x) => x.bot)) {
          if (rnd() < 0.035) {
            const p = s.games.players[g.id]
            if (!p) continue
            const pts = rnd() < 0.5 ? 5 : 10
            p.points += pts
            p.lastGame = ['trivia', 'memory', 'roti'][Math.floor(rnd() * 3)]
            p.at = now
            s.games.tables[sess.table] = (s.games.tables[sess.table] ?? 0) + pts
            changed = true
          }
        }
        // A challenge from another table every so often
        const mine = s.games.challenges.filter((c) => c.to === sess.table)
        const last = mine.reduce((m, c) => Math.max(m, c.at), 0)
        // No new challenge while one is waiting for an answer or still being played.
        if (!mine.some((c) => c.status === 'open' || c.status === 'accepted') && now - last > 75_000 && now - sess.openedAt > 20_000) {
          const rivals = openSessions.filter((x) => x.table !== sess.table)
          if (rivals.length) {
            const from = rivals[Math.floor(rnd() * rivals.length)].table
            const game = 'trivia'
            s.seq.challenge = (s.seq.challenge ?? 0) + 1
            s.games.challenges.push({ id: `C${s.seq.challenge}-${sess.table}`, from, to: sess.table, game, gameLabel: GAME_LABELS[game], status: 'open', at: now })
            _logEvent(s, 'game:challenge', sess.table, `${from} challenged ${sess.table} to ${GAME_LABELS[game]}`)
            changed = true
          }
        }
      }
    }
    for (const c of s.games.challenges) {
      // Unanswered challenges lapse after 3 min; abandoned rounds after 8.
      if ((c.status === 'open' && now - c.at > 3 * 60_000) || (c.status === 'accepted' && now - c.at > 8 * 60_000)) {
        c.status = 'expired'
        changed = true
      }
    }

    if (s.settings.autopilot) {
      const mm = menuMinuteMs(s.settings)
      const staff = () => STAFF[Math.floor(rnd() * STAFF.length)]

      // ---- Staff dispatch, kitchen cooks, staff serve
      for (const o of Object.values(s.orders)) {
        if (o.servedAt || s.sessions[o.sessionId]?.status === 'closed') continue
        // Staff take ~2 restaurant minutes to send it (never more than 20 s real time),
        // the kitchen ~1 minute to start; the order's etaMin includes a 3-minute buffer. The guest's
        // countdown starts at dispatch (selectors.orderEtaAt), so the buffer is now just slack.
        if (!o.dispatchedAt && now - o.placedAt > Math.min(20_000, 2 * mm)) {
          o.dispatchedAt = now
          _logEvent(s, 'order:dispatched', o.table, `${staff()} sent ${o.id} to the kitchen (autopilot)`)
          changed = true
        }
        if (!o.dispatchedAt) continue
        for (const it of o.items) {
          // Cooks start as soon as the ticket lands and finish a little inside the quoted time.
          if (it.status === 'queued') {
            it.status = 'cooking'
            it.startedAt = now
            changed = true
          } else if (it.status === 'cooking' && now - it.startedAt > it.minutes * mm * 0.85) {
            it.status = 'ready'
            it.readyAt = now
            changed = true
          }
        }
        if (o.items.every((i) => i.status === 'ready')) {
          const lastReady = Math.max(...o.items.map((i) => i.readyAt || now))
          if (now - lastReady > 25_000) {
            o.servedAt = now
            _logEvent(s, 'order:served', o.table, `${staff()} served ${o.id} at ${o.table} (autopilot)`)
            changed = true
          }
        }
      }

      // ---- Requests: seen after ~15 s, handled after ~25 s more
      for (const q of Object.values(s.requests)) {
        if (q.status === 'open' && now - q.at > 15_000) {
          q.status = 'ack'
          q.ackAt = now
          q.ackBy = staff()
          _logEvent(s, 'help:ack', q.table, `${q.ackBy} is on the way to ${q.table} (autopilot)`)
          changed = true
        } else if (q.status === 'ack' && now - q.ackAt > 25_000) {
          q.status = 'done'
          q.doneAt = now
          _logEvent(s, 'help:resolved', q.table, `${REQUEST_TYPES[q.type]?.label ?? q.type} done at ${q.table} (autopilot)`)
          changed = true
        }
      }

      // ---- Cash / bank transfers confirmed after ~25 s
      for (const p of Object.values(s.payments)) {
        if (p.status === 'pending' && now - p.at > 25_000) {
          p.status = 'paid'
          p.confirmedAt = now
          _earn(s, p.memberId, p.amount, p.id)
          _logEvent(s, 'payment:done', p.table, `${staff()} confirmed ${_METHOD_WORD[p.method]} from ${p.table} (autopilot)`)
          _settleCheck(s, p.sessionId)
          changed = true
        }
      }

      // ---- Paid tables with no real guest left are cleared after a minute
      for (const sess of openSessions.concat(Object.values(s.sessions).filter((x) => x.status === 'paid'))) {
        if (sess.status === 'paid' && !hasReal(sess) && now - sess.paidAt > 60_000) {
          sess.status = 'closed'
          sess.closedAt = now
          if (s.tables[sess.table].sessionId === sess.id) s.tables[sess.table].sessionId = null
          _logEvent(s, 'table:closed', sess.table, `${sess.table} cleared (autopilot)`)
          changed = true
        }
      }
    }

    if (!changed) return false
    s.lastTickAt = now
  })
}

/** Mount once per app root: ticks the simulator every second. */
export function useSimulator() {
  useEffect(() => {
    const t = setInterval(() => tick(), 1000)
    return () => clearInterval(t)
  }, [])
}
