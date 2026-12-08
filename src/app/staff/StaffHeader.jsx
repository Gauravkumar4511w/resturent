import { BellRing, ChevronDown, HandPlatter, Inbox, Wallet } from 'lucide-react'
import Logo from '../../components/Logo.jsx'
import { fmtTime } from '../store/selectors.js'
import { STAFF } from './staffData.js'

const COUNT_TONE = {
  saffron: 'bg-saffron-50 text-saffron-700 ring-saffron-200',
  tomato: 'bg-tomato-50 text-tomato-700 ring-tomato-200',
  basil: 'bg-basil-50 text-basil-700 ring-basil-200',
  ocean: 'bg-ocean-50 text-ocean-700 ring-ocean-200',
}
const BUBBLE_TONE = {
  saffron: 'bg-saffron-300 text-ink-900',
  tomato: 'bg-tomato-600 text-white',
  basil: 'bg-basil-600 text-white',
  ocean: 'bg-ocean-600 text-white',
}

function CountLink({ href, n, one, many, tone, Icon }) {
  const active = n > 0
  return (
    <a
      href={href}
      className={`inline-flex items-center gap-2 rounded-full py-1 pr-3 pl-1 text-xs font-bold ring-1 transition hover:-translate-y-px ${
        active ? COUNT_TONE[tone] : 'bg-white text-ink-500 ring-line'
      }`}
    >
      <span className={`mono inline-grid h-6 min-w-6 place-items-center rounded-full px-1.5 ${active ? BUBBLE_TONE[tone] : 'bg-paper-2 text-ink-500'}`}>{n}</span>
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      {n === 1 ? one : many}
    </a>
  )
}

/** Sticky top bar: brand, title, queue counts (jump links), live clock, LIVE indicator, staff picker. */
export default function StaffHeader({ counts, restaurant, now, by, setBy }) {
  return (
    <header className="relative z-40 border-b border-line bg-paper/90 backdrop-blur-md md:sticky md:top-0">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-4 gap-y-2.5 px-4 py-3 sm:px-6">
        <a href="/app" aria-label="EmberTable: all app views" className="shrink-0 rounded-xl">
          <Logo />
        </a>
        <div className="min-w-0 border-l border-line-strong pl-4">
          <h1 className="font-display text-lg leading-tight font-bold tracking-tight text-ink-900">Staff console</h1>
          <p className="truncate text-xs text-ink-500">{restaurant} · floor &amp; orders</p>
        </div>

        <nav aria-label="Needs attention" className="order-last w-full xl:order-none xl:ml-2 xl:w-auto xl:flex-1">
          <ul className="flex flex-wrap gap-2">
            <li>
              <CountLink href="#q-orders" n={counts.orders} one="new order" many="new orders" tone="saffron" Icon={Inbox} />
            </li>
            <li>
              <CountLink href="#q-requests" n={counts.requests} one="open request" many="open requests" tone="tomato" Icon={BellRing} />
            </li>
            <li>
              <CountLink href="#q-ready" n={counts.ready} one="order to serve" many="orders to serve" tone="basil" Icon={HandPlatter} />
            </li>
            <li>
              <CountLink href="#q-payments" n={counts.payTables} one="table to settle" many="tables to settle" tone="ocean" Icon={Wallet} />
            </li>
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2.5 sm:gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-basil-50 px-2.5 py-1 text-[11px] font-bold tracking-wider text-basil-700 uppercase ring-1 ring-basil-200">
            <span className="relative flex size-2" aria-hidden="true">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-basil-500 opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex size-2 rounded-full bg-basil-500" />
            </span>
            Live
            <span className="sr-only">: updates from guests and the kitchen appear instantly</span>
          </span>
          <time dateTime={new Date(now).toISOString()} className="mono hidden text-sm font-bold text-ink-900 sm:inline">
            {fmtTime(now)}
          </time>
          <label className="relative inline-flex items-center gap-2 rounded-full bg-white py-1 pr-2 pl-1 ring-1 ring-line-strong focus-within:ring-2 focus-within:ring-tomato-500">
            <span aria-hidden="true" className="grid size-7 place-items-center rounded-full bg-ink-900 text-xs font-bold text-white">
              {by.slice(0, 1)}
            </span>
            <span className="sr-only 2xl:not-sr-only 2xl:text-[11px] 2xl:font-semibold 2xl:whitespace-nowrap 2xl:text-ink-500">Signed in as</span>
            <select
              value={by}
              onChange={(e) => setBy(e.target.value)}
              className="cursor-pointer appearance-none bg-transparent pr-5 text-sm font-bold text-ink-900 focus:outline-none"
            >
              {STAFF.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 size-3.5 text-ink-500" aria-hidden="true" />
          </label>
        </div>

      </div>
    </header>
  )
}
