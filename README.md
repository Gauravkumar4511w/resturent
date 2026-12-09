# EmberTable — landing page (v3, light "clay 3D")

Marketing landing page for a dine-in restaurant platform, told from the **diner's side**:
scan the table QR, order from the browser, track the food, play while you wait, call a
waiter in one tap, split the bill and get a digital receipt.

Every feature section has a working, clickable demo. All restaurant data, figures and the
demo-request form are fictional and demo-only — nothing is sent anywhere.

v3 is a full light redesign with 3D: a WebGL clay hero (three.js, procedural models — no model
files), a 3D centrepiece for each of the dinner's three acts, demos on phones and screens with real
CSS 3D depth that lean toward the pointer, and scroll-driven 3D entrances. three.js is lazy-loaded,
renders only on screen, and falls back to still frames under `prefers-reduced-motion`.

Earlier designs are kept for reference and are not built: v2 (light, flat) in `archive/light-v2/`,
v1 (dark) in `archive/dark-v1/`.

## The app (`/app`)

The working product lives under `/app` in the same Vite project:

| URL | View |
|-----|------|
| `/app` | Launcher: every table's QR plus links to each role |
| `/app/guest?table=T5` | Guest phone web app (what the table QR encodes) |
| `/app/staff` | Staff floor & order console |
| `/app/kitchen` | Kitchen display system (`?station=Tandoor` for one station) |
| `/app/manager` | Manager operations view |

All views share one store (`src/app/store/`) that syncs instantly across browser tabs, standing
in for Express + MongoDB + Socket.IO (see `src/app/store/README.md`). Open the guest app and the
staff console side by side to watch an order, a waiter call or a payment move between them.
The **Demo** button on every app page switches views, toggles the autopilot (simulated staff and
kitchen), changes the kitchen speed and resets the demo. `APP-REQUIREMENTS.md` maps every point
to the screen that covers it.

## The Android app (`/android`)

**EmberTable for Android** — one app for diners and restaurant owners, in the same clay light theme.
Diners: scan the table QR → menu, live order tracking, 5 multiplayer table games (with your table or
table vs table), one-tap waiter, rewards, split & pay, receipt and rating. Owners: orders & kitchen,
tables & requests, payments, menu manager with **AI menu scan** (photograph the printed menu → review →
live), table QR codes, analytics, games and restaurant settings. Manuals for both are inside the app
(top-bar **?**) and in `docs/`.

| URL | View |
|-----|------|
| `/android` | Desktop showcase: several Android phones side by side, each an independent copy of the app |
| `/android/app` | The app full screen (what a phone and the APK run). Demo owner PIN **2026** |

Code in `src/android/` (contract: `src/android/README.md`), native project in `android/`, AI menu-scan
server in `server/menu-ai/`. Build the APK and connect the AI key: see `ANDROID.md`.
`npm run test:android` runs the store, game and manual tests.

## Run

```
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run lint     # oxlint
```

## Map

| Path | What |
|------|------|
| `REQUIREMENTS.md` | Every point (V, T, D1–D10, P, L) numbered, with the file that covers it, plus the v3 design system in one page |
| `src/index.css` | v2 tokens (still used by `/app`) and, at the end, the v3 block: Geist + Instrument Serif, clay shadows, tactile buttons, stages, scroll-driven 3D |
| `src/landing/App.jsx` | Page order: hero → overview → Act I Order → Act II Wait → Act III Settle → for restaurants → demo |
| `src/landing/ui/` | `primitives.jsx` (FeatureBlock, Stage, Phone3D, WindowFrame3D, Tilt/Depth, FloatCard…), `tints.js`, `Scene3D.jsx` (lazy WebGL) |
| `src/landing/three/` | WebGL engine (`ThreeCanvas.jsx`, `engine.js`), the clay model kit (`kit.js`), canvas textures, `showcase.js`, scenes |
| `src/landing/sections/` | Nav · Hero · overview · ActIntro · restaurants · demo · Footer |
| `src/landing/features/` | The ten diner demos: qr · menu · customize · tracking · wifi · rewards · games · service · pay · receipt |
| `src/data/` | Shared demo data (menu, Table 5's dinner, the ten features) — also used by `/app` |
