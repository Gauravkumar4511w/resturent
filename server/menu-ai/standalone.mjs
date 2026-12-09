#!/usr/bin/env node
// EmberTable — standalone AI menu scan server (for the Android APK, which has no Vite server).
//
//   node --env-file=.env.local server/menu-ai/standalone.mjs
//
// Serves POST /api/menu-scan and GET /api/menu-scan/status on PORT (default 8787) with CORS.
// Build the APK with VITE_MENU_AI_ENDPOINT=https://your-server/api/menu-scan to use it.
// Env: ANTHROPIC_API_KEY | MENU_AI_PROVIDER, MENU_AI_MODEL, MENU_AI_ENDPOINT, MENU_AI_KEY,
//      MENU_AI_ALLOW_ORIGIN (default *), PORT, HOST (default 0.0.0.0).

import { createServer } from 'node:http'
import { createMenuScanHandler } from './http.mjs'
import { resolveProvider } from './extract.mjs'

const port = Number(process.env.PORT) || 8787
const host = process.env.HOST || '0.0.0.0'
const handler = createMenuScanHandler(() => process.env, { cors: process.env.MENU_AI_ALLOW_ORIGIN || '*' })

const server = createServer((req, res) => {
  handler(req, res, () => {
    res.statusCode = req.url === '/' ? 200 : 404
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.end(req.url === '/' ? 'EmberTable menu AI server. POST /api/menu-scan · GET /api/menu-scan/status\n' : 'Not found\n')
  })
})

server.requestTimeout = 5 * 60_000
server.listen(port, host, () => {
  const { provider, model, configured } = resolveProvider(process.env)
  const mode = provider === 'demo' ? 'demo mode (no AI key set)' : `${provider} · ${model}${configured ? '' : ' · NOT configured'}`
  console.log(`EmberTable menu AI listening on http://${host === '0.0.0.0' ? 'localhost' : host}:${port}  —  ${mode}`)
})

for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => server.close(() => process.exit(0)))
