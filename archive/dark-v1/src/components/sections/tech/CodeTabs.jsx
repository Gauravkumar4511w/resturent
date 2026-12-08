import { useId, useRef, useState } from 'react'
import { ChefHat, ConciergeBell, LayoutDashboard, QrCode } from 'lucide-react'
import CodeBlock from './CodeBlock.jsx'

const QR_SNIPPET = `// app/[restaurant]/menu/page.jsx
// T5's QR opens embertable.app/spice-route/menu?table=T5
export default async function MenuPage({ params, searchParams }) {
  const { restaurant } = await params             // "spice-route"
  const { table } = await searchParams            // "T5"
  return <GuestMenu restaurant={restaurant} table={table} />
}

// components/GuestMenu.jsx  ('use client')
// Plain React? new URLSearchParams(location.search).get('table')
export function GuestMenu({ restaurant, table }) {
  const [stage, setStage] = useState('ordered')
  useEffect(() => {
    const socket = io({ auth: { restaurant, table, role: 'guest' } })
    // server puts this phone in 'restaurant:spice-route' + 'table:T5'
    socket.on('order:stage', (order) => setStage(order.stage))
    return () => socket.disconnect()
  }, [restaurant, table])
  // …menu, cart, stage bar: Ordered → Cooking → Ready
}`

const ROOMS_SNIPPET = `// server/index.js — Express + Socket.IO on one Node.js server
const app = express()
const server = http.createServer(app)
const io = new Server(server)

io.on('connection', (socket) => {
  const { restaurant, table, role } = socket.handshake.auth
  socket.join(\`restaurant:\${restaurant}\`)              // everyone → 'restaurant:spice-route'
  if (role === 'guest') socket.join(\`table:\${table}\`)  // guest phone → 'table:T5'
  else socket.join(\`staff:\${restaurant}\`)              // console, KDS, manager
})

app.post('/api/orders', async (req, res) => {
  const order = await Order.create(req.body)       // MongoDB first → #1044
  io.to('staff:spice-route').emit('order:placed', order)
  res.status(201).json(order)
})

app.patch('/api/orders/:id/stage', async (req, res) => {
  const order = await Order.findByIdAndUpdate(req.params.id, req.body, { new: true })
  io.to('table:T5').to('staff:spice-route')        // T5's stage bar + every staff screen
    .emit('order:stage', order)
  res.json(order)
})`

const DOC_SNIPPET = `// db.orders — one document per ticket
{
  _id: ObjectId("675f3a9c1e2b4c0012a7d5e1"),
  orderNo: 1044,                       // shown as #1044
  restaurant: "spice-route",
  table: "T5",
  stage: "cooking",                    // ordered → cooking → ready
  items: [
    { name: "Paneer Tikka", qty: 1, station: "Tandoor",
      spice: "Hot", portion: "regular", price: 320 },
    { name: "Butter Chicken", qty: 1, station: "Curry", price: 420 },
    { name: "Mango Lassi", qty: 2, station: "Drinks", price: 150 }
  ],
  total: 1040,                         // ₹
  placedAt: ISODate("2026-12-08T19:42:10Z"),
  dispatchedAt: ISODate("2026-12-08T19:42:31Z"),
  payment: { method: "upi", status: "pending", receiptEmail: null }
}`

const ROUTES = [
  {
    Icon: QrCode,
    path: '/menu?table=T5',
    view: 'Guest Mobile Web App',
    who: 'Opened by scanning the T5 table QR — no app download',
    guest: true,
  },
  { Icon: ConciergeBell, path: '/staff', view: 'Staff Floor & Order Console', who: 'Floor tablet or phone' },
  { Icon: ChefHat, path: '/kitchen', view: 'Kitchen Display System', who: 'Kitchen TV or tablet, split by station' },
  { Icon: LayoutDashboard, path: '/manager', view: 'Manager ops view', who: 'Occupancy, order counts, daily revenue' },
]

const TABS = [
  { id: 'routes', label: 'Routes' },
  { id: 'qr', label: 'QR → table', file: 'app/[restaurant]/menu/page.jsx', lang: 'Next.js', code: QR_SNIPPET },
  { id: 'rooms', label: 'Socket rooms', file: 'server/index.js', lang: 'Node.js', code: ROOMS_SNIPPET },
  { id: 'doc', label: 'Order doc', file: 'db.orders', lang: 'MongoDB', code: DOC_SNIPPET },
]

/** QR URL routing + snippets, as an accessible tab set (R44). */
export default function CodeTabs() {
  const uid = useId()
  const [active, setActive] = useState(TABS[0].id)
  const tabRefs = useRef([])

  const onKeyDown = (e) => {
    const i = TABS.findIndex((t) => t.id === active)
    const n = TABS.length
    let next = null
    if (e.key === 'ArrowRight') next = (i + 1) % n
    else if (e.key === 'ArrowLeft') next = (i - 1 + n) % n
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = n - 1
    if (next === null) return
    e.preventDefault()
    setActive(TABS[next].id)
    tabRefs.current[next]?.focus()
  }

  return (
    <div data-req="R44">
      <h3 className="h-card text-cream-50">QR routing, sockets &amp; data</h3>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-cream-200/70">
        Each table’s QR is just a URL. The table number rides along as{' '}
        <code className="font-mono text-ember-300">?table=T5</code>, so every order and request is tagged before the
        guest types a thing.
      </p>

      <div
        role="tablist"
        aria-label="Routing and code examples"
        onKeyDown={onKeyDown}
        className="mt-6 grid grid-cols-2 gap-1 rounded-2xl bg-char-850 p-1 ring-1 ring-white/[0.06] sm:flex sm:w-fit sm:max-w-full sm:rounded-full"
      >
        {TABS.map((t, i) => {
          const selected = t.id === active
          return (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[i] = el
              }}
              type="button"
              role="tab"
              id={`${uid}-tab-${t.id}`}
              aria-selected={selected}
              aria-controls={`${uid}-panel-${t.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(t.id)}
              className={`cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold whitespace-nowrap transition sm:shrink-0 sm:rounded-full sm:px-4 sm:text-[13px] ${
                selected ? 'bg-ember-500 text-char-950 shadow-[0_6px_20px_-8px_var(--color-ember-500)]' : 'text-cream-200/75 hover:bg-white/5 hover:text-cream-50'
              }`}
            >
              {t.label}
            </button>
          )
        })}
      </div>

      {TABS.map((t) => (
        <div
          key={t.id}
          role="tabpanel"
          id={`${uid}-panel-${t.id}`}
          aria-labelledby={`${uid}-tab-${t.id}`}
          hidden={t.id !== active}
          tabIndex={t.code ? undefined : 0}
          className="mt-4 animate-slide-in"
        >
          {t.code ? <CodeBlock code={t.code} file={t.file} lang={t.lang} /> : <RoutesPanel />}
        </div>
      ))}
    </div>
  )
}

function RoutesPanel() {
  return (
    <div className="card-cream p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-display text-lg font-semibold text-char-900">Three role-based views + manager</p>
        <p className="font-mono text-[11px] text-char-500">embertable.app/spice-route</p>
      </div>
      <ul className="mt-4 divide-y divide-char-900/10">
        {ROUTES.map(({ Icon, path, view, who, guest }) => (
          <li key={path} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
            <span
              className={`mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl ${
                guest ? 'bg-ember-500 text-char-950' : 'bg-char-900 text-ember-300'
              }`}
            >
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between sm:gap-4">
              <div className="min-w-0">
                <p className="text-sm font-bold text-char-900">{view}</p>
                <p className="mt-0.5 text-xs leading-snug text-char-600">{who}</p>
              </div>
              <code
                className={`mt-2 inline-block rounded-lg px-2 py-1 font-mono text-xs font-semibold break-all sm:mt-0 sm:shrink-0 ${
                  guest ? 'bg-ember-500/15 text-ember-700 ring-1 ring-ember-500/30' : 'bg-char-900/[0.06] text-char-800'
                }`}
              >
                {path}
              </code>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-5 rounded-xl bg-char-900/[0.04] px-3 py-2.5 font-mono text-[11px] leading-relaxed break-all text-char-600 ring-1 ring-char-900/[0.06]">
        QR on table 5 → embertable.app/spice-route/menu<span className="font-semibold text-ember-700">?table=T5</span>
      </p>
    </div>
  )
}
