// EmberTable for Android — the app shell.
// One app, two roles: diners (scan the table QR → menu, order, games, waiter, bill) and the
// restaurant owner (orders, kitchen, tables, menu + AI menu scan, payments, analytics).
// Routes (hash): /welcome · /c/… customer · /o/… owner · /help/… manuals (both roles)

import { lazy, Suspense, useEffect } from 'react'
import { useDevice } from '../device.js'
import { useRoute, navigate } from '../ui/nav.js'
import { Snackbars, Spinner } from '../ui/kit.jsx'
import { useSimulator } from '../store/sim.js'
import RoleSelect from './RoleSelect.jsx'

const CustomerApp = lazy(() => import('../customer/CustomerApp.jsx'))
const OwnerApp = lazy(() => import('../owner/OwnerApp.jsx'))
const HelpCenter = lazy(() => import('../help/HelpCenter.jsx'))

function Loading() {
  return (
    <div className="grid flex-1 place-items-center">
      <Spinner className="size-7" />
    </div>
  )
}

export default function AndroidApp() {
  useSimulator()
  const me = useDevice()
  const { parts } = useRoute()
  const area = parts[0]

  // Keep the URL in step with the role: diners live under /c, owners under /o.
  useEffect(() => {
    if (area === 'help') return
    if (!me.role && area !== 'welcome') navigate('/welcome', { replace: true })
    else if (me.role === 'customer' && area !== 'c') navigate('/c', { replace: true })
    else if (me.role === 'owner' && area !== 'o') navigate('/o', { replace: true })
  }, [me.role, area])

  useEffect(() => {
    document.title = me.role === 'owner' ? 'EmberTable for restaurants' : 'EmberTable'
  }, [me.role])

  let view
  if (area === 'help') view = <HelpCenter />
  else if (!me.role) view = <RoleSelect />
  else if (me.role === 'customer') view = <CustomerApp />
  else view = <OwnerApp />

  return (
    <div className="android-app relative flex h-dvh flex-col overflow-hidden">
      <Suspense fallback={<Loading />}>{view}</Suspense>
      <Snackbars />
    </div>
  )
}
