import { ArrowRight, Hourglass, Wallet } from 'lucide-react'
import { formatINR } from '../../data/menu.js'
import { METHOD_LABEL, mmss } from '../store/selectors.js'
import { Card, TableChip } from './Bits.jsx'
import { METHOD_ICON } from './ui.js'

/** M3 — how guests paid today (₹ and share per method) and money not yet in the till. */
export default function PaymentsCard({ mix, money, now }) {
  return (
    <Card id="payments" title="Payment methods" subtitle={`Share of today's ${formatINR(mix.total)} by how guests paid`} icon={Wallet} tint="bg-plum-100 text-plum-700">
      <ul className="space-y-3" aria-label="Revenue by payment method">
        {mix.rows.map((r) => {
          const Icon = METHOD_ICON[r.id]
          return (
            <li key={r.id} className="grid grid-cols-[minmax(0,8.5rem)_minmax(0,1fr)] items-center gap-x-3 gap-y-1 @sm:grid-cols-[8.5rem_minmax(0,1fr)_auto]">
              <span className="inline-flex min-w-0 items-center gap-2 text-sm font-bold text-ink-900">
                <Icon className="size-4 shrink-0 text-ink-500" aria-hidden="true" />
                <span className="truncate">{r.label}</span>
              </span>
              <span className="order-last col-span-2 h-2 overflow-hidden rounded-full bg-ocean-100 @sm:order-none @sm:col-span-1" aria-hidden="true">
                <span className="block h-full rounded-full bg-ocean-500 transition-[width] duration-500" style={{ width: `${r.share}%` }} />
              </span>
              <span className="justify-self-end text-right font-mono text-sm whitespace-nowrap text-ink-900 tabular-nums">
                {formatINR(r.amount)}
                <span className="ml-2 inline-block w-9 text-ink-500">{r.share}%</span>
                <span className="sr-only">
                  {' '}
                  from {r.count} {r.count === 1 ? 'payment' : 'payments'}
                </span>
              </span>
            </li>
          )
        })}
      </ul>

      <div className="mt-5 rounded-2xl bg-saffron-50 p-3.5 ring-1 ring-saffron-200">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-ink-900">
            <Hourglass className="size-4 text-saffron-700" aria-hidden="true" />
            Waiting for staff to confirm
          </h3>
          <p className="font-mono text-lg font-semibold text-ink-900">{formatINR(money.pendingTotal)}</p>
        </div>
        {money.pending.length === 0 ? (
          <p className="mt-1 text-xs text-ink-700">Nothing pending. Cash and bank transfers wait here until staff confirm they have the money.</p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {money.pending.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-700">
                <TableChip id={p.table} />
                <span className="font-semibold text-ink-900">{METHOD_LABEL[p.method] ?? p.method}</span>
                <span>from {p.guestName}</span>
                <span className="ml-auto font-mono text-ink-900">
                  {formatINR(p.amount)}
                  {p.tip > 0 && <span className="text-ink-500"> + {formatINR(p.tip)} tip</span>}
                </span>
                <span className="w-12 text-right font-mono text-ink-500">
                  <span className="sr-only">waiting </span>
                  {mmss(now - p.at)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-700">
        <p>
          Still unpaid at open tables:{' '}
          <span className="font-mono font-bold text-ink-900">{formatINR(money.owedTotal)}</span>
          {money.owingTables > 0 && ` across ${money.owingTables} ${money.owingTables === 1 ? 'table' : 'tables'}`}
        </p>
        <a href="/app/staff" className="inline-flex items-center gap-1 font-bold text-tomato-700 hover:text-tomato-800">
          Staff console <ArrowRight className="size-3.5" aria-hidden="true" />
        </a>
      </div>
    </Card>
  )
}
