// Order tab: live tracking of every order at the table (mine and my table mates'), guest WiFi,
// and a nudge to play while you wait.
import { ChevronRight, Gamepad2 } from 'lucide-react'
import { sessionOrders, tableLabel } from '../../store/selectors.js'
import { navigate } from '../../ui/nav.js'
import { AppBar, Button, Card, EmptyState, Screen, SectionTitle, Tile } from '../../ui/kit.jsx'
import { CartSpacer } from '../cart/CartBar.jsx'
import { TopActions, WifiCard } from '../parts.jsx'
import OrderCard from './OrderCard.jsx'

function PlayCard() {
  return (
    <Card tint="plum" onClick={() => navigate('/c/play')} className="mt-3 p-4">
      <div className="flex items-center gap-3">
        <Tile tint="plum" icon={Gamepad2} />
        <div className="min-w-0 flex-1">
          <p className="text-[16px] font-extrabold tracking-[-0.02em] text-ink-900">Play while you wait</p>
          <p className="text-[13px] leading-snug text-ink-700">Quick games with your table — or challenge another table.</p>
        </div>
        <ChevronRight className="size-5 shrink-0 text-ink-500" aria-hidden="true" />
      </div>
    </Card>
  )
}

export default function OrderScreen({ c }) {
  const { s, me, table, session } = c
  const orders = sessionOrders(s, session.id)
  const active = orders.filter((o) => !o.servedAt)
  const served = orders.filter((o) => o.servedAt).reverse()
  const nameOf = (o) => session.guests.find((g) => g.id === o.guestId)?.name ?? o.guestName ?? 'Guest'
  const card = (o) => <OrderCard key={o.id} order={o} mine={o.guestId === me.guestId} guestName={nameOf(o)} settings={s.settings} />

  return (
    <>
      <AppBar large kicker={`${s.restaurant.name} · ${tableLabel(table)}`} title="Your" accent="order" actions={<TopActions c={c} />} />
      <Screen>
        {orders.length === 0 ? (
          <EmptyState
            emoji="🧾"
            title="Nothing ordered yet"
            body="Pick something tasty from the menu. You’ll follow it here live — from the kitchen to your table."
            action={<Button onClick={() => navigate('/c/menu')}>Browse the menu</Button>}
          />
        ) : (
          <>
            {active.length > 0 && (
              <section aria-label="On its way">
                <SectionTitle>On its way · {active.length}</SectionTitle>
                <div className="space-y-3">{active.map(card)}</div>
              </section>
            )}
            {active.length === 0 && (
              <Card tint="basil" className="mt-2 p-4" role="status">
                <p className="text-[16px] font-extrabold tracking-[-0.02em] text-ink-900">Everything’s been served 🎉</p>
                <p className="mt-0.5 text-[13.5px] text-ink-700">Hungry for more? Order again from the menu, or head to Bill when you’re ready.</p>
              </Card>
            )}
          </>
        )}

        {active.length > 0 && <PlayCard />}
        <SectionTitle>While you’re here</SectionTitle>
        <WifiCard wifi={s.restaurant.wifi} />
        {active.length === 0 && <PlayCard />}

        {served.length > 0 && (
          <section aria-label="Served">
            <SectionTitle>Served · {served.length}</SectionTitle>
            <div className="space-y-3">{served.map(card)}</div>
          </section>
        )}
        <CartSpacer />
      </Screen>
    </>
  )
}
