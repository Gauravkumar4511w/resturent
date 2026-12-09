# EmberTable for Android

The Android app for EmberTable — one app for **diners** (scan the table QR → menu, live order
tracking, 5 multiplayer table games, one-tap waiter, rewards, split & pay, receipt) and **restaurant
owners** (orders & kitchen, tables & requests, payments, menu manager with **AI menu scan**,
analytics, games and restaurant settings). Same light “clay” design as the landing page.

Code: `src/android/` (contract and folder map in `src/android/README.md`).
Manuals: in the app (top-bar **?** on every main screen) and as Markdown in `docs/`.

## Try it in the browser

```bash
npm install
npm run dev
```

- **http://localhost:5173/android** — live showcase: several Android phones side by side (diners at
  Table 5 and Table 3, and the owner). Each phone is an independent copy of the app; they share one
  restaurant, so an order, a waiter call, a game invite or a menu change on one phone shows up on
  the others instantly. Pick a layout on the left (Full demo · Diner + owner · Same table · Table vs
  table), use **Reset demo** to start over.
- **http://localhost:5173/android/app** — the app full screen (open it on your phone on the same
  Wi-Fi with `npm run dev -- --host`). Demo owner PIN: **2026**.

## Build the Android app (APK)

The native project is in `android/` (Capacitor 9, minSdk 26). You need Android Studio (it brings
the JDK and Android SDK).

```bash
npm run android:sync     # builds the app into dist-android/ and copies it into android/
npm run android:open     # opens android/ in Android Studio
```

In Android Studio: **Run ▶** on a device/emulator, or **Build → Build App Bundle(s) / APK(s) →
Build APK(s)**. From a terminal with the SDK installed: `cd android && ./gradlew assembleDebug`
→ `android/app/build/outputs/apk/debug/app-debug.apk`.

Included: EmberTable launcher icon and splash, camera permission (QR scan + menu photos), hardware
back button walks back through screens, vibration for haptics.

### Table QR codes open the app

Table codes encode `https://embertable.app/t/<restaurant>/<table>`. The app registers that link
(Android App Link in `android/app/src/main/AndroidManifest.xml`), so a guest who scans a table code
with the phone's normal camera lands straight in the app at that table. For Android to trust the
link, host `/.well-known/assetlinks.json` on your domain with your app's signing-key fingerprint
(Android Studio → Tools → App Links Assistant generates it). Change the domain in the manifest and in
`tableQrUrl()` (`src/android/store/selectors.js`) if you use your own.

### AI menu scan in the APK

The AI key never ships inside the app. Run the small menu-scan server somewhere the phones can
reach and point the build at it:

```bash
node --env-file=.env.local server/menu-ai/standalone.mjs        # http://<host>:8787
VITE_MENU_AI_ENDPOINT=https://<host>/api/menu-scan npm run android:sync
```

Without a key the scanner runs in clearly labelled demo mode. Setup details:
`server/menu-ai/README.md`.

## Demo vs production

Everything runs on the phone for the demo: the restaurant state lives in local storage and the
“kitchen autopilot” simulates staff (toggle it in the showcase or Owner → Settings). In production
the store’s actions map to API calls and the cross-phone sync to a realtime channel (Socket.IO) —
see `src/android/store/` (every action names the event it stands for). Payments are simulated;
nothing is charged or emailed.
