// Tiny hash router. Routes are hash paths so the Android hardware back button (Capacitor's
// WebView history) and the browser back button both work with zero plugins:
//   #/c/menu  #/c/play/room/R3  #/o/menu/scan?scan=SC2  #/help/owner
//
// const { path, parts, query } = useRoute()
// navigate('/c/order')            push
// navigate('/c/menu', { replace: true })
// goBack('/c/menu')               back if we pushed something, else replace with the fallback

import { useSyncExternalStore } from 'react'

function parse() {
  const raw = (typeof window !== 'undefined' ? window.location.hash : '').replace(/^#/, '') || '/'
  const [p, q = ''] = raw.split('?')
  const path = p.startsWith('/') ? p : `/${p}`
  return { path, parts: path.split('/').filter(Boolean), query: Object.fromEntries(new URLSearchParams(q)) }
}

let current = parse()
const listeners = new Set()
function refresh() {
  const next = parse()
  if (next.path === current.path && JSON.stringify(next.query) === JSON.stringify(current.query)) return
  current = next
  listeners.forEach((l) => l())
}

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', refresh)
  window.addEventListener('popstate', refresh)
}

const depth = () => (typeof history !== 'undefined' && history.state && history.state.etDepth) || 0

export function navigate(to, { replace = false } = {}) {
  const url = `${window.location.pathname}${window.location.search}#${to}`
  if (replace) history.replaceState({ etDepth: depth() }, '', url)
  else history.pushState({ etDepth: depth() + 1 }, '', url)
  refresh()
  // Each new screen starts at the top.
  if (!replace) requestAnimationFrame(() => document.querySelector('[data-scroll-root]')?.scrollTo({ top: 0 }))
}

/** Back one screen if this app pushed one; otherwise go to `fallback` (replacing). */
export function goBack(fallback = '/') {
  if (depth() > 0) history.back()
  else navigate(fallback, { replace: true })
}

function subscribe(l) {
  listeners.add(l)
  return () => listeners.delete(l)
}
const get = () => current

export function useRoute() {
  return useSyncExternalStore(subscribe, get, get)
}
