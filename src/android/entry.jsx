// Standalone entry for the Android build (android-app.html → dist-android/index.html → Capacitor).
// The web project serves the same app at /android/app via src/Root.jsx.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import AndroidApp from './app/AndroidApp.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AndroidApp />
  </StrictMode>,
)

// Inside the APK: the hardware back button / back gesture walks back through the app's screens
// (hash history), and leaves the app from a top-level screen.
if (window.Capacitor?.isNativePlatform?.()) {
  Promise.all([import('@capacitor/app'), import('./device.js'), import('./store/selectors.js'), import('./ui/nav.js')]).then(([{ App }, device, { parseTableCode }, { navigate }]) => {
    App.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack && history.state?.etDepth > 0) history.back()
      else App.exitApp()
    })
    // A table QR scanned with the phone's own camera opens the app here: sit the diner at that table.
    const openTable = (url) => {
      const table = parseTableCode(url)
      if (!table || device.getDevice().role === 'owner') return
      device.setDevice({ role: 'customer', onboarded: true, table, sessionId: null })
      navigate('/c', { replace: true })
    }
    App.getLaunchUrl().then((r) => r?.url && openTable(r.url))
    App.addListener('appUrlOpen', ({ url }) => openTable(url))
  })
}
