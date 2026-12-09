import { lazy, Suspense } from 'react'
import App from './App.jsx'

// Path-based split: the landing page lives at "/", the working app under "/app".
const AppRoot = lazy(() => import('./app/AppRoot.jsx'))
// EmberTable for Android (src/android): /android showcase, /android/app the app itself.
const AndroidRoot = lazy(() => import('./android/AndroidRoot.jsx'))

export default function Root() {
  const path = window.location.pathname
  if (path === '/android' || path.startsWith('/android/')) {
    return (
      <Suspense fallback={null}>
        <AndroidRoot />
      </Suspense>
    )
  }
  if (path === '/app' || path.startsWith('/app/')) {
    return (
      <Suspense fallback={null}>
        <AppRoot />
      </Suspense>
    )
  }
  return <App />
}
