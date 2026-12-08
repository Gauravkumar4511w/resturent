import { lazy, Suspense, useEffect } from 'react'
import Launcher from './Launcher.jsx'
import DemoBar from './ui/DemoBar.jsx'
import { useSimulator } from './store/sim.js'

// /app            launcher (pick a role, or a table QR)
// /app/guest      guest phone app   (?table=T5 — what the table QR encodes)
// /app/staff      staff floor & order console
// /app/kitchen    kitchen display system
// /app/manager    manager operations view
// Staff and kitchen set their own (live) titles; these are the static ones.
const TITLES = {
  '/app': 'EmberTable app · All views',
  '/app/guest': 'Spice Route Kitchen · Order from your table',
  '/app/manager': 'Manager view · EmberTable',
}

// Each role view is its own chunk: a phone only downloads the guest app,
// and a problem in one view can't take the others down.
const GuestApp = lazy(() => import('./guest/GuestApp.jsx'))
const StaffApp = lazy(() => import('./staff/StaffApp.jsx'))
const KitchenApp = lazy(() => import('./kitchen/KitchenApp.jsx'))
const ManagerApp = lazy(() => import('./manager/ManagerApp.jsx'))

const ROUTES = {
  '/app': Launcher,
  '/app/guest': GuestApp,
  '/app/staff': StaffApp,
  '/app/kitchen': KitchenApp,
  '/app/manager': ManagerApp,
}

export default function AppRoot() {
  useSimulator()
  const path = window.location.pathname.replace(/\/+$/, '') || '/app'
  const View = ROUTES[path] ?? Launcher
  useEffect(() => {
    if (TITLES[path]) document.title = TITLES[path]
  }, [path])
  return (
    <>
      <Suspense fallback={<div className="grid min-h-dvh place-items-center bg-paper text-sm font-bold text-ink-500">Loading…</div>}>
        <View />
      </Suspense>
      <DemoBar current={path} />
    </>
  )
}
