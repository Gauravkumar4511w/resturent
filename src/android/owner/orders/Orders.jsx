// Orders & kitchen: New → (Send to kitchen) → Kitchen by station → Ready → Served.
import { Screen, Segmented, Chip, Card, EmptyState } from '../../ui/kit.jsx'
import { useRoute, navigate } from '../../ui/nav.js'
import { useNow } from '../../ui/hooks.js'
import { useStore } from '../../store/store.js'
import { STATIONS, newOrders, readyOrders, stationTickets, startOfDay } from '../../store/selectors.js'
import { OwnerBar } from '../ui.jsx'
import { useOwnerBy } from '../hooks.js'
import { NewOrderCard, ReadyOrderCard, ServedRow } from './OrderCard.jsx'
import KitchenTicket from './KitchenTicket.jsx'

const LANES = ['new', 'kitchen', 'ready', 'served']

export default function Orders() {
  const s = useStore()
  const now = useNow(1000)
  const by = useOwnerBy()
  const { query } = useRoute()
  const lane = LANES.includes(query.tab) ? query.tab : 'new'
  const station = STATIONS.includes(query.station) ? query.station : null

  const fresh = newOrders(s)
  const ready = readyOrders(s)
  const allTickets = stationTickets(s, null).filter((t) => !t.done)
  const day = startOfDay(now)
  const served = Object.values(s.orders)
    .filter((o) => o.servedAt && o.servedAt >= day)
    .sort((a, b) => b.servedAt - a.servedAt)
    .slice(0, 25)

  const go = (patch) => {
    const q = new URLSearchParams({ tab: lane, ...(station ? { station } : {}), ...patch })
    if (!q.get('station')) q.delete('station')
    navigate(`/o/orders?${q}`, { replace: true })
  }

  const options = [
    { id: 'new', label: `New ${fresh.length || ''}`.trim() },
    { id: 'kitchen', label: `Kitchen ${allTickets.length || ''}`.trim() },
    { id: 'ready', label: `Ready ${ready.length || ''}`.trim() },
    { id: 'served', label: 'Served' },
  ]

  return (
    <>
      <OwnerBar large kicker="Live service" title="Orders &" accent="kitchen" />
      <div className="shrink-0 border-b border-line/60 bg-canvas/90 px-4 pt-2 pb-3">
        <Segmented label="Order stage" options={options} value={lane} onChange={(id) => go({ tab: id, station: id === 'kitchen' ? (station ?? '') : '' })} className="[&>button]:px-1.5" />
        <p className="sr-only" aria-live="polite">
          {fresh.length} new, {allTickets.length} in the kitchen, {ready.length} ready
        </p>
      </div>
      <Screen>
        {lane === 'new' && (
          <div className="space-y-3">
            {fresh.length ? (
              fresh.map((o) => <NewOrderCard key={o.id} o={o} s={s} now={now} by={by} />)
            ) : (
              <EmptyState emoji="🧾" title="No new orders" body="When a table orders from their phones it lands here first. Check it, then send it to the kitchen." />
            )}
            {s.settings.autopilot && <p className="px-1 text-center text-[12.5px] text-ink-500">Demo autopilot sends orders on its own after ~20 s. Turn it off in Settings to do it all yourself.</p>}
          </div>
        )}

        {lane === 'kitchen' && <KitchenLane s={s} now={now} station={station} onStation={(st) => go({ station: st ?? '' })} />}

        {lane === 'ready' && (
          <div className="space-y-3">
            {ready.length ? ready.map((o) => <ReadyOrderCard key={o.id} o={o} now={now} by={by} />) : <EmptyState emoji="🛎️" title="Nothing waiting at the pass" body="When the kitchen finishes an order it shows here so you can carry it out." />}
          </div>
        )}

        {lane === 'served' &&
          (served.length ? (
            <Card className="overflow-hidden">
              <ul aria-label="Served today, newest first" className="divide-y divide-line/70">
                {served.map((o) => (
                  <ServedRow key={o.id} o={o} />
                ))}
              </ul>
            </Card>
          ) : (
            <EmptyState emoji="🍽️" title="Nothing served yet today" />
          ))}
      </Screen>
    </>
  )
}

function KitchenLane({ s, now, station, onStation }) {
  const tickets = stationTickets(s, station).sort((a, b) => Number(a.done) - Number(b.done) || a.order.dispatchedAt - b.order.dispatchedAt)
  const count = (st) => stationTickets(s, st).filter((t) => !t.done).length
  return (
    <>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-3" role="group" aria-label="Kitchen station">
        <Chip selected={!station} onClick={() => onStation(null)}>
          All {count(null) || ''}
        </Chip>
        {STATIONS.map((st) => (
          <Chip key={st} selected={station === st} onClick={() => onStation(st)}>
            {st} {count(st) || ''}
          </Chip>
        ))}
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-[12px] text-ink-500" aria-hidden="true">
        <span className="inline-flex items-center gap-1">
          <span className="size-2.5 rounded-full bg-basil-500" /> under 8 min
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="size-2.5 rounded-full bg-saffron-400" /> 8–15 min
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="size-2.5 rounded-full bg-tomato-500" /> over 15 min
        </span>
        <span>· kitchen time</span>
      </div>
      <div className="space-y-3">
        {tickets.length ? (
          tickets.map((t) => <KitchenTicket key={t.order.id} ticket={t} station={station} s={s} now={now} />)
        ) : (
          <EmptyState emoji="👩‍🍳" title={station ? `${station} is clear` : 'Kitchen is clear'} body="Orders you send to the kitchen show up here as tickets, oldest first." />
        )}
      </div>
    </>
  )
}
