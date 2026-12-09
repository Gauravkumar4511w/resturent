// Owner dashboard: greeting, open/closed, today's KPIs, "Needs you now", quick actions, live feed.
import { IndianRupee, ReceiptText, Users, Timer, Star, Sparkles, Plus, QrCode, ChevronRight } from 'lucide-react'
import { Screen, Card, Switch, Stat, SectionTitle, Tile, Pill } from '../../ui/kit.jsx'
import { navigate } from '../../ui/nav.js'
import { useNow } from '../../ui/hooks.js'
import { toast } from '../../ui/toast.js'
import { useStore } from '../../store/store.js'
import { updateRestaurant } from '../../store/actions.js'
import { formatINR, todayKpis } from '../../store/selectors.js'
import { OwnerBar } from '../ui.jsx'
import { useOwnerBy } from '../hooks.js'
import { fmtPrep, fmtRating, firstName, greeting, plural } from '../lib/owner.js'
import { needsYou } from '../lib/alerts.js'
import NeedsYou from './NeedsYou.jsx'
import ActivityFeed from './ActivityFeed.jsx'

const QUICK = [
  { id: 'scan', label: 'Scan menu with AI', sub: 'Photo → dishes', icon: Sparkles, tint: 'plum', to: '/o/menu/scan' },
  { id: 'dish', label: 'Add a dish', sub: 'Live in seconds', icon: Plus, tint: 'tomato', to: '/o/menu/new' },
  { id: 'qr', label: 'Table QR codes', sub: 'Print & place', icon: QrCode, tint: 'ocean', to: '/o/qr' },
]

export default function Home() {
  const s = useStore()
  const now = useNow(5000)
  const by = useOwnerBy()
  const k = todayKpis(s, now)
  const items = needsYou(s)
  const open = s.restaurant.open !== false
  const today = new Date(now).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })

  return (
    <>
      <OwnerBar large kicker={`${s.restaurant.name} · ${today}`} title={`${greeting(new Date(now).getHours())},`} accent={firstName(s.owner.name)} />
      <Screen>
        <Card tint={open ? 'basil' : 'neutral'} className="p-4">
          <Switch
            checked={open}
            onChange={(v) => {
              updateRestaurant({ open: v })
              toast(v ? 'You’re open — diners can scan and order' : 'Marked closed — diners see you’re closed', { tone: v ? 'success' : 'default' })
            }}
            label={open ? 'Open for orders' : 'Closed'}
            description={open ? 'Diners can scan the table QR and order.' : 'Diners see that you’re closed right now.'}
          />
        </Card>

        <SectionTitle>Today so far</SectionTitle>
        <div className="grid grid-cols-2 gap-2.5">
          <button type="button" onClick={() => navigate('/o/analytics')} className="col-span-2 cursor-pointer rounded-3xl text-left transition active:scale-[0.99]" aria-label={`Revenue today ${formatINR(k.revenue)}. Open analytics`}>
            <Stat label="Revenue today" value={formatINR(k.revenue)} sub={`${formatINR(k.tips)} in tips · avg bill ${formatINR(k.avgTicket)}`} tint="tomato" icon={IndianRupee} />
          </button>
          <Stat label="Orders" value={k.ordersToday} sub={`${k.openOrders} still open`} icon={ReceiptText} />
          <Stat label="Tables busy" value={`${k.occupied}/${k.tableCount}`} sub={plural(k.seatsUsed, 'guest')} icon={Users} />
          <Stat label="Avg prep" value={fmtPrep(k.avgPrepMs)} sub="sent → ready" icon={Timer} />
          <Stat label="Avg rating" value={k.avgRating ? `${fmtRating(k.avgRating)}★` : '—'} sub={plural(k.ratingCount, 'rating')} icon={Star} />
        </div>

        <SectionTitle
          action={
            items.length > 0 && (
              <Pill tint="tomato" dot>
                {items.length}
              </Pill>
            )
          }
        >
          Needs you now
        </SectionTitle>
        <p className="sr-only" aria-live="polite">
          {items.length ? `${plural(items.length, 'thing')} need you now` : 'Nothing needs you right now'}
        </p>
        <NeedsYou items={items} now={now} by={by} />

        <SectionTitle>Quick actions</SectionTitle>
        <div className="grid grid-cols-3 gap-2.5">
          {QUICK.map((q) => (
            <Card key={q.id} onClick={() => navigate(q.to)} tint={q.id === 'scan' ? 'plum' : 'neutral'} className="flex min-h-[116px] flex-col justify-between p-3">
              <Tile tint={q.tint} icon={q.icon} size="sm" />
              <span>
                <span className="block text-[13.5px] leading-tight font-extrabold tracking-[-0.01em] text-ink-900">{q.label}</span>
                <span className="mt-0.5 block text-[11.5px] text-ink-500">{q.sub}</span>
              </span>
            </Card>
          ))}
        </div>

        <SectionTitle
          action={
            <button type="button" onClick={() => navigate('/o/analytics')} className="inline-flex min-h-9 cursor-pointer items-center gap-0.5 rounded-full px-2 text-[13px] font-bold text-tomato-700 hover:bg-tomato-50">
              Analytics <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          }
        >
          Live activity
        </SectionTitle>
        <ActivityFeed s={s} now={now} />
      </Screen>
    </>
  )
}
