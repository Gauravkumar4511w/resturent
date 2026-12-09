// Bill tab: itemised table bill, who has paid, split + tip + pay, then receipt and rating.
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { formatINR, sessionBill, tableLabel } from '../../store/selectors.js'
import { navigate } from '../../ui/nav.js'
import { AppBar, Button, Card, EmptyState, Screen, SectionTitle } from '../../ui/kit.jsx'
import { TopActions } from '../parts.jsx'
import { ItemisedBill, TableStatus } from './ItemisedBill.jsx'
import PayPanel from './PayPanel.jsx'
import PaymentStatus from './PaymentStatus.jsx'
import Receipt from './Receipt.jsx'
import RatingCard from './RatingCard.jsx'

function Summary({ bill, cooking }) {
  const settled = bill.remaining <= 0 && bill.pending <= 0
  return (
    <Card tint={settled ? 'basil' : 'tomato'} className="p-5">
      <p className="text-[12px] font-bold tracking-[0.06em] text-ink-500 uppercase">{settled ? 'All settled' : bill.remaining > 0 ? 'Still to pay' : 'Almost there'}</p>
      <p className="mt-1 font-gmono text-[40px] leading-none font-bold tracking-tight text-ink-900" aria-live="polite">
        {formatINR(bill.remaining)}
      </p>
      <p className="mt-2 text-[13.5px] text-ink-700">
        {settled
          ? 'The whole table has paid. Thank you!'
          : bill.remaining > 0
            ? `of ${formatINR(bill.total)} for the table (incl. GST)${cooking ? ' · some food is still on its way — you can pay now or later' : ''}`
            : `${formatINR(bill.pending)} is waiting for staff to confirm.`}
      </p>
      {bill.remaining > 0 && (
        <Button className="mt-4" iconRight={ChevronDown} onClick={() => document.getElementById('pay')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
          Pay now
        </Button>
      )}
    </Card>
  )
}

export default function BillScreen({ c }) {
  const { s, me, table, session } = c
  const [fresh, setFresh] = useState(null) // { paymentId, points } from a payment made on this screen
  const bill = sessionBill(s, session.id)
  const mine = bill.payments.filter((p) => p.guestId === me.guestId)
  const latest = mine[mine.length - 1] ?? null
  const settled = bill.total > 0 && bill.remaining <= 0 && bill.pending <= 0
  const cooking = bill.orders.some((o) => !o.servedAt)
  const reference = `EMB-${(bill.orders[0]?.id ?? '#0').replace('#', '')}`

  const onPaid = (res) => {
    setFresh(res)
    requestAnimationFrame(() => document.querySelector('[data-scroll-root]')?.scrollTo({ top: 0, behavior: 'smooth' }))
  }

  return (
    <>
      <AppBar large kicker={`${s.restaurant.name} · ${tableLabel(table)}`} title="The" accent="bill" actions={<TopActions c={c} />} />
      <Screen>
        {!bill.orders.length ? (
          <EmptyState emoji="🧾" title="No bill yet" body="Once your table orders, the bill builds up here — itemised, with who ordered what." action={<Button onClick={() => navigate('/c/menu')}>Browse the menu</Button>} />
        ) : (
          <div className="flex flex-col gap-3">
            {latest && <PaymentStatus payment={latest} fresh={fresh?.paymentId === latest.id} freshPoints={fresh?.points} reference={reference} />}
            {!latest && <Summary bill={bill} cooking={cooking} />}
            {latest && bill.remaining > 0 && <Summary bill={bill} cooking={cooking} />}
            {(latest || settled) && (
              <>
                <SectionTitle>After your meal</SectionTitle>
                <RatingCard c={c} />
                <Receipt c={c} bill={bill} />
              </>
            )}
            <SectionTitle>Your table’s bill</SectionTitle>
            <ItemisedBill s={s} bill={bill} session={session} meId={me.guestId} />
            <TableStatus bill={bill} session={session} meId={me.guestId} />
            {bill.remaining > 0 && (
              <>
                <SectionTitle>Pay</SectionTitle>
                <PayPanel c={c} bill={bill} onPaid={onPaid} />
              </>
            )}
          </div>
        )}
      </Screen>
    </>
  )
}
