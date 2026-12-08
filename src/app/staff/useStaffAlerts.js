import { useEffect, useRef } from 'react'
import { formatINR } from '../../data/menu.js'
import { itemCount } from '../store/selectors.js'
import { toast } from '../ui/toast.js'
import { payLabel, requestPhrase, tableName } from './staffData.js'

const KEYS = ['orders', 'requests', 'ready', 'payments', 'paid']

function current(board) {
  return {
    orders: board.newOrders,
    requests: board.requests.filter((q) => q.status === 'open'),
    ready: board.ready,
    payments: board.payments,
    paid: board.paidTables.map((t) => ({ id: t.session.id, at: t.session.paidAt, table: t.id })),
  }
}

// id + time, so ids reused after a demo reset still count as new.
const keyOf = (x) => `${x.id}@${x.placedAt ?? x.at}`

const tablesOf = (list) => [...new Set(list.map((x) => x.table))].join(', ')

/**
 * Announces things that newly need staff attention — one toast per change
 * (never per clock tick). The Toaster is an aria-live="polite" region, so each
 * toast is also read out by screen readers. Nothing is announced for what was
 * already on screen when the console opened. Also keeps the tab title counting
 * what needs action.
 */
export function useStaffAlerts(board) {
  const seen = useRef(null)

  useEffect(() => {
    const cur = current(board)
    if (!seen.current) {
      seen.current = Object.fromEntries(KEYS.map((k) => [k, new Set(cur[k].map(keyOf))]))
      return
    }
    const fresh = {}
    for (const k of KEYS) {
      fresh[k] = cur[k].filter((x) => !seen.current[k].has(keyOf(x)))
      fresh[k].forEach((x) => seen.current[k].add(keyOf(x)))
    }

    if (fresh.orders.length === 1) {
      const o = fresh.orders[0]
      const n = itemCount(o.items)
      toast(`New order ${o.id} from ${tableName(o.table)} · ${n} ${n === 1 ? 'item' : 'items'}`, { ms: 5000 })
    } else if (fresh.orders.length > 1) {
      toast(`${fresh.orders.length} new orders: ${tablesOf(fresh.orders)}`, { ms: 5000 })
    }

    if (fresh.requests.length === 1) {
      const q = fresh.requests[0]
      toast(`Help: ${tableName(q.table)} ${requestPhrase(q.type)}`, { tone: 'warning', ms: 5000 })
    } else if (fresh.requests.length > 1) {
      toast(`${fresh.requests.length} new guest requests: ${tablesOf(fresh.requests)}`, { tone: 'warning', ms: 5000 })
    }

    if (fresh.ready.length === 1) {
      const o = fresh.ready[0]
      toast(`Food ready to serve: ${o.id} for ${tableName(o.table)}`, { tone: 'success', ms: 4000 })
    } else if (fresh.ready.length > 1) {
      toast(`${fresh.ready.length} orders ready to serve: ${tablesOf(fresh.ready)}`, { tone: 'success', ms: 4000 })
    }

    if (fresh.payments.length === 1) {
      const p = fresh.payments[0]
      toast(`${tableName(p.table)} is paying by ${payLabel(p.method).toLowerCase()} · ${formatINR(p.amount + p.tip)} to confirm`, { ms: 5000 })
    } else if (fresh.payments.length > 1) {
      toast(`${fresh.payments.length} payments to confirm: ${tablesOf(fresh.payments)}`, { ms: 5000 })
    }

    if (fresh.paid.length) {
      const one = fresh.paid.length === 1
      toast(`${one ? tableName(fresh.paid[0].table) : `Tables ${tablesOf(fresh.paid)}`} paid in full. Clear ${one ? 'it' : 'them'} when the guests leave.`, { tone: 'success', ms: 4000 })
    }
  }, [board])

  const { orders, unseen, ready, payTables } = board.counts
  const todo = orders + unseen + ready + payTables
  useEffect(() => {
    const before = document.title
    document.title = `${todo ? `(${todo}) ` : ''}Staff console · EmberTable`
    return () => {
      document.title = before
    }
  }, [todo])
}
