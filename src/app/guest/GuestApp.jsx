import { useEffect, useMemo, useState } from 'react'
import { ClipboardList, Gamepad2, Gift, QrCode, ReceiptText, UtensilsCrossed } from 'lucide-react'
import { useStore } from '../store/store.js'
import { joinTable, renameGuest } from '../store/actions.js'
import { orderStage } from '../store/selectors.js'
import { getParam, newId, useSessionState } from '../ui/hooks.js'
import Toaster from '../ui/Toaster.jsx'
import { GUEST_TABS, GuestContext, useGuest } from './guestContext.js'
import { cartCount, cartTotal, newLineId, sameLine } from './cart.js'
import Welcome from './Welcome.jsx'
import MenuScreen from './menu/MenuScreen.jsx'
import CartBar from './menu/CartBar.jsx'
import OrderScreen from './order/OrderScreen.jsx'
import RewardsScreen from './rewards/RewardsScreen.jsx'
import PlayScreen from './play/PlayScreen.jsx'
import BillScreen from './bill/BillScreen.jsx'
import { useChallengeAlerts } from './play/playHooks.js'

const TABS = [
  { id: 'menu', label: 'Menu', Icon: UtensilsCrossed },
  { id: 'order', label: 'Order', Icon: ClipboardList },
  { id: 'play', label: 'Play', Icon: Gamepad2 },
  { id: 'rewards', label: 'Rewards', Icon: Gift },
  { id: 'bill', label: 'Bill', Icon: ReceiptText },
]

const SCREENS = { menu: MenuScreen, order: OrderScreen, play: PlayScreen, rewards: RewardsScreen, bill: BillScreen }

/** Guest phone app. URL: /app/guest?table=T5 (the table QR). */
export default function GuestApp() {
  const table = (getParam('table') || '').toUpperCase()
  const tables = useStore((s) => s.tables)
  // Changes on "Reset demo", so every per-tab value below starts fresh after a reset.
  const stateKey = useStore((s) => String(s.createdAt))
  if (!tables[table]) return <NoTable requested={table} tables={Object.keys(tables)} />
  return <GuestShell key={`${table}-${stateKey}`} table={table} stateKey={stateKey} />
}

function GuestShell({ table, stateKey }) {
  const key = (name) => `et-${name}-${table}-${stateKey}`
  // Per-tab identity: every browser tab is one guest's phone.
  const [me, setMe] = useSessionState(key('guest'), () => ({ guestId: newId('guest'), name: '' }))
  const [welcomed, setWelcomed] = useSessionState(key('welcomed'), false)
  const [cart, setCart] = useSessionState(key('cart'), [])
  const [memberId, setMemberId] = useSessionState(`et-member-${stateKey}`, null)
  // The table session this phone joined. When staff clear the table it stays "closed"
  // here (thank-you screen) instead of silently seating the phone again.
  const [visit, setVisit] = useSessionState(key('visit'), null)
  const [tab, setTabState] = useState(() => {
    const h = window.location.hash.slice(1)
    return GUEST_TABS.includes(h) ? h : 'menu'
  })

  const tableSessionId = useStore((s) => s.tables[table].sessionId)
  const session = useStore((s) => (tableSessionId ? s.sessions[tableSessionId] : null))
  const joined = !!session?.guests.some((g) => g.id === me.guestId)
  const visitClosed = useStore((s) => (visit ? s.sessions[visit]?.status === 'closed' : false))

  // Challenges from other tables pop up as toasts on every tab, not only on Play.
  useChallengeAlerts(table)

  // Join (or re-join after a reset / a new sitting) the table session.
  useEffect(() => {
    if (!joined && !visitClosed) joinTable({ table, guestId: me.guestId, name: me.name || 'Guest' })
  }, [joined, visitClosed, table, me.guestId, me.name])

  const sessionId = session?.id ?? null
  useEffect(() => {
    if (joined && sessionId && visit !== sessionId) setVisit(sessionId)
  }, [joined, sessionId, visit, setVisit])

  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash.slice(1)
      if (GUEST_TABS.includes(h)) setTabState(h)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const ctx = useMemo(
    () => ({
      table,
      stateKey,
      sessionId: session?.id ?? null,
      session,
      me,
      setName: (name) => {
        setMe((m) => ({ ...m, name }))
        if (session) renameGuest({ sessionId: session.id, guestId: me.guestId, name: name || 'Guest' })
      },
      cart,
      addToCart: (line) =>
        setCart((c) => {
          const i = c.findIndex((x) => sameLine(x, line))
          if (i >= 0) return c.map((x, j) => (j === i ? { ...x, qty: x.qty + line.qty } : x))
          return [...c, { ...line, lineId: newLineId() }]
        }),
      setQty: (lineId, qty) => setCart((c) => (qty <= 0 ? c.filter((x) => x.lineId !== lineId) : c.map((x) => (x.lineId === lineId ? { ...x, qty } : x)))),
      removeLine: (lineId) => setCart((c) => c.filter((x) => x.lineId !== lineId)),
      clearCart: () => setCart([]),
      cartCount: cartCount(cart),
      cartTotal: cartTotal(cart),
      memberId,
      setMemberId,
      tab,
      setTab: (t) => {
        setTabState(t)
        history.replaceState(null, '', `${window.location.pathname}${window.location.search}#${t}`)
        window.scrollTo({ top: 0 })
      },
    }),
    [table, stateKey, session, me, setMe, cart, setCart, memberId, setMemberId, tab],
  )

  if (visitClosed) {
    return (
      <VisitEnded
        table={table}
        onRestart={() => {
          setCart([])
          setWelcomed(false)
          setVisit(null)
        }}
      />
    )
  }

  if (!session || !joined) {
    return <Centered>Joining {table}…</Centered>
  }

  const Screen = SCREENS[tab]
  return (
    <GuestContext.Provider value={ctx}>
      <div className="min-h-dvh bg-paper-2/60 sm:py-6">
        <div className="relative mx-auto flex min-h-dvh max-w-[440px] flex-col bg-white sm:min-h-[calc(100dvh-3rem)] sm:overflow-clip sm:rounded-[2rem] sm:shadow-lift sm:ring-1 sm:ring-line">
          {!welcomed ? (
            <main id="guest-main" className="flex flex-1 flex-col">
              <Welcome
                onDone={() => {
                  setWelcomed(true)
                  window.scrollTo({ top: 0 })
                }}
              />
            </main>
          ) : (
            <>
              <main id="guest-main" className="flex-1 pb-28">
                <Screen />
              </main>
              <div className="sticky bottom-0 z-30 mt-auto">
                {tab === 'menu' && <CartBar />}
                <TabBar tab={tab} setTab={ctx.setTab} />
              </div>
            </>
          )}
        </div>
      </div>
      <Toaster className="bottom-40 left-1/2 -translate-x-1/2" />
    </GuestContext.Provider>
  )
}

function TabBar({ tab, setTab }) {
  const { sessionId, table } = useGuest()
  const activeOrders = useStore((s) => Object.values(s.orders).filter((o) => o.sessionId === sessionId && orderStage(o) !== 'served'))
  const ready = activeOrders.some((o) => orderStage(o) === 'ready')
  const challenged = useStore((s) => s.games.challenges.some((c) => c.to === table && c.status === 'open'))
  return (
    <nav aria-label="Guest app" className="border-t border-line bg-white/95 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur">
      <ul className="grid grid-cols-5">
        {TABS.map(({ id, label, Icon }) => {
          const on = tab === id
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => setTab(id)}
                aria-current={on ? 'page' : undefined}
                className={`relative flex w-full flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-bold ${on ? 'text-tomato-700' : 'text-ink-500 hover:text-ink-900'}`}
              >
                <span className={`grid h-7 w-12 place-items-center rounded-full ${on ? 'bg-tomato-50' : ''}`}>
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                {label}
                {id === 'order' && activeOrders.length > 0 && (
                  <span className={`absolute top-1 right-[22%] size-2.5 rounded-full ring-2 ring-white ${ready ? 'bg-basil-500' : 'bg-tomato-500'}`}>
                    <span className="sr-only">{ready ? ' (food ready)' : ' (order in progress)'}</span>
                  </span>
                )}
                {id === 'play' && challenged && (
                  <span className="absolute top-1 right-[22%] size-2.5 rounded-full bg-plum-500 ring-2 ring-white">
                    <span className="sr-only"> (new challenge)</span>
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

/** Shown after staff clear the table this phone was sitting at. */
function VisitEnded({ table, onRestart }) {
  const name = useStore((s) => s.restaurant.name)
  return (
    <main className="grid min-h-dvh place-items-center bg-paper px-5 py-10">
      <div className="w-full max-w-sm text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-basil-50 text-3xl ring-1 ring-basil-200" aria-hidden="true">
          🙏
        </span>
        <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-ink-900">Thanks for dining with us</h1>
        <p className="mt-3 text-ink-500">
          {name} has cleared Table {table.slice(1)}. Your receipt and any points you earned are saved. See you next time!
        </p>
        <button type="button" onClick={onRestart} className="btn-primary mt-8 w-full">
          Start a new visit at Table {table.slice(1)}
        </button>
        <a href="/" className="mt-3 block text-sm font-bold text-ink-500 hover:text-ink-900">
          About EmberTable
        </a>
      </div>
    </main>
  )
}

function Centered({ children }) {
  return <div className="grid min-h-dvh place-items-center bg-paper text-sm font-bold text-ink-500">{children}</div>
}

/** Missing or unknown ?table= — ask the guest to scan the QR (demo: pick a table). */
function NoTable({ requested, tables }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-paper px-5 py-10">
      <div className="w-full max-w-sm text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-tomato-50 text-tomato-700 ring-1 ring-tomato-100">
          <QrCode className="size-8" aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-ink-900">Scan the code on your table</h1>
        <p className="mt-3 text-ink-500">
          {requested ? `We couldn't find table “${requested}”. ` : ''}Each table has its own QR code. Point your phone camera at it and the menu opens here, linked to your table.
        </p>
        <p className="eyebrow mt-8 justify-center">Demo: pick a table</p>
        <ul className="mt-3 grid grid-cols-4 gap-2">
          {tables.map((t) => (
            <li key={t}>
              <a href={`/app/guest?table=${t}`} className="mono block rounded-2xl bg-white py-3 text-sm font-bold text-ink-900 ring-1 ring-line hover:bg-tomato-50 hover:text-tomato-700">
                {t}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}
