// Build for the Android app (Capacitor): `npm run build:android` → dist-android/index.html.
// Only the Android app is bundled (no landing page, no web app). Set VITE_MENU_AI_ENDPOINT to
// your menu-scan server (server/menu-ai/standalone.mjs) so AI menu scanning works in the APK.
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { existsSync, renameSync } from 'node:fs'
import { join } from 'node:path'

/** Serve android-app.html as index.html in the output (Capacitor loads index.html). */
function androidIndex() {
  return {
    name: 'embertable-android-index',
    apply: 'build',
    writeBundle(options) {
      const from = join(options.dir, 'android-app.html')
      if (existsSync(from)) renameSync(from, join(options.dir, 'index.html'))
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), androidIndex()],
  base: './',
  build: {
    outDir: 'dist-android',
    emptyOutDir: true,
    rollupOptions: { input: 'android-app.html' },
  },
})
