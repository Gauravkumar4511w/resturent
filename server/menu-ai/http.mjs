// EmberTable — HTTP handler for the AI menu scanner, shared by the Vite plugin (dev + preview)
// and the standalone server (for the APK).
//
//   POST /api/menu-scan          { images: [{ data, mediaType }], sample?, categories? } → { items, provider, model, notes }
//   GET  /api/menu-scan/status   → { provider, model, configured }   (never the key)
//
// Errors are JSON { error, code } with a friendly message the app shows as-is.

import { extractMenu, resolveProvider, MenuAiError } from './extract.mjs'

export const SCAN_PATH = '/api/menu-scan'
export const STATUS_PATH = '/api/menu-scan/status'
export const MAX_IMAGES = 5
export const MAX_BODY_BYTES = 10 * 1024 * 1024
export const MEDIA_TYPES = ['image/jpeg', 'image/png', 'image/webp']

const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/

function send(res, status, body) {
  if (res.headersSent) return
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}

/** Read the request body, refusing anything over `limit` bytes (rejects with status 413). */
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const declared = Number(req.headers['content-length'])
    if (declared > limit) {
      reject(new MenuAiError('These photos are too large to send (10 MB max). Remove a page or retake it from a little further away.', { status: 413, code: 'too_large' }))
      req.resume()
      return
    }
    const chunks = []
    let size = 0
    req.on('data', (c) => {
      size += c.length
      if (size > limit) {
        reject(new MenuAiError('These photos are too large to send (10 MB max). Remove a page or retake it from a little further away.', { status: 413, code: 'too_large' }))
        req.removeAllListeners('data')
        req.resume()
        return
      }
      chunks.push(c)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

/** The first bytes of the decoded image must match its declared type. */
function looksLike(mediaType, data) {
  const head = Buffer.from(data.slice(0, 24), 'base64')
  if (mediaType === 'image/jpeg') return head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff
  if (mediaType === 'image/png') return head.subarray(0, 4).toString('latin1') === '\x89PNG'
  if (mediaType === 'image/webp') return head.subarray(0, 4).toString('latin1') === 'RIFF' && head.subarray(8, 12).toString('latin1') === 'WEBP'
  return false
}

const bad = (message) => new MenuAiError(message, { status: 400, code: 'bad_request' })

/** Validate a parsed body → { images, sample, categories } or throw a 400. */
export function validateScanRequest(body) {
  if (!body || typeof body !== 'object') throw bad('Send JSON: { "images": [{ "data": "<base64>", "mediaType": "image/jpeg" }] }.')
  const { images } = body
  if (!Array.isArray(images) || images.length === 0) throw bad('Add at least one photo of the menu.')
  if (images.length > MAX_IMAGES) throw bad(`Up to ${MAX_IMAGES} pages per scan — remove ${images.length - MAX_IMAGES} and try again.`)
  const clean = images.map((img, i) => {
    let data = typeof img?.data === 'string' ? img.data.replace(/\s+/g, '') : ''
    let mediaType = typeof img?.mediaType === 'string' ? img.mediaType.toLowerCase() : ''
    const prefixed = /^data:([\w/+.-]+);base64,/.exec(data)
    if (prefixed) {
      mediaType = mediaType || prefixed[1].toLowerCase()
      data = data.slice(prefixed[0].length)
    }
    if (mediaType === 'image/jpg') mediaType = 'image/jpeg'
    if (!MEDIA_TYPES.includes(mediaType)) throw bad(`Page ${i + 1} must be a JPEG, PNG or WebP photo.`)
    if (!data || data.length % 4 === 1 || !BASE64.test(data)) throw bad(`Page ${i + 1} isn't valid base64 image data.`)
    if (!looksLike(mediaType, data)) throw bad(`Page ${i + 1} doesn't look like a real ${mediaType.slice(6).toUpperCase()} image.`)
    return { data, mediaType }
  })
  const categories = Array.isArray(body.categories) ? body.categories.filter((c) => typeof c === 'string').map((c) => c.trim().slice(0, 40)).filter(Boolean).slice(0, 40) : []
  return { images: clean, sample: body.sample === true, categories }
}

/**
 * Connect-style middleware. `getEnv()` returns the env to read keys from (Vite's loadEnv result
 * or process.env). Options: { cors: '*' | 'https://origin' } adds CORS headers (standalone).
 */
export function createMenuScanHandler(getEnv, { cors = null, log = console } = {}) {
  return async function menuScanHandler(req, res, next) {
    const path = new URL(req.url ?? '/', 'http://localhost').pathname.replace(/\/+$/, '')
    if (path !== SCAN_PATH && path !== STATUS_PATH) return next?.()

    if (cors) {
      res.setHeader('Access-Control-Allow-Origin', cors)
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
      res.setHeader('Access-Control-Max-Age', '600')
      if (cors !== '*') res.setHeader('Vary', 'Origin')
    }
    if (req.method === 'OPTIONS') {
      res.statusCode = 204
      return res.end()
    }

    const env = getEnv()
    if (path === STATUS_PATH) {
      if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'Use GET.', code: 'method' })
      return send(res, 200, resolveProvider(env))
    }

    if (req.method !== 'POST') return send(res, 405, { error: 'Use POST with a JSON body.', code: 'method' })
    try {
      const type = String(req.headers['content-type'] ?? '')
      if (!type.includes('application/json')) throw new MenuAiError('Send the photos as JSON (Content-Type: application/json).', { status: 415, code: 'bad_request' })
      const raw = await readBody(req, MAX_BODY_BYTES)
      let body
      try {
        body = JSON.parse(raw)
      } catch {
        throw bad("The request body isn't valid JSON.")
      }
      const input = validateScanRequest(body)
      const result = await extractMenu(input, env)
      return send(res, 200, result)
    } catch (err) {
      if (err instanceof MenuAiError) {
        if (err.status >= 500) log.warn?.(`[menu-ai] ${err.code}: ${err.message}`)
        return send(res, err.status, { error: err.message, code: err.code })
      }
      log.error?.('[menu-ai] unexpected error', err)
      return send(res, 500, { error: 'The menu scanner hit a problem. Please try again.', code: 'internal' })
    }
  }
}
