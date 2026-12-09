// AI menu scan — scanner status hook + plain-English description (demo vs connected).
import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchScannerStatus } from './api.js'

/** { status, checking, refresh() } — refresh resolves with the new status. */
export function useScannerStatus() {
  const [status, setStatus] = useState(null)
  const [checking, setChecking] = useState(true)
  const ctrl = useRef(null)

  // Ask the server; state is only set once the answer arrives.
  const run = useCallback((c) => {
    return fetchScannerStatus({ signal: c.signal })
      .then(
        (next) => {
          setStatus(next)
          return next
        },
        () => null,
      )
      .finally(() => {
        if (ctrl.current === c) setChecking(false)
      })
  }, [])

  // First check on mount (`checking` starts true, so nothing to set synchronously).
  useEffect(() => {
    const c = new AbortController()
    ctrl.current = c
    run(c)
    return () => c.abort()
  }, [run])

  const refresh = useCallback(() => {
    ctrl.current?.abort()
    const c = new AbortController()
    ctrl.current = c
    setChecking(true)
    return run(c)
  }, [run])

  return { status, checking, refresh }
}

/** status → { mode: 'checking'|'live'|'demo'|'problem', tint, title, detail, model } */
export function describeStatus(status) {
  if (!status) return { mode: 'checking', tint: 'neutral', title: 'Checking the AI…', detail: '', model: '' }
  if (!status.reachable) return { mode: 'problem', tint: 'tomato', title: 'Scanner unreachable', detail: status.error || 'The scan server did not answer.', model: '' }
  if (status.provider === 'claude') {
    return status.configured
      ? { mode: 'live', tint: 'basil', title: 'Connected — Claude', detail: 'Menu photos are read by Claude. You review every dish before it goes live.', model: status.model }
      : { mode: 'problem', tint: 'saffron', title: 'Claude chosen — key missing', detail: 'Claude is selected but ANTHROPIC_API_KEY is empty in .env.local.', model: status.model }
  }
  if (status.provider === 'custom') {
    return status.configured
      ? { mode: 'live', tint: 'basil', title: 'Connected — Custom API', detail: 'Menu photos are read by your own AI API.', model: status.model }
      : { mode: 'problem', tint: 'saffron', title: 'Custom API — endpoint missing', detail: 'Set MENU_AI_ENDPOINT in .env.local.', model: '' }
  }
  return {
    mode: 'demo',
    tint: 'saffron',
    title: 'Demo mode',
    detail: status.builtIn ? 'No scan server found, so scans return built-in sample dishes.' : 'No AI key yet, so scans return sample dishes. Add a key to read your real menu.',
    model: '',
  }
}

/** Who read a finished scan, for labels: "Demo results" / "Read by Claude". */
export function providerLabel(provider) {
  if (provider === 'claude') return 'Read by Claude'
  if (provider === 'custom') return 'Read by your AI API'
  if (provider === 'demo') return 'Demo results'
  return 'AI results'
}
