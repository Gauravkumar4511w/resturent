# EmberTable app — requirements checklist

The working app (not the landing page). Light theme, same design system as the landing page.
Covers the ten diner features plus every staff / kitchen / manager / tech point from the
original brief. Each ID names the component that must visibly and interactively cover it.

Routes (one Vite app, path-based):
`/app` launcher · `/app/guest?table=T5` guest · `/app/staff` staff console · `/app/kitchen` KDS · `/app/manager` manager.
All views share one store (`src/app/store/`) that syncs instantly across browser tabs — open
the guest app and the staff console side by side and every tap shows up on the other.

| ID | Requirement | Owner |
|----|-------------|-------|
| **Guest — G1 Table QR ordering without app install** |||
| G1.1 | Opening `/app/guest?table=T5` (what the table QR encodes) joins Table 5 — no install, no login | GuestApp (shell) + Welcome |
| G1.2 | Welcome screen confirms restaurant + table number; optional name for the table | Welcome |
| G1.3 | Unknown / missing table shows a friendly "scan the code on your table" screen with a table picker | GuestApp (shell) |
| G1.4 | Several phones (tabs) on the same table join the same table session | store + Welcome |
| **Guest — G2 Menu search & categories** |||
| G2.1 | Search dishes by name (live filter, empty state, clear) | MenuScreen |
| G2.2 | Category tabs: Starters, Mains, Breads, Drinks, Desserts (+ Combos) | MenuScreen |
| **Guest — G3 Dish customization & info** |||
| G3.1 | Allergen warnings (Dairy, Nuts, …) on dish rows and in the dish sheet | MenuScreen / DishSheet |
| G3.2 | Spice level choice | DishSheet |
| G3.3 | Portion Half / Full with price update | DishSheet |
| G3.4 | Combo deals can be added | MenuScreen / DishSheet |
| G3.5 | Cart: review, edit qty, remove, notes; place order → goes live to staff | CartBar / CartSheet |
| **Guest — G4 Live order tracking** |||
| G4.1 | Stage bar Ordered → Cooking → Ready (→ Served) driven by real staff/kitchen actions | OrderScreen |
| G4.2 | Estimated-time countdown; per-item status; multiple orders per table | OrderScreen |
| **Guest — G5 Guest WiFi** |||
| G5.1 | WiFi name + password inside the order screen | OrderScreen |
| G5.2 | One-tap copy with confirmation | OrderScreen |
| **Guest — G6 Loyalty** |||
| G6.1 | Join rewards (phone number, demo) and see balance | RewardsScreen |
| G6.2 | Earn points when paying (1 pt per ₹10) | store (pay) + RewardsScreen + BillScreen |
| G6.3 | Progress to rewards / free items; redeem → reward added to cart | RewardsScreen |
| **Guest — G7 While-you-wait mini-games** |||
| G7.1 | At least two playable games | PlayScreen |
| G7.2 | Same-table scoreboard (other phones at the table + companions) live | PlayScreen |
| G7.3 | Table-vs-table leaderboard + challenges from other tables | PlayScreen |
| G7.4 | Shows the food countdown while playing | PlayScreen |
| **Guest — G8 Waiter call & quick requests** |||
| G8.1 | One-tap call waiter from anywhere in the guest app | ServiceButton |
| G8.2 | Quick requests: Water, Napkins, Bill (+ Cutlery) | ServiceButton |
| G8.3 | Live status: Sent → Seen by staff → Done, driven by staff console | ServiceButton |
| **Guest — G9 Bill splitting & tipping** |||
| G9.1 | Itemized table bill (all orders), split: full / equally / by item (who ordered) | BillScreen |
| G9.2 | Tip percentage presets | BillScreen |
| G9.3 | Pay at the table: Cash, Bank Transfer, Card, Apple Pay, Google Pay (UPI) | BillScreen |
| G9.4 | Cash / Bank Transfer stay "pending" until staff confirm; others confirm instantly | store + BillScreen + StaffApp |
| G9.5 | Table shows what's paid / still owed across all guests | BillScreen |
| **Guest — G10 Digital receipt & rating** |||
| G10.1 | Itemized receipt emailed (demo: shows the email it would send) | BillScreen |
| G10.2 | One-tap star rating after paying (+ optional tags) | BillScreen |
| **Staff console (R17, R18, R27)** |||
| S1 | Incoming orders appear live with table, items, options | StaffApp |
| S2 | Dispatch an order to the kitchen display | StaffApp |
| S3 | Live table map: status per table + HELP alerts for guest requests | StaffApp |
| S4 | Acknowledge / resolve requests (guest sees it) | StaffApp |
| S5 | Mark ready orders served | StaffApp |
| S6 | Bills: see paid / owed, confirm cash & bank transfers, close (free) a table | StaffApp |
| **Kitchen display (R19, R20)** |||
| K1 | Tickets split by station: Tandoor, Curry, Drinks | KitchenApp |
| K2 | Live elapsed timers with aging colours | KitchenApp |
| K3 | Start / bump items or a station's ticket → guest stage updates live | KitchenApp |
| **Manager (R37–R40)** |||
| M1 | Live table occupancy | ManagerApp |
| M2 | Total order counts (today, open, avg prep time) | ManagerApp |
| M3 | Daily revenue (by hour, by payment method, avg ticket, tips) | ManagerApp |
| M4 | Unified operations view: live activity feed, open requests, ratings, top dishes | ManagerApp |
| **Platform (R41–R50)** |||
| X1 | React + Tailwind CSS | all |
| X2 | Role-based views (guest, staff, kitchen) + manager, reachable from the launcher | Launcher, DemoBar |
| X3 | QR URL routing `?table=T5` | GuestApp, Launcher (QR per table) |
| X4 | Instant cross-screen sync (store events mirror the Socket.IO contract; cross-tab) | store |
| X5 | Backend pieces (Node/Express, Socket.IO, MongoDB, payment gateway, transactional email) are mocked in the browser and documented in `src/app/store/README.md` | store |
| X6 | Light theme, responsive (guest from 360px; staff/kitchen/manager tablet → desktop) | all |
| X7 | Accessible: labels, focus, dialogs, aria-live, reduced motion | all |
| X8 | Demo controls: autopilot (simulated staff/kitchen), speed, reset | DemoBar, store/sim |
| X9 | No new dependencies; lint + build pass; no console errors | all |
