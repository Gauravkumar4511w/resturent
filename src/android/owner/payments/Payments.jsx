// Payments: confirm cash / bank transfers, today's totals by method and every payment today.
import { Screen, Card, Pill, SectionTitle, EmptyState, Tile } from '../../ui/kit.jsx'
import { navigate } from '../../ui/nav.js'
import { useNow } from '../../ui/hooks.js'
import { useStore } from '../../store/store.js'
import { pendingPayments, formatINR, ago, fmtTime, todayKpis } from '../../store/selectors.js'
import { OwnerBar, ListCard, ConfirmPayment } from '../ui.jsx'
import { useOwnerBy } from '../hooks.js'
import { methodLabel, plural, tableLabel, tableNo } from '../lib/owner.js'
import { methodRows, paymentsToday } from '../lib/analytics.js'

export default function Payments() {
  const s = useStore()
  const now = useNow(5000)
  const by = useOwnerBy()
  const pending = pendingPayments(s)
  const k = todayKpis(s, now)
  const rows = methodRows(k.byMethod)
  const max = Math.max(1, ...rows.map((r) => r.value))
  const list = paymentsToday(s, now).slice(0, 40)

  return (
    <>
      <OwnerBar title="Payments" back="/o/more" />
      <Screen>
        <SectionTitle className="mt-2" action={pending.length > 0 && <Pill tint="saffron">{pending.length}</Pill>}>
          To confirm
        </SectionTitle>
        <p className="sr-only" aria-live="polite">
          {plural(pending.length, 'payment')} waiting for you to confirm
        </p>
        {pending.length ? (
          <ListCard label="Cash and bank transfers to confirm">
            {pending.map((p) => (
              <li key={p.id} className="flex items-center gap-3 px-3 py-3">
                <Tile tint="saffron" emoji={p.method === 'bank' ? '🏦' : '💵'} size="sm" />
                <button type="button" onClick={() => navigate(`/o/tables/${p.table}`)} className="min-w-0 flex-1 cursor-pointer text-left">
                  <span className="block text-[15px] font-extrabold text-ink-900">
                    {formatINR(p.amount + p.tip)} <span className="text-[13px] font-semibold text-ink-500">· {methodLabel(p.method)}</span>
                  </span>
                  <span className="block truncate text-[12.5px] text-ink-500">
                    {tableLabel(p.table)} · {p.guestName}
                    {p.tip ? ` · incl. ${formatINR(p.tip)} tip` : ''} · {ago(p.at, now)}
                  </span>
                </button>
                <ConfirmPayment p={p} by={by} />
              </li>
            ))}
          </ListCard>
        ) : (
          <Card className="py-1">
            <EmptyState emoji="✅" title="Nothing to confirm" body="When a guest pays by cash or bank transfer, confirm it here once you have the money." className="py-5" />
          </Card>
        )}

        <SectionTitle>Today by method</SectionTitle>
        <Card className="p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-[13px] font-bold text-ink-500">Collected today</span>
            <span className="font-gmono text-[22px] font-bold text-ink-900">{formatINR(k.revenue)}</span>
          </div>
          <p className="text-[12.5px] text-ink-500">+ {formatINR(k.tips)} in tips</p>
          <ul className="mt-3 space-y-2.5" aria-label="Collected by payment method">
            {rows.map((r) => (
              <li key={r.id}>
                <div className="flex items-center justify-between text-[13.5px]">
                  <span className="font-semibold text-ink-800">{r.label}</span>
                  <span className="font-gmono font-bold text-ink-900">
                    {formatINR(r.value)} <span className="font-semibold text-ink-500">· {r.pct}%</span>
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-canvas-2" aria-hidden="true">
                  <div className="h-full rounded-full bg-ocean-500" style={{ width: `${(r.value / max) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <SectionTitle>All payments today</SectionTitle>
        {list.length ? (
          <ListCard label="Payments today, newest first">
            {list.map((p) => (
              <li key={p.id} className="flex items-center gap-3 px-4 py-2.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-canvas-2 font-gmono text-[14px] font-bold text-ink-800 ring-1 ring-line" aria-hidden="true">
                  {tableNo(p.table)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[14.5px] font-semibold text-ink-900">
                    {methodLabel(p.method)} · {tableLabel(p.table)}
                  </span>
                  <span className="block text-[12.5px] text-ink-500">
                    {fmtTime(p.at)}
                    {p.tip ? ` · tip ${formatINR(p.tip)}` : ' · no tip'}
                  </span>
                </span>
                <span className="text-right">
                  <span className="block font-gmono text-[14.5px] font-bold text-ink-900">{formatINR(p.amount)}</span>
                  {p.status === 'pending' ? <Pill tint="saffron">Pending</Pill> : <span className="text-[11.5px] font-bold text-basil-700">Paid</span>}
                </span>
              </li>
            ))}
          </ListCard>
        ) : (
          <p className="px-1 text-[14px] text-ink-500">No payments yet today.</p>
        )}
      </Screen>
    </>
  )
}
