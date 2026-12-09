// EmberTable — Vite plugin that serves the AI menu scanner from the dev server AND `vite preview`:
//   POST /api/menu-scan   ·   GET /api/menu-scan/status
//
// Keys are read server-side with loadEnv(mode, cwd, '') — so ANTHROPIC_API_KEY / MENU_AI_* in
// .env.local reach this middleware only. They are not VITE_-prefixed, so Vite never puts them
// in the client bundle.

import { loadEnv } from 'vite'
import { createMenuScanHandler } from './http.mjs'
import { resolveProvider } from './extract.mjs'

export default function menuAiPlugin() {
  let env = {}
  const handler = createMenuScanHandler(() => env)
  const announce = (logger) => {
    const { provider, model, configured } = resolveProvider(env)
    const label = provider === 'demo' ? 'demo mode (no AI key set)' : `${provider} · ${model}${configured ? '' : ' · not configured'}`
    logger?.info?.(`  ➜  AI menu scan: ${label}`)
  }
  return {
    name: 'embertable-menu-ai',
    configResolved(config) {
      env = loadEnv(config.mode, process.cwd(), '')
    },
    configureServer(server) {
      server.middlewares.use(handler)
      server.httpServer?.once('listening', () => announce(server.config.logger))
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler)
      server.httpServer?.once('listening', () => announce(server.config.logger))
    },
  }
}
