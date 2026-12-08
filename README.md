# EmberTable — landing page (v2, light theme)

Marketing landing page for a dine-in restaurant platform, told from the **diner's side**:
scan the table QR, order from the browser, track the food, play while you wait, call a
waiter in one tap, split the bill and get a digital receipt.

Every feature section has a working, clickable demo. All restaurant data, figures and the
demo-request form are fictional and demo-only — nothing is sent anywhere.

The earlier dark design (v1) is kept in `archive/dark-v1/` for reference; it is not built.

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
| `REQUIREMENTS.md` | Every point of the brief, numbered (V, D1–D10, P, L) with the component that covers it |
| `src/index.css` | Light design tokens (paper / ink / tomato + saffron, basil, ocean, plum tints) and shared classes |
| `src/lib/tints.js` | Static Tailwind class sets per tint, so dynamic colours still compile |
| `src/components/ui.jsx` | Shared primitives: `FeatureSection`, `PhoneFrame`, `GuestAppBar`, `WindowFrame`, `Reveal`, … |
| `src/data/features.js` | The ten diner features (ids, numbers, icons, tints) used by the nav and overview |
| `src/data/menu.js`, `src/data/table.js` | Demo menu, combos, payment methods, loyalty rules, and the Table 5 dinner |
| `src/components/sections/` | Hero · FeatureOverview · QrOrdering · MenuBrowse · DishCustomize · OrderTracking · GuestWifi · Loyalty · MiniGames · WaiterCall · BillSplit · Receipt · ForRestaurants · FinalCTA |
