// AI menu scan — talking to the scan server (Vite plugin in dev/preview, or the standalone
// server for the APK via VITE_MENU_AI_ENDPOINT). The AI key never reaches the app.
//
// If no endpoint is configured and the app is served without a scan server (static hosting,
// an APK built without VITE_MENU_AI_ENDPOINT), scans fall back to a built-in, clearly labelled
// demo so the flow still works end to end.

import { normalizeItems } from './normalize.js'
import { DEMO_PAGE, sampleMenuItems } from './demoMenus.js'

const DEFAULT_ENDPOINT = '/api/menu-scan'
const configured = String(import.meta.env?.VITE_MENU_AI_ENDPOINT ?? '').trim()
export const SCAN_ENDPOINT = (configured || DEFAULT_ENDPOINT).replace(/\/+$/, '')
export const STATUS_ENDPOINT = `${SCAN_ENDPOINT}/status`
export const REMOTE_ENDPOINT = !!configured
const MAX_BODY_CHARS = 10 * 1024 * 1024 - 8 * 1024
const TIMEOUT_MS = 3 * 60_000

/** A failure the app shows as-is. kind: offline | too_large | key | busy | photo | timeout | server */
export class ScanError extends Error {
  constructor(kind, message) {
    super(message)
    this.name = 'ScanError'
    this.kind = kind
  }
}

const offline = () => typeof navigator !== 'undefined' && navigator.onLine === false
const str = (v, max = 300) => (typeof v === 'string' ? v.slice(0, max) : '')

const BUILT_IN = { provider: 'demo', model: 'built-in', configured: false, builtIn: true, reachable: true }

async function readJson(res) {
  if (!String(res.headers.get('content-type') ?? '').includes('json')) return null
  try {
    return await res.json()
  } catch {
    return null
  }
}

function delay(ms, signal) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(resolve, ms)
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(t)
        reject(new DOMException('Cancelled', 'AbortError'))
      },
      { once: true },
    )
  })
}

/** → { provider: 'claude'|'custom'|'demo'|'unknown', model, configured, reachable, builtIn?, error? } */
export async function fetchScannerStatus({ signal } = {}) {
  let res
  try {
    res = await fetch(STATUS_ENDPOINT, { signal, headers: { Accept: 'application/json' }, cache: 'no-store' })
  } catch (err) {
    if (err?.name === 'AbortError') throw err
    return { provider: 'unknown', model: '', configured: false, reachable: false, error: offline() ? "You're offline." : `Can't reach the scan server at ${SCAN_ENDPOINT}.` }
  }
  const data = await readJson(res)
  if (res.ok && data && typeof data.provider === 'string') return { provider: data.provider, model: str(data.model, 80), configured: !!data.configured, reachable: true, builtIn: false }
  if (!REMOTE_ENDPOINT && (!data || res.status === 404)) return BUILT_IN
  return { provider: 'unknown', model: '', configured: false, reachable: false, error: str(data?.error) || `The scan server answered with error ${res.status}.` }
}

async function builtInScan(sample, signal) {
  await delay(1200, signal)
  return {
    items: normalizeItems(sample ? sampleMenuItems() : DEMO_PAGE.items),
    provider: 'demo',
    model: 'built-in',
    notes: sample
      ? 'Demo mode: these are the dishes printed on the sample menu photo.'
      : 'Demo mode: no scan server is running, so these are sample dishes — your photo was not read.',
  }
}

/**
 * Send compressed pages to the scanner. images: [{ data (base64, no prefix), mediaType }].
 * Resolves { items (app drafts), provider, model, notes }; rejects with ScanError (or AbortError).
 */
export async function requestScan({ images, sample = false, categories = [] }, { signal } = {}) {
  if (offline()) throw new ScanError('offline', "You're offline. Connect to Wi-Fi or mobile data, then tap Retry.")
  const body = JSON.stringify({ images, sample, categories })
  if (body.length > MAX_BODY_CHARS) throw new ScanError('too_large', 'These photos are too large to send together. Remove a page, or scan the pages one at a time.')

  const ctrl = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    ctrl.abort()
  }, TIMEOUT_MS)
  const onAbort = () => ctrl.abort()
  signal?.addEventListener('abort', onAbort, { once: true })

  try {
    let res
    try {
      res = await fetch(SCAN_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body, signal: ctrl.signal })
    } catch (err) {
      if (timedOut) throw new ScanError('timeout', 'The AI took too long to answer. Try again, or scan fewer pages at once.')
      if (err?.name === 'AbortError') throw err
      if (offline()) throw new ScanError('offline', "You're offline. Connect to Wi-Fi or mobile data, then tap Retry.")
      throw new ScanError('server', "Can't reach the menu scanner. Check your internet connection — or, if you run your own scan server, that it's switched on.")
    }
    const data = await readJson(res)
    if (res.ok && Array.isArray(data?.items)) {
      return { items: normalizeItems(data.items), provider: str(data.provider, 40) || 'custom', model: str(data.model, 80), notes: str(data.notes) }
    }
    if (!REMOTE_ENDPOINT && (!data || res.status === 404 || res.status === 405)) return await builtInScan(sample, ctrl.signal)

    const message = str(data?.error)
    if (res.status === 413 || data?.code === 'too_large') throw new ScanError('too_large', message || 'These photos are too large to send. Remove a page or retake it from a little further away.')
    if (data?.code === 'auth') throw new ScanError('key', message || 'The AI rejected the API key. Check the key in the server settings.')
    if (res.status === 429 || data?.code === 'rate') throw new ScanError('busy', message || 'The AI is busy right now. Wait a minute, then tap Retry.')
    if (res.status === 400 || res.status === 415) throw new ScanError('photo', message || "The scanner couldn't use this photo. Retake it and try again.")
    if (res.ok) throw new ScanError('server', "The scanner sent back something we couldn't read. Please try again.")
    throw new ScanError('server', message || `The menu scanner had a problem (error ${res.status}). Try again in a moment.`)
  } catch (err) {
    if (timedOut && err?.name === 'AbortError') throw new ScanError('timeout', 'The AI took too long to answer. Try again, or scan fewer pages at once.')
    throw err
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', onAbort)
  }
}
