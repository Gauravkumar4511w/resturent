# Landing page v2 — requirements checklist (light theme, diner-first)

v1 (dark charcoal) was rejected by the user and is archived in `archive/dark-v1/`.
v2 is a full redesign in a **light theme** built around the ten diner features below.
Every point is numbered so builders and the auditor can trace coverage.
**Owner** = the component that must visibly and interactively cover it.

| ID | Requirement | Owner |
|----|-------------|-------|
| **Visual** |||
| V1 | Light theme everywhere: paper/white grounds, ink text, no dark section bands | all |
| V2 | A real redesign: new layout, typography (Bricolage Grotesque + Manrope) and components, not a recolour of v1 | all |
| V3 | One system: tokens in `src/index.css`, tints in `src/lib/tints.js`, primitives in `src/components/ui.jsx` | all |
| **D1 Table QR ordering without app install** |||
| D1.1 | Scan a table-specific QR code (interactive "scan" in the demo) | QrOrdering |
| D1.2 | Opens a menu in the browser (URL bar visible, not an app store) | QrOrdering |
| D1.3 | Menu is already linked to the table number (`?table=T5`, "Table 5") | QrOrdering |
| D1.4 | "No app install" stated plainly | QrOrdering, Hero |
| **D2 Menu search & category browsing** |||
| D2.1 | Search dishes by name (working search field, empty state) | MenuBrowse |
| D2.2 | Switch categories: Starters, Mains, Breads, Drinks (working tabs) | MenuBrowse |
| **D3 Dish customization & info** |||
| D3.1 | Allergen warnings, e.g. Dairy, Nuts | DishCustomize |
| D3.2 | Choose spice level | DishCustomize |
| D3.3 | Pick portion size: Half or Full (price updates) | DishCustomize |
| D3.4 | Add combo deals | DishCustomize |
| D3.5 | All of the above happen before placing the order (add → order) | DishCustomize |
| **D4 Live order tracking** |||
| D4.1 | Stages Ordered → Cooking → Ready | OrderTracking |
| D4.2 | Estimated-time countdown | OrderTracking |
| **D5 Guest WiFi access** |||
| D5.1 | WiFi network name and password shown inside the order screen | GuestWifi |
| D5.2 | Copy with one tap (with confirmation feedback) | GuestWifi |
| **D6 Loyalty rewards & points** |||
| D6.1 | Earn points on meals | Loyalty |
| D6.2 | Points progress toward rewards or free items | Loyalty |
| **D7 While-you-wait mini-games** |||
| D7.1 | Interactive, playable games (at least two) | MiniGames |
| D7.2 | Play with people at the same table | MiniGames |
| D7.3 | Play against other tables | MiniGames |
| D7.4 | Framed as something to do while waiting for food | MiniGames |
| **D8 One-tap waiter call & quick requests** |||
| D8.1 | Call a waiter directly in one tap | WaiterCall |
| D8.2 | Quick requests: water, napkins, the bill | WaiterCall |
| D8.3 | The request visibly reaches staff (acknowledged) | WaiterCall |
| **D9 Bill splitting & tipping** |||
| D9.1 | Split the bill across guests | BillSplit |
| D9.2 | Tip percentage presets | BillSplit |
| D9.3 | Pay at the table | BillSplit |
| D9.4 | Methods: Cash, Bank Transfer, Card, Apple Pay, Google Pay (all five) | BillSplit |
| **D10 Digital receipt & instant rating** |||
| D10.1 | Itemized receipt | Receipt |
| D10.2 | Delivered by email | Receipt |
| D10.3 | One-tap star rating after the meal | Receipt |
| **Page** |||
| P1 | Hero states the diner value and has clear CTAs | Hero |
| P2 | Overview lists all ten features, each linking to its section | FeatureOverview |
| P3 | For restaurants: staff console, kitchen display, manager view and tech stack, kept short | ForRestaurants |
| P4 | Closing CTA with a demo-request form (demo only, sends nothing) | FinalCTA |
| P5 | Footer | Footer |
| **Basics** |||
| L1 | Responsive from 360px phones to wide desktops, no horizontal scroll | all |
| L2 | Accessible: semantic HTML, labelled controls, visible focus, `aria-live` for status changes, `prefers-reduced-motion` respected, AA text contrast | all |
| L3 | Nav reaches every section (desktop + mobile menu) | Nav |
| L4 | No new dependencies; `npm run lint` and `npm run build` pass; no console errors | all |
