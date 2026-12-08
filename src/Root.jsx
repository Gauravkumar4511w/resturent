import { lazy, Suspense } from 'react'
import App from './App.jsx'

// Path-based split: the landing page lives at "/", the working app under "/app".
const AppRoot = lazy(() => import('./app/AppRoot.jsx'))

export default function Root() {
  const path = window.location.pathname
  if (path === '/app' || path.startsWith('/app/')) {
    return (
      <Suspense fallback={null}>
        <AppRoot />
      </Suspense>
    )
  }
  return <App />
}
