// One table: guests, requests, orders with stages, the bill, payments, actions and its QR code.
import { useState } from 'react'
import { Send, HandPlatter, Sparkles, Printer } from 'lucide-react'
import { Screen, Card, Pill, SectionTitle, EmptyState, Avatar, Button, Dialog, Stepper, Tile } from '../../ui/kit.jsx'
import { navigate } from '../../ui/nav.js'
import { useNow } from '../../ui/hooks.js'
import { toast } from '../../ui/toast.js'
import { tintFor } from '../../ui/tints.js'
import { useStore } from '../../store/store.js'
import { dispatchOrder, serveOrder, closeTable, setTableSeats } from '../../store/actions.js'
import { tableView, TABLE_STATUS, orderStage, formatINR, ago, fmtTime } from '../../store/selectors.js'
import { OwnerBar, ListCard, OrderLines, RequestAction, ConfirmPayment, TableQr, BillRow, CardHead, Act } from '../ui.jsx'
import { useOwnerBy } from '../hooks.js'
import { STAGE, methodLabel, plural, requestMeta, tableLabel } from '../lib/owner.js'

export default function TableDetail({ id }) {
  const s = useStore()
  const now = useNow(5000)
  const by = useOwnerBy()
  const [confirm, setConfirm] = useState(false)
  const tid = String(id).toUpperCase()

  if (!s.tables[tid])
    return (
      <>
        <OwnerBar title="Table not found" back="/o/tables" />
        <Screen>
          <EmptyState emoji="🪑" title="No such table" body="It may have been removed in Settings." action={<Button onClick={() => navigate('/o/tables', { replace: true })}>See all tables</Button>} />
        </Screen>
      </>
    )

  const t = tableView(s, tid)
  const st = TABLE_STATUS[t.status] ?? TABLE_STATUS.free
  const bill = t.bill
  const fresh = t.orders.filter((o) => orderStage(o) === 'ordered' && !o.dispatchedAt)
  const ready = t.orders.filter((o) => orderStage(o) === 'ready')

  const doClose = () => {
    closeTable(tid, by)
    setConfirm(false)
    toast(`${tableLabel(tid)} is cleared and free again`, { tone: 'success' })
  }

  return (
    <>
      <OwnerBar title={tableLabel(tid)} back="/o/tables" />
      <Screen>
        <Card tint={st.tint} className="p-4">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <Pill tint={st.tint} dot>
                {st.label}
              </Pill>
              <p className="mt-2 text-[13px] text-ink-700">{t.session ? `Opened ${ago(t.session.openedAt, now)} · ${plural(t.session.guests.length, 'guest')} of ${t.seats} seats` : `Free · ${t.seats} seats · waiting for guests to scan`}</p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-bold tracking-[0.08em] text-ink-500 uppercase">Seats</p>
              <Stepper size="sm" value={t.seats} min={1} max={20} label={`Seats at ${tableLabel(tid)}`} onChange={(n) => setTableSeats(tid, n)} />
            </div>
          </div>
        </Card>

        {t.session && (
          <>
            {(fresh.length > 0 || ready.length > 0) && (
              <div className="mt-3 flex flex-wrap gap-2">
                {fresh.length > 0 && (
                  <Act
                    icon={Send}
                    onClick={() => {
                      fresh.forEach((o) => dispatchOrder(o.id, by))
                      toast(`${plural(fresh.length, 'order')} sent to the kitchen`, { tone: 'success' })
                    }}
                  >
                    Send all new ({fresh.length})
                  </Act>
                )}
                {ready.length > 0 && (
                  <Act
                    variant="ink"
                    icon={HandPlatter}
                    onClick={() => {
                      ready.forEach((o) => serveOrder(o.id, by))
                      toast(`${plural(ready.length, 'order')} served`, { tone: 'success' })
                    }}
                  >
                    Serve ready ({ready.length})
                  </Act>
                )}
              </div>
            )}

            <SectionTitle>Guests</SectionTitle>
            <ListCard label="Guests at this table">
              {t.session.guests.map((g) => (
                <li key={g.id} className="flex items-center gap-3 px-4 py-2.5">
                  <Avatar name={g.name} tint={tintFor(g.id)} size="sm" bot={g.bot} />
                  <span className="min-w-0 flex-1 truncate text-[14.5px] font-semibold text-ink-900">{g.name}</span>
                  <Pill tint={g.bot ? 'neutral' : 'ocean'}>{g.bot ? 'Demo guest' : 'On their phone'}</Pill>
                </li>
              ))}
              {!t.session.guests.length && <li className="px-4 py-3 text-[14px] text-ink-500">Everyone has left the table.</li>}
            </ListCard>

            {t.help.length > 0 && (
              <>
                <SectionTitle>Requests</SectionTitle>
                <ListCard label="Open requests at this table">
                  {t.help.map((q) => (
                    <li key={q.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5">
                      <Tile tint={q.status === 'open' ? 'tomato' : 'saffron'} emoji={requestMeta(q.type).emoji} size="sm" />
                      <span className="min-w-0 flex-1 basis-32">
                        <span className="block text-[14.5px] font-bold text-ink-900">{requestMeta(q.type).label}</span>
                        <span className="block text-[12.5px] text-ink-500">
                          {q.guestName} · {ago(q.at, now)} · {q.status === 'open' ? 'Waiting' : `Seen by ${q.ackBy}`}
                        </span>
                      </span>
                      <div className="ml-auto">
                        <RequestAction q={q} by={by} />
                      </div>
                    </li>
                  ))}
                </ListCard>
              </>
            )}

            <SectionTitle>Orders</SectionTitle>
            {t.orders.length ? (
              <div className="space-y-2.5">
                {t.orders.map((o) => {
                  const stage = orderStage(o)
                  return (
                    <Card key={o.id} className="p-4">
                      <CardHead title={`${o.id} · ${o.guestName}`} sub={`Placed ${fmtTime(o.placedAt)} · ${formatINR(o.subtotal)}`} right={<Pill tint={STAGE[stage].tint} dot>{STAGE[stage].label}</Pill>} />
                      <OrderLines items={o.items} showStatus={stage !== 'served'} className="mt-2" />
                      {o.note && <p className="mt-2 text-[13px] text-ink-700">📝 {o.note}</p>}
                      {stage === 'ordered' && !o.dispatchedAt && (
                        <Act icon={Send} className="mt-3" onClick={() => dispatchOrder(o.id, by)}>
                          Send to kitchen
                        </Act>
                      )}
                      {stage === 'ready' && (
                        <Act variant="ink" icon={HandPlatter} className="mt-3" onClick={() => serveOrder(o.id, by)}>
                          Mark served
                        </Act>
                      )}
                    </Card>
                  )
                })}
              </div>
            ) : (
              <p className="px-1 text-[14px] text-ink-500">No orders yet — the menu is open on their phones.</p>
            )}

            <SectionTitle>Bill</SectionTitle>
            <Card className="p-4">
              <BillRow label="Food & drinks" value={formatINR(bill.subtotal)} />
              <BillRow label={`GST (${Math.round((s.restaurant.taxRate ?? 0.05) * 100)}%)`} value={formatINR(bill.tax)} />
              <div className="my-1.5 border-t border-dashed border-line-strong" />
              <BillRow label="Total" value={formatINR(bill.total)} strong />
              <BillRow label="Paid" value={formatINR(bill.paid)} tone="text-basil-700" />
              {bill.pending > 0 && <BillRow label="Waiting for you to confirm" value={formatINR(bill.pending)} tone="text-saffron-700" />}
              <BillRow label="Still to pay" value={formatINR(bill.remaining)} strong={bill.remaining > 0} />
              {bill.tips > 0 && <BillRow label="Tips" value={formatINR(bill.tips)} />}
            </Card>

            {bill.payments.length > 0 && (
              <>
                <SectionTitle>Payments</SectionTitle>
                <ListCard label="Payments at this table">
                  {bill.payments.map((p) => (
                    <li key={p.id} className="flex items-center gap-3 px-4 py-2.5">
                      <span className="min-w-0 flex-1">
                        <span className="block text-[14.5px] font-bold text-ink-900">
                          {methodLabel(p.method)} · {formatINR(p.amount)}
                          {p.tip ? <span className="font-semibold text-ink-500"> + {formatINR(p.tip)} tip</span> : null}
                        </span>
                        <span className="block text-[12.5px] text-ink-500">
                          {p.guestName} · {fmtTime(p.at)}
                        </span>
                      </span>
                      {p.status === 'pending' ? <ConfirmPayment p={p} by={by} /> : <Pill tint="basil">Paid</Pill>}
                    </li>
                  ))}
                </ListCard>
              </>
            )}

            <Button variant="danger" block className="mt-6" onClick={() => setConfirm(true)}>
              Close table
            </Button>
          </>
        )}

        {!t.session && (
          <Card className="mt-3 py-1">
            <EmptyState emoji="🪑" title="Table is free" body="When guests scan this table’s QR code, their orders, requests and bill appear here." className="py-5" />
          </Card>
        )}

        <SectionTitle>Table QR code</SectionTitle>
        <Card className="flex items-center gap-4 p-4">
          <TableQr slug={s.restaurant.slug} table={tid} className="size-28 shrink-0 ring-1 ring-line" />
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-extrabold text-ink-900">{tableLabel(tid)}</p>
            <p className="mt-0.5 text-[12.5px] text-ink-500">Guests scan it to open the menu for this table. Code: {tid}</p>
            <Button variant="ghost" icon={Printer} className="-ml-3 mt-1" onClick={() => navigate('/o/qr')}>
              All QR codes
            </Button>
          </div>
        </Card>
      </Screen>

      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title={`Close ${tableLabel(tid)}?`}
        icon={<Tile tint="tomato" icon={Sparkles} />}
        actions={
          <>
            <Button variant="ghost" onClick={() => setConfirm(false)}>
              Cancel
            </Button>
            <Button onClick={doClose}>Close table</Button>
          </>
        }
      >
        {bill && (bill.remaining > 0 || bill.pending > 0) ? (
          <p>
            <strong className="text-tomato-700">{formatINR(bill.remaining + bill.pending)} is not paid or confirmed yet.</strong> Closing ends the table’s session for every guest and clears its requests.
          </p>
        ) : (
          <p>The guests’ session ends and the table shows as free for the next guests.</p>
        )}
      </Dialog>
    </>
  )
}
