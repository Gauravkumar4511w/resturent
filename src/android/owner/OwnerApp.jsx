// EmberTable for Android — the restaurant owner's app.
// Routes (hash): /o → PIN login (until unlocked) → /o/home
//   Tabs: /o/home · /o/orders · /o/tables · /o/menu · /o/more   (bottom nav on tab roots only)
//   Deeper: /o/tables/:id · /o/menu/dish/:id · /o/menu/new · /o/menu/categories · /o/menu/scan ·
//           /o/menu/scans · /o/payments · /o/analytics · /o/qr · /o/settings · /o/games
import { lazy, Suspense, useEffect } from 'react'
import { House, ReceiptText, LayoutGrid, BookOpenText, Ellipsis } from 'lucide-react'
import { BottomNav, Spinner } from '../ui/kit.jsx'
import { useDevice } from '../device.js'
import { useRoute, navigate } from '../ui/nav.js'
import { useStore } from '../store/store.js'
import { alertCounts } from './lib/alerts.js'
import { useOwnerAlerts } from './useOwnerAlerts.js'
import Login from './Login.jsx'
import Home from './home/Home.jsx'
import Orders from './orders/Orders.jsx'
import Tables from './tables/Tables.jsx'
import TableDetail from './tables/TableDetail.jsx'
import Payments from './payments/Payments.jsx'
import MenuManager from './menu/MenuManager.jsx'
import DishEditor from './menu/DishEditor.jsx'
import Categories from './menu/Categories.jsx'
import QrCodes from './qr/QrCodes.jsx'
import Analytics from './analytics/Analytics.jsx'
import More from './more/More.jsx'
import GamesSettings from './more/GamesSettings.jsx'
import Settings from './more/Settings.jsx'

const ScanFlow = lazy(() => import('../menu-scan/ScanFlow.jsx'))
const ScanHistory = lazy(() => import('../menu-scan/ScanHistory.jsx'))

const TABS = ['home', 'orders', 'tables', 'menu', 'more']
const KNOWN = [...TABS, 'payments', 'analytics', 'qr', 'settings', 'games']

function Loading() {
  return (
    <div className="grid flex-1 place-items-center">
      <Spinner className="size-7" />
    </div>
  )
}

export default function OwnerApp() {
  const me = useDevice()
  if (!me.ownerAuthed) return <Login />
  return <OwnerShell />
}

function OwnerShell() {
  useOwnerAlerts()
  const counts = useStore(alertCounts)
  const { parts } = useRoute()
  const [, tab = '', sub, id] = parts

  useEffect(() => {
    if (!KNOWN.includes(tab)) navigate('/o/home', { replace: true })
  }, [tab])

  const isRoot = TABS.includes(tab) && !sub
  let screen = null
  if (tab === 'home' || !tab) screen = <Home />
  else if (tab === 'orders') screen = <Orders />
  else if (tab === 'tables') screen = sub ? <TableDetail id={sub} /> : <Tables />
  else if (tab === 'menu') {
    if (sub === 'scan') screen = <ScanFlow />
    else if (sub === 'scans') screen = <ScanHistory />
    else if (sub === 'new') screen = <DishEditor key="new" />
    else if (sub === 'dish') screen = <DishEditor key={id} id={id} />
    else if (sub === 'categories') screen = <Categories />
    else screen = <MenuManager />
  } else if (tab === 'more') screen = <More />
  else if (tab === 'payments') screen = <Payments />
  else if (tab === 'analytics') screen = <Analytics />
  else if (tab === 'qr') screen = <QrCodes />
  else if (tab === 'settings') screen = <Settings />
  else if (tab === 'games') screen = <GamesSettings />
  else screen = <Home />

  const items = [
    { id: 'home', label: 'Home', icon: House, badge: counts.home },
    { id: 'orders', label: 'Orders', icon: ReceiptText, badge: counts.orders },
    { id: 'tables', label: 'Tables', icon: LayoutGrid, badge: counts.tables },
    { id: 'menu', label: 'Menu', icon: BookOpenText },
    { id: 'more', label: 'More', icon: Ellipsis },
  ]

  return (
    <>
      <Suspense fallback={<Loading />}>{screen}</Suspense>
      {(isRoot || !KNOWN.includes(tab)) && <BottomNav label="Owner" items={items} active={TABS.includes(tab) ? tab : 'home'} onChange={(t) => navigate(`/o/${t}`, { replace: true })} />}
    </>
  )
}
