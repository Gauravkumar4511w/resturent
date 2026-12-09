// EmberTable for Android — the diner (customer) app shell.
//   /c → join the table (scan QR / type / pick) when there's no session, else the menu
//   tabs: /c/menu · /c/order · /c/play (games/PlayHub.jsx) · /c/rewards · /c/bill
//   /c/table → my table & profile
// The shell owns the bottom navigation, the "Call waiter" FAB + sheet, the cart bar + sheet and
// the game-invite banner; every screen renders its own AppBar + Screen.

import { lazy, Suspense, useEffect, useState } from 'react'
import { BellRing, ClipboardList, Gamepad2, Gift, Loader2, ReceiptText, UtensilsCrossed } from 'lucide-react'
import { incomingChallenges, joinableRooms } from '../store/games.js'
import { sessionBill, sessionOrders } from '../store/selectors.js'
import { navigate, useRoute } from '../ui/nav.js'
import { BottomNav, Fab } from '../ui/kit.jsx'
import GameInvites from '../games/hub/GameInvites.jsx'
import { OPEN_WAITER_EVENT, useCustomerSession } from './session.js'
import { useAutoJoin } from './useAutoJoin.js'
import { OPEN_CART_EVENT, useCart } from './cart/useCart.js'
import { CartBar } from './cart/CartBar.jsx'
import CartSheet from './cart/CartSheet.jsx'
import JoinScreen from './join/JoinScreen.jsx'
import { Joining, TableClosed } from './join/TableClosed.jsx'
import MenuScreen from './menu/MenuScreen.jsx'
import OrderScreen from './order/OrderScreen.jsx'
import RewardsScreen from './rewards/RewardsScreen.jsx'
import BillScreen from './bill/BillScreen.jsx'
import TableScreen from './table/TableScreen.jsx'
import WaiterSheet from './waiter/WaiterSheet.jsx'
import { fabState, openOf, tableRequests } from './waiter/requests.js'

const PlayHub = lazy(() => import('../games/PlayHub.jsx'))

const TABS = [
  { id: 'menu', label: 'Menu', icon: UtensilsCrossed },
  { id: 'order', label: 'Order', icon: ClipboardList },
  { id: 'play', label: 'Play', icon: Gamepad2 },
  { id: 'rewards', label: 'Rewards', icon: Gift },
  { id: 'bill', label: 'Bill', icon: ReceiptText },
]
const TAB_IDS = TABS.map((t) => t.id)
const ROUTES = [...TAB_IDS, 'table']
const CART_BAR_TABS = ['menu', 'order', 'rewards']

function Loading() {
  return (
    <div className="grid flex-1 place-items-center">
      <Loader2 className="size-7 animate-spin text-tomato-600" aria-label="Loading" />
    </div>
  )
}

export default function CustomerApp() {
  const c = useCustomerSession()
  const { s, me, table, session } = c
  const { parts, query } = useRoute()
  const sub = parts[1] ?? null
  const joining = useAutoJoin(c)
  const cart = useCart()
  const [waiterOpen, setWaiterOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)

  // openWaiter() (customer/session.js) and openCart() can be called from anywhere.
  useEffect(() => {
    const w = () => setWaiterOpen(true)
    const k = () => setCartOpen(true)
    window.addEventListener(OPEN_WAITER_EVENT, w)
    window.addEventListener(OPEN_CART_EVENT, k)
    return () => {
      window.removeEventListener(OPEN_WAITER_EVENT, w)
      window.removeEventListener(OPEN_CART_EVENT, k)
    }
  }, [])

  // Keep the URL honest: no session → /c/join; session → a real screen (default the menu).
  const hasSession = !!session
  useEffect(() => {
    if (hasSession) {
      if (!sub || !ROUTES.includes(sub)) navigate('/c/menu', { replace: true })
    } else if (!joining && !c.closed && sub && sub !== 'join') {
      navigate(`/c/join${query.table ? `?table=${encodeURIComponent(query.table)}` : ''}`, { replace: true })
    }
  }, [hasSession, sub, joining, c.closed, query.table])

  if (!session) {
    if (c.closed) return <TableClosed c={c} />
    if (joining) return <Joining table={table} name={s.restaurant.name} />
    return <JoinScreen c={c} />
  }

  const inRoom = sub === 'play' && parts[2] === 'room'
  const showNav = parts.length === 2 && TAB_IDS.includes(sub)
  const showCartBar = showNav && CART_BAR_TABS.includes(sub) && cart.lines.length > 0
  const fabBottom = !showNav ? 24 : showCartBar ? 152 : 88

  // Badges: unserved orders · challenges + lobbies waiting for me · bill ready to pay.
  const orders = sessionOrders(s, session.id)
  const unserved = orders.filter((o) => !o.servedAt).length
  const playCount = incomingChallenges(s, table).length + joinableRooms(s, table, me.guestId).length
  const billDot = orders.length > 0 && unserved === 0 && sessionBill(s, session.id).remaining > 0
  const badges = { order: unserved, play: playCount, bill: billDot }
  const navItems = TABS.map((t) => ({ ...t, badge: badges[t.id] || undefined }))
  const fab = fabState(openOf(tableRequests(s, session.id)))

  let screen
  if (sub === 'order') screen = <OrderScreen c={c} />
  else if (sub === 'play')
    screen = (
      <Suspense fallback={<Loading />}>
        <PlayHub />
      </Suspense>
    )
  else if (sub === 'rewards') screen = <RewardsScreen c={c} />
  else if (sub === 'bill') screen = <BillScreen c={c} />
  else if (sub === 'table') screen = <TableScreen c={c} />
  else screen = <MenuScreen c={c} />

  return (
    <>
      {screen}
      {showCartBar && <CartBar onOpen={() => setCartOpen(true)} />}
      {!inRoom && <Fab icon={BellRing} label={fab.label} pulse={fab.busy} onClick={() => setWaiterOpen(true)} aria-haspopup="dialog" style={{ bottom: fabBottom }} />}
      {showNav && (
        <BottomNav
          label="Diner"
          items={navItems}
          active={sub}
          onChange={(id) => {
            if (id === sub) document.querySelector('[data-scroll-root]')?.scrollTo({ top: 0, behavior: 'smooth' })
            else navigate(`/c/${id}`)
          }}
        />
      )}
      {waiterOpen && <WaiterSheet c={c} open onClose={() => setWaiterOpen(false)} />}
      <CartSheet c={c} open={cartOpen} onClose={() => setCartOpen(false)} />
      <GameInvites />
    </>
  )
}
