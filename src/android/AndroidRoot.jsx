// /android      desktop: the live showcase (phones side by side). Phones/narrow screens: the app.
//               (?showcase=1 forces the showcase, ?app=1 the app)
// /android/app  the app itself, full screen (what each showcase phone and the APK run).
import { lazy, Suspense, useSyncExternalStore } from 'react'

const AndroidApp = lazy(() => import('./app/AndroidApp.jsx'))
const Showcase = lazy(() => import('./showcase/Showcase.jsx'))

const subscribe = (cb) => {
  window.addEventListener('resize', cb)
  return () => window.removeEventListener('resize', cb)
}
const isWide = () => window.innerWidth >= 900

export default function AndroidRoot() {
  const wide = useSyncExternalStore(subscribe, isWide, isWide)
  const path = window.location.pathname.replace(/\/+$/, '')
  const q = new URLSearchParams(window.location.search)
  const appOnly = path === '/android/app' || q.has('app') || (!q.has('showcase') && !wide)
  return <Suspense fallback={<div className="min-h-dvh bg-canvas" />}>{appOnly ? <AndroidApp /> : <Showcase />}</Suspense>
}
