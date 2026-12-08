import { ArrowRight, ChefHat, ConciergeBell, LayoutDashboard, Smartphone } from 'lucide-react'
import Logo from '../components/Logo.jsx'
import QrCode from '../components/sections/ordering/QrCode.jsx'
import { useStore } from './store/store.js'
import { allTables, todayKpis } from './store/selectors.js'
import { TABLE_STATUS } from './ui/status.js'
import StatusPill from './ui/StatusPill.jsx'
import { useNow } from './ui/hooks.js'

const ROLES = [
  {
    href: '/app/staff',
    title: 'Staff console',
    text: 'Live table map, incoming orders, guest requests and bills. Dispatch tickets to the kitchen.',
    Icon: ConciergeBell,
    tint: 'bg-basil-100 text-basil-700',
  },
  {
    href: '/app/kitchen',
    title: 'Kitchen display',
    text: 'Tickets split by station — Tandoor, Curry, Drinks — with live timers. Start and bump dishes.',
    Icon: ChefHat,
    tint: 'bg-tomato-100 text-tomato-700',
  },
  {
    href: '/app/manager',
    title: 'Manager view',
    text: 'Occupancy, orders, revenue, ratings and a live feed of everything happening on the floor.',
    Icon: LayoutDashboard,
    tint: 'bg-plum-100 text-plum-700',
  },
]

/** /app — pick a role, or scan (click) a table QR to open the guest app. */
export default function Launcher() {
  const s = useStore()
  const now = useNow(5000)
  const tables = allTables(s)
  const k = todayKpis(s, now)
  return (
    <div className="min-h-dvh bg-paper">
      <header className="container-x flex h-16 items-center justify-between">
        <a href="/" aria-label="EmberTable landing page">
          <Logo />
        </a>
        <span className="chip chip-neutral">Live demo · {s.restaurant.name}</span>
      </header>
      <main className="container-x pt-6 pb-28">
        <p className="eyebrow">The app</p>
        <h1 className="h-display mt-3 max-w-3xl">One restaurant, four screens, always in sync.</h1>
        <p className="lead mt-4">
          Every view below reads the same live data. Open the guest app in one tab and the staff console in another: place an order, call a waiter or pay, and watch the other screen update at once.
        </p>

        <section aria-labelledby="guest-h" className="card mt-10 p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-3">
            <span className="grid size-11 place-items-center rounded-2xl bg-saffron-100 text-saffron-700">
              <Smartphone className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 id="guest-h" className="h-card">
                Guest app — scan a table
              </h2>
              <p className="text-sm text-ink-500">
                Each code opens the menu in the browser at /app/guest?table=…, already linked to that table.
                {tables.find((t) => t.id === 'T5')?.status === 'free' ? ' Table 5 is free for you.' : ' Table 5 is in use — join it as another guest, or pick a free table.'}
              </p>
            </div>
            <a href="/app/guest?table=T5" className="btn-primary">
              Sit at Table 5 <ArrowRight className="size-4" aria-hidden="true" />
            </a>
          </div>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {tables.map((t) => (
              <li key={t.id}>
                <a
                  href={`/app/guest?table=${t.id}`}
                  className={`group block rounded-2xl p-3 ring-1 transition hover:-translate-y-0.5 hover:shadow-soft ${t.id === 'T5' ? 'bg-tomato-50 ring-tomato-200' : 'bg-white ring-line'}`}
                >
                  <span className="mx-auto block w-20">
                    <QrCode seed={1000 + Number(t.id.slice(1)) * 97} label={t.id} />
                  </span>
                  <span className="mt-2 flex items-center justify-between gap-1">
                    <span className="text-sm font-bold text-ink-900">Table {t.id.slice(1)}</span>
                    <StatusPill meta={TABLE_STATUS[t.status]} />
                  </span>
                  <span className="mt-0.5 block text-[11px] text-ink-500">{t.seats} seats</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {ROLES.map(({ href, title, text, Icon, tint }) => (
            <li key={href}>
              <a href={href} className="card group flex h-full flex-col p-6 transition hover:-translate-y-0.5 hover:shadow-lift">
                <span className={`grid size-11 place-items-center rounded-2xl ${tint}`}>
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h2 className="h-card mt-4">{title}</h2>
                <p className="mt-1.5 flex-1 text-sm text-ink-500">{text}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-tomato-700">
                  Open <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </a>
            </li>
          ))}
        </ul>

        <p className="mt-8 text-sm text-ink-500">
          Right now: <strong className="text-ink-900">{k.occupied}</strong> of {k.tableCount} tables seated · <strong className="text-ink-900">{k.openOrders}</strong> orders in progress ·{' '}
          <strong className="text-ink-900">{k.openRequests}</strong> guest requests open. Use the <strong className="text-ink-900">Demo</strong> button to turn the autopilot off and drive the staff and kitchen screens yourself.
        </p>
      </main>
    </div>
  )
}
