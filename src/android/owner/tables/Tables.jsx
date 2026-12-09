// Tables: live floor map (status, guests, HELP, payment pending), guest requests, payments link.
import { Users, IndianRupee, ChevronRight, Wallet } from 'lucide-react'
import { Screen, Card, Pill, SectionTitle, EmptyState, Tile } from '../../ui/kit.jsx'
import { navigate } from '../../ui/nav.js'
import { useNow } from '../../ui/hooks.js'
import { WASH, cx } from '../../ui/tints.js'
import { useStore } from '../../store/store.js'
import { allTables, TABLE_STATUS, openRequests, pendingPayments, ago, formatINR } from '../../store/selectors.js'
import { OwnerBar, ListCard, RequestAction } from '../ui.jsx'
import { useOwnerBy } from '../hooks.js'
import { plural, requestMeta, tableLabel, tableNo } from '../lib/owner.js'

function TableTile({ t }) {
  const st = TABLE_STATUS[t.status] ?? TABLE_STATUS.free
  const guests = t.session ? t.session.guests.length : 0
  const help = t.help.length
  const paying = (t.bill?.pending ?? 0) > 0
  const label = [tableLabel(t.id), st.label, t.session ? `${guests} of ${t.seats} seats` : `${t.seats} seats`, help ? `${help} open request${help > 1 ? 's' : ''}` : '', paying ? 'payment to confirm' : ''].filter(Boolean).join(', ')
  return (
    <button type="button" onClick={() => navigate(`/o/tables/${t.id}`)} aria-label={label} className={cx('relative flex min-h-[104px] cursor-pointer flex-col rounded-3xl p-3 text-left shadow-clay transition active:scale-[0.97]', WASH[st.tint], help ? 'ring-2 ring-tomato-500' : 'ring-1 ring-line/70')}>
      <span className="flex items-start justify-between gap-1">
        <span className="font-gmono text-[26px] leading-none font-bold tracking-tight text-ink-900">{tableNo(t.id)}</span>
        {help > 0 && <span className="rounded-full bg-tomato-600 px-1.5 py-0.5 text-[10px] leading-none font-extrabold tracking-[0.06em] text-white animate-pulse-ring">HELP</span>}
      </span>
      <span className="mt-auto">
        <span className="flex items-center gap-1 text-[12px] font-semibold text-ink-700">
          <Users className="size-3.5" aria-hidden="true" />
          {t.session ? `${guests}/${t.seats}` : t.seats}
          {paying && (
            <span className="ml-auto grid size-5 place-items-center rounded-full bg-saffron-300 text-ink-900" title="Payment to confirm">
              <IndianRupee className="size-3" aria-hidden="true" />
            </span>
          )}
        </span>
        <Pill tint={st.tint} className="mt-1.5 max-w-full truncate px-2 py-0.5 text-[10.5px]">
          {st.label}
        </Pill>
      </span>
    </button>
  )
}

export default function Tables() {
  const s = useStore()
  const now = useNow(5000)
  const by = useOwnerBy()
  const tables = allTables(s).sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)))
  const busy = tables.filter((t) => t.status !== 'free').length
  const requests = openRequests(s)
  const pending = pendingPayments(s)

  return (
    <>
      <OwnerBar large kicker={`${busy} of ${tables.length} tables busy`} title="Your" accent="floor" />
      <Screen>
        <p className="sr-only" aria-live="polite">
          {busy} tables busy, {plural(requests.length, 'open request')}, {plural(pending.length, 'payment')} to confirm
        </p>
        <div className="grid grid-cols-3 gap-2.5">
          {tables.map((t) => (
            <TableTile key={t.id} t={t} />
          ))}
        </div>

        <SectionTitle action={requests.length > 0 && <Pill tint="tomato">{requests.length}</Pill>}>Guest requests</SectionTitle>
        {requests.length ? (
          <ListCard label="Open guest requests">
            {requests.map((q) => {
              const m = requestMeta(q.type)
              return (
                <li key={q.id} className="flex flex-wrap items-center gap-x-2 gap-y-1 py-2.5 pr-3 pl-2">
                  <button type="button" onClick={() => navigate(`/o/tables/${q.table}`)} className="flex min-h-11 min-w-0 flex-1 basis-44 cursor-pointer items-center gap-3 rounded-2xl px-2 text-left hover:bg-canvas-2">
                    <Tile tint={q.status === 'open' ? 'tomato' : 'saffron'} emoji={m.emoji} size="sm" />
                    <span className="min-w-0">
                      <span className="block truncate text-[14.5px] font-bold text-ink-900">
                        {tableLabel(q.table)} · {m.label}
                      </span>
                      <span className="block truncate text-[12.5px] text-ink-500">
                        {q.guestName} · {ago(q.at, now)} · {q.status === 'open' ? 'Waiting' : `Seen by ${q.ackBy}`}
                      </span>
                    </span>
                  </button>
                  <div className="ml-auto">
                    <RequestAction q={q} by={by} />
                  </div>
                </li>
              )
            })}
          </ListCard>
        ) : (
          <Card className="py-1">
            <EmptyState emoji="🙋" title="No one is waiting" body="When a guest taps Call waiter, water, napkins, cutlery or the bill, it shows here." className="py-5" />
          </Card>
        )}

        <SectionTitle>Payments</SectionTitle>
        <Card onClick={() => navigate('/o/payments')} tint={pending.length ? 'saffron' : 'neutral'} className="flex items-center gap-3 p-4">
          <Tile tint={pending.length ? 'saffron' : 'neutral'} icon={Wallet} />
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-extrabold text-ink-900">{pending.length ? `${plural(pending.length, 'payment')} to confirm` : 'Payments'}</span>
            <span className="block text-[12.5px] text-ink-500">{pending.length ? `${formatINR(pending.reduce((a, p) => a + p.amount + p.tip, 0))} in cash / bank transfer` : 'Cash & bank transfers, today’s totals'}</span>
          </span>
          <ChevronRight className="size-5 text-ink-500" aria-hidden="true" />
        </Card>
      </Screen>
    </>
  )
}
