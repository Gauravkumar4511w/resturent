// Autopilot (demo): plays the staff and kitchen when nobody is driving the owner app, keeps the
// rest of the room alive (other tables earn game points and send challenges) and runs the game
// "server" (timers + bot moves). Runs in every open phone; `lastTickAt` makes sure only one
// phone applies each tick.

import { useEffect } from 'react'
import { update } from './store.js'
import { STAFF } from './seed.js'
import { menuMinuteMs, REQUEST_TYPES, METHOD_LABEL } from './selectors.js'
import { earn, logEvent, settleCheck } from './actions.js'
import { tickGames, _botChallenge } from './games.js'
import { GAMES } from '../games/registry.js'

export function tick(now = Date.now()) {
  return update((s) => {
    if (now - (s.lastTickAt || 0) < 900) return false
    let changed = false
    const rnd = Math.random
    const openSessions = Object.values(s.sessions).filter((x) => x.status === 'open')
    const hasReal = (sess) => sess.guests.some((g) => !g.bot)
    const playable = GAMES.filter((g) => !g.stub && s.settings.games.enabled[g.id]).map((g) => g.id)

    // ---- The room: demo tables slowly earn game points; real tables get challenged now and then
    for (const sess of openSessions) {
      if (!hasReal(sess) && rnd() < 0.05) {
        const pts = 5 + Math.floor(rnd() * 3) * 5
        s.games.tables[sess.table] = (s.games.tables[sess.table] ?? 0) + pts
        const bot = sess.guests[Math.floor(rnd() * sess.guests.length)]
        if (s.games.players[bot.id]) s.games.players[bot.id].points += pts
        changed = true
      }
      if (hasReal(sess) && playable.length) {
        const mine = s.games.challenges.filter((c) => c.to === sess.table || c.from === sess.table)
        const last = mine.reduce((m, c) => Math.max(m, c.at), 0)
        const busy = mine.some((c) => c.status === 'open' || c.status === 'accepted')
        const playing = Object.values(s.games.rooms).some((r) => (r.status === 'playing' || r.status === 'lobby') && r.teams.includes(sess.table))
        if (!busy && !playing && now - last > 100_000 && now - sess.openedAt > 25_000) {
          const rivals = openSessions.filter((x) => x.table !== sess.table && !hasReal(x))
          if (rivals.length) {
            const from = rivals[Math.floor(rnd() * rivals.length)].table
            _botChallenge(s, from, sess.table, playable[Math.floor(rnd() * playable.length)], now)
            changed = true
          }
        }
      }
    }

    if (s.settings.autopilot) {
      const mm = menuMinuteMs(s.settings)
      const staff = () => STAFF[Math.floor(rnd() * STAFF.length)]

      // ---- Staff dispatch, kitchen cooks, staff serve
      for (const o of Object.values(s.orders)) {
        if (o.servedAt || s.sessions[o.sessionId]?.status === 'closed') continue
        if (!o.dispatchedAt && now - o.placedAt > Math.min(20_000, 2 * mm)) {
          o.dispatchedAt = now
          logEvent(s, 'order:dispatched', o.table, `${staff()} sent ${o.id} to the kitchen (autopilot)`)
          changed = true
        }
        if (!o.dispatchedAt) continue
        for (const it of o.items) {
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
            logEvent(s, 'order:served', o.table, `${staff()} served ${o.id} at ${o.table} (autopilot)`)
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
          logEvent(s, 'help:ack', q.table, `${q.ackBy} is on the way to ${q.table} (autopilot)`)
          changed = true
        } else if (q.status === 'ack' && now - q.ackAt > 25_000) {
          q.status = 'done'
          q.doneAt = now
          logEvent(s, 'help:resolved', q.table, `${REQUEST_TYPES[q.type]?.label ?? q.type} done at ${q.table} (autopilot)`)
          changed = true
        }
      }

      // ---- Cash / bank transfers confirmed after ~25 s
      for (const p of Object.values(s.payments)) {
        if (p.status === 'pending' && now - p.at > 25_000) {
          p.status = 'paid'
          p.confirmedAt = now
          earn(s, p.memberId, p.amount, p.id)
          logEvent(s, 'payment:done', p.table, `${staff()} confirmed ${METHOD_LABEL[p.method] ?? p.method} from ${p.table} (autopilot)`)
          settleCheck(s, p.sessionId)
          changed = true
        }
      }

      // ---- Paid tables with no real guest left are cleared after a minute
      for (const sess of Object.values(s.sessions)) {
        if (sess.status === 'paid' && !hasReal(sess) && now - sess.paidAt > 60_000) {
          sess.status = 'closed'
          sess.closedAt = now
          if (s.tables[sess.table]?.sessionId === sess.id) s.tables[sess.table].sessionId = null
          logEvent(s, 'table:closed', sess.table, `${sess.table} cleared (autopilot)`)
          changed = true
        }
      }
    }

    if (!changed) return false
    s.lastTickAt = now
  })
}

/** Mount once per app root: restaurant tick every second, game tick 4× a second. */
export function useSimulator() {
  useEffect(() => {
    const a = setInterval(() => tick(), 1000)
    const b = setInterval(() => tickGames(), 250)
    return () => {
      clearInterval(a)
      clearInterval(b)
    }
  }, [])
}
