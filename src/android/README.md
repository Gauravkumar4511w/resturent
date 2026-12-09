# EmberTable for Android — build contract

The Android app for EmberTable (dine-in ordering, games, waiter calls and payments, plus the
restaurant owner's side). React 19 + Tailwind v4 + lucide-react, same "clay 3D" light theme as the
landing page (`src/landing`). It runs:

- **`/android`** (desktop) — a live showcase: several Pixel-style phones side by side, each an
  independent copy of the app (`/android/app?device=…`) sharing one restaurant.
- **`/android/app`** — the app full screen (what each phone, a real phone and the APK run).

## The product (do not drop any of this)

**Diner (customer) app** — the four headline features first:
1. **Scan the table QR → the restaurant menu opens** (camera scan, or type the table code, or pick).
2. **Games at the table** — 5 multiplayer games; play with your table partners, OR team up and
   compete against other tables (challenges, table leaderboard).
3. **One tap → the waiter comes** (+ quick requests: water, napkins, bill, cutlery; live status
   Sent → Seen → Done).
4. **Live order status** (Ordered → Cooking → Ready → Served, countdown, per-item status).

Also: menu search + categories, dish details (allergens, spice level, Half/Full portion, combos,
veg mark, sold-out), cart (qty, notes) → place order; guest WiFi with one-tap copy; loyalty rewards
(join with phone, earn 1 pt / ₹10, redeem a free item); bill (itemised, split full / equally / by
item, tip presets, pay with UPI, Google Pay, Card, Cash, Bank transfer — cash & bank wait for staff);
emailed receipt + one-tap star rating; help manual.

**Owner app** — dashboard (live KPIs, alerts, activity feed), orders & kitchen (new → send to
kitchen → cooking by station → ready → served), tables (floor map, guest requests ack/resolve,
table detail, close table, printable table QR codes), payments (confirm cash / bank), menu manager
(add / edit / delete dishes, sold-out toggle, categories), **AI menu scan** (photograph the printed
menu → AI extracts dishes → review → publish to the live menu), analytics, games settings,
restaurant settings (name, WiFi, tables), demo controls, help manual.

## Folder ownership — edit ONLY your own folder

| Path | Owner |
|---|---|
| `store/` (store.js, seed.js, selectors.js, actions.js, sim.js) | foundation — read-only for everyone |
| `store/games.js` | foundation + **games-hub** agent may extend |
| `ui/` (kit.jsx, tints.js, nav.js, hooks.js, toast.js) | foundation — read-only |
| `device.js`, `customer/session.js`, `app/`, `showcase/`, `AndroidRoot.jsx` | foundation — read-only |
| `customer/` (except session.js) | **customer** agent |
| `owner/` | **owner** agent |
| `menu-scan/`, `server/menu-ai/` (repo root), `vite.config.js` (plugin line only) | **AI menu scan** agent |
| `games/quiz/Board.jsx`, `games/tap/`, `games/emoji/` | **games A** agent |
| `games/memory/`, `games/boxes/`, `games/PlayHub.jsx`, `games/hub/` | **games-hub (B)** agent |
| `help/`, `docs/` (repo root) | **manuals** agent |

Need a shared helper? Put it in your own folder. Found a real bug in a foundation file? Don't
edit it — describe it in your final report. Need a new store action? Write it in your folder
using `update()` from `store/store.js` (see actions.js for the pattern: mutate the draft, `logEvent`).

## Routing (hash; `ui/nav.js`)

`navigate(path, { replace })`, `goBack(fallback)`, `useRoute()` → `{ path, parts, query }`.
Hash routes make the Android back button work in the APK with no plugins.

| Route | Rendered by |
|---|---|
| `/welcome` | `app/RoleSelect.jsx` (role picker) |
| `/c`, `/c/join`, `/c/menu`, `/c/order`, `/c/rewards`, `/c/bill`, `/c/table`, … | `customer/CustomerApp.jsx` |
| `/c/play` and everything under it (`/c/play/room/R3`) | `games/PlayHub.jsx` (CustomerApp renders it) |
| `/o`, `/o/home`, `/o/orders`, `/o/tables`, `/o/tables/T5`, `/o/menu`, `/o/menu/dish/:id`, `/o/menu/new`, `/o/payments`, `/o/analytics`, `/o/qr`, `/o/settings`, `/o/games`, `/o/more` | `owner/OwnerApp.jsx` |
| `/o/menu/scan` | `menu-scan/ScanFlow.jsx` (OwnerApp renders it) |
| `/o/menu/scans` | `menu-scan/ScanHistory.jsx` (OwnerApp renders it) |
| (card inside `/o/settings`) | `menu-scan/ScannerSettings.jsx` |
| `/help`, `/help/customer…`, `/help/owner…` | `help/HelpCenter.jsx` (both roles; top-bar “?” opens it) |

Customer tabs (bottom nav): **Menu · Order · Play · Rewards · Bill**; a “Call waiter” FAB on every
customer screen except the join flow and a game in progress (there, call `openWaiter()` from
`customer/session.js`). Owner tabs: **Home · Orders · Tables · Menu · More**.
Bottom nav shows on tab roots only; deeper screens get an AppBar with a back arrow (`goBack(parent)`).

## Data

- `useStore(selector?)` re-renders on any change; every phone sees changes instantly (localStorage +
  `storage` event). Write only through actions (`store/actions.js`, `store/games.js`).
- `useDevice()` / `setDevice(patch)` — THIS phone's prefs: `role`, `guestId`, `name`, `table`,
  `sessionId`, `memberId`, `email`, `ownerAuthed`.
- `useCustomerSession()` (customer/session.js) → `{ me, s, table, session, guest, player, closed }`.
- Selectors (`store/selectors.js`): `formatINR`, `menuItems`, `searchMenu`, `dishById`, `comboById`,
  `orderStage`, `orderRemainingMs`, `mmss`, `sessionBill`, `sessionOrders`, `nextOrder`, `tableView`,
  `allTables`, `TABLE_STATUS`, `stationTickets`, `newOrders`, `readyOrders`, `openRequests`,
  `pendingPayments`, `todayKpis`, `tableLeaderboard`, `tablePlayers`, `parseTableCode`, `tableQrUrl`,
  `tableLabel`, `PAYMENT_METHODS`, `TIP_PRESETS`, `LOYALTY`, `REQUEST_TYPES`, `ALLERGENS`,
  `SPICE_LEVELS`, `portionPrice`, `fmtTime`, `ago`, `elapsedMs`, `findDishByName`, `dishKey`.
- Menu is in the state: `s.menu.categories`, `s.menu.items[id]` (`name, category, price, desc, veg,
  allergens[], spicy, halfOk, station, minutes, emoji, popular, available, archived, source`),
  `s.menu.combos`. Hide `archived`; show `available:false` as “Sold out” (not orderable).
- Demo: `s.settings.autopilot` (simulated staff/kitchen), `s.settings.speed` (15 = fast kitchen).
  Owner PIN `s.owner.pin` = **2026** (show it as a demo hint on the login screen).

## Design rules

- Use the kit: `ui/kit.jsx` (`Screen, AppBar, BottomNav, Fab, Button, IconButton, Chip, Pill,
  Switch, Segmented, Tabs, Stepper, TextField, Card, ListItem, Tile, SectionTitle, Stat,
  ProgressBar, Avatar, EmptyState, VegMark, Spinner, Sheet, Dialog, Snackbars`) and the tint maps in
  `ui/tints.js` (`PILL, TILE, WASH, DOT, TEXT, TINT3, cx, tintFor`). `toast()` from `ui/toast.js`.
  `useNow(ms)` / `haptic()` from `ui/hooks.js`.
- Theme: canvas ground, white clay cards (`.clay` / `Card`), Geist; headings extrabold with tight
  tracking and an italic serif accent word (`<em className="accent text-tomato-700">…</em>`);
  tomato = primary, saffron / basil / ocean / plum tints for secondary meaning. Tactile clay buttons.
  Android/Material 3 structure (top app bar, nav bar, FAB, bottom sheets, snackbars).
- Tailwind v4 only sees full class strings — never build class names dynamically.
  Only these ink shades exist: 900, 800, 700, 500, 400, 300 (no ink-600).
- Phone widths 360–412 px; screens scroll inside `Screen` (it already pads for the nav bar + FAB).
- Accessible: real buttons, labels on icon buttons, `aria-live` for status changes, focus visible,
  ≥ 44 px touch targets, AA contrast. Emoji are decorative (`aria-hidden`).
- Plain, friendly English a first-time diner understands. Indian rupees via `formatINR`.

## Checks before you finish

From the repo root `resturent/`: `npx oxlint src/android` (no warnings in your files),
`npx vite build` (must pass), `npm run test:android` (must pass; add `*.test.js` for pure logic).
Do NOT start dev servers or use the browser tools — the lead tests everything in the browser after
all agents finish. Don't commit.
