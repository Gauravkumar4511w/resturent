# Landing page v3 — requirements checklist ("clay 3D", light theme)

The user asked (Dec 9 2026): *"redesign the whole landing page, add some 3D animation, with the same
features, fully redesigned in a light theme."*

- v2 (light, flat, ten alternating sections) is archived in `archive/light-v2/` — its feature list and
  demo behaviour are the **feature baseline**: every D-point below must still be covered, interactively.
- v1 (dark) is in `archive/dark-v1/`.
- v3 lives in `src/landing/`. `/app` (the working product) is untouched and still uses the v2 tokens
  at the top of `src/index.css`, `src/lib/*`, `src/data/menu.js`, `src/components/Logo.jsx` and
  `src/components/sections/ordering/QrCode.jsx` + `qr.js` — **do not change those files' behaviour**.

**Owner** = the file that must visibly and interactively cover the point.

| ID | Requirement | Owner |
|----|-------------|-------|
| **Visual** |||
| V1 | Light theme everywhere: canvas/white/pastel grounds, ink text, no dark section bands (phone bezels are fine) | all |
| V2 | A real redesign: new page structure (hero → overview → three acts → restaurants → demo), new type (Geist + Instrument Serif accents), new components (clay buttons, stages, 3D phones) — not a recolour of v2 | all |
| V3 | One system: tokens in the v3 block of `src/index.css`, `src/landing/ui/tints.js`, primitives in `src/landing/ui/primitives.jsx`, 3D kit in `src/landing/three/` | all |
| **3D** |||
| T1 | WebGL hero: clay scene (phone with the live guest app, dinner on a podium, floating food + feature tokens), leans toward the pointer, turns as the hero scrolls away | Hero |
| T2 | Each act opens with its own WebGL centrepiece (QR tent + phone · steaming handi + WiFi/coins/dice · service bell + card/receipt/stars) | ActIntro |
| T3 | Demos sit in 3D: phones/windows with real depth (Phone3D / WindowFrame3D / Tilt) that lean with the pointer and face the visitor while used; glass callouts float at depth; at least one 3D interaction per section (flip, stack, fan, extrude…) | every feature section |
| T4 | Scroll-driven 3D entrances: stages tilt up into place (`.sd-tilt` / Stage), with a static fallback | Stage, sections |
| T5 | Extra WebGL moments: loyalty coins (react to earning points), restaurant floor plan (reacts to the staff demo), closing CTA accent | Loyalty, ForRestaurants, FinalCTA |
| T6 | 3D is safe: three.js lazy-loaded (not in the main chunk), renders only in view, pauses in hidden tabs, still frame under reduced motion, graceful fallback without WebGL, canvases `aria-hidden` with the meaning in real HTML | ThreeCanvas, Scene3D, all scenes |
| **D1 Table QR ordering without app install** |||
| D1.1 | Scan a table-specific QR code (interactive "scan" in the demo; tables switchable) | features/qr |
| D1.2 | Opens a menu in the browser (URL bar visible, not an app store) | features/qr |
| D1.3 | Menu is already linked to the table number (`?table=T5`, "Table 5") | features/qr |
| D1.4 | "No app install" stated plainly | features/qr, Hero |
| **D2 Menu search & category browsing** |||
| D2.1 | Search dishes by name (working search field, empty state) | features/menu |
| D2.2 | Switch categories: Starters, Mains, Breads, Drinks (working tabs) | features/menu |
| **D3 Dish customization & info** |||
| D3.1 | Allergen warnings, e.g. Dairy, Nuts | features/customize |
| D3.2 | Choose spice level | features/customize |
| D3.3 | Pick portion size: Half or Full (price updates) | features/customize |
| D3.4 | Add combo deals | features/customize |
| D3.5 | All of the above happen before placing the order (add → order) | features/customize |
| **D4 Live order tracking** |||
| D4.1 | Stages Ordered → Cooking → Ready | features/tracking |
| D4.2 | Estimated-time countdown | features/tracking |
| **D5 Guest WiFi access** |||
| D5.1 | WiFi network name and password shown inside the order screen | features/wifi |
| D5.2 | Copy with one tap (with confirmation feedback) | features/wifi |
| **D6 Loyalty rewards & points** |||
| D6.1 | Earn points on meals | features/rewards |
| D6.2 | Points progress toward rewards or free items | features/rewards |
| **D7 While-you-wait mini-games** |||
| D7.1 | Interactive, playable games (at least two) | features/games |
| D7.2 | Play with people at the same table | features/games |
| D7.3 | Play against other tables | features/games |
| D7.4 | Framed as something to do while waiting for food | features/games |
| **D8 One-tap waiter call & quick requests** |||
| D8.1 | Call a waiter directly in one tap | features/service |
| D8.2 | Quick requests: water, napkins, the bill | features/service |
| D8.3 | The request visibly reaches staff (acknowledged) | features/service |
| **D9 Bill splitting & tipping** |||
| D9.1 | Split the bill across guests | features/pay |
| D9.2 | Tip percentage presets | features/pay |
| D9.3 | Pay at the table | features/pay |
| D9.4 | Methods: Cash, Bank Transfer, Card, Apple Pay, Google Pay (all five) | features/pay |
| **D10 Digital receipt & instant rating** |||
| D10.1 | Itemized receipt | features/receipt |
| D10.2 | Delivered by email | features/receipt |
| D10.3 | One-tap star rating after the meal | features/receipt |
| **Page** |||
| P1 | Hero states the diner value and has clear CTAs | Hero |
| P2 | Overview lists all ten features, each linking to its section | sections/overview |
| P3 | For restaurants: staff console, kitchen display, manager view and tech stack, kept short | sections/restaurants |
| P4 | Closing CTA with a demo-request form (demo only, sends nothing) | sections/demo |
| P5 | Footer | Footer |
| **Basics** |||
| L1 | Responsive from 360px phones to wide desktops, no horizontal scroll | all |
| L2 | Accessible: semantic HTML, labelled controls, visible focus, `aria-live` for status changes, `prefers-reduced-motion` respected, AA text contrast | all |
| L3 | Nav reaches every section (desktop + mobile menu) | Nav |
| L4 | Only new dependency is `three`; `npm run lint` and `npm run build` pass; no console errors | all |

## v3 design system in one page

- **Root**: `<div className="landing">` sets Geist + the canvas ground. Headings: `.t-hero`, `.t-display`,
  `.t-title`, `.t-lead`; italic serif accent words with `<em className="accent">…</em>`; labels `.kicker`; mono `.gmono`.
- **Surfaces**: `.clay` (raised white card), `.glass` (frosted float), `.stage` + `TINT3[t].stage` (big pastel
  demo stage; use the `Stage` primitive), `.pill`.
- **Buttons**: tactile 3D `.btn-clay` (primary), `.btn-clay-light`, `.btn-clay-ink`, size modifier `.btn-sm`.
- **3D (CSS)**: `Tilt` (+ `Depth z`), `Phone3D`, `WindowFrame3D`, `FloatCard`, `.text-3d` extrusion, Tailwind's
  `perspective-*`, `transform-3d`, `rotate-x-*`, `rotate-y-*`, `translate-z-*`, `backface-hidden`;
  scroll-driven `.sd-tilt`, `.sd-rise`, `.sd-swing-l`, `.sd-swing-r`.
- **3D (WebGL)**: `Scene3D` (lazy) + a module-level `build(ctx)`; models from `makeKit()` in
  `src/landing/three/kit.js` (bowl, naan, lassi, chai, chili, tomato, leaf, samosa, handi, steam, phone,
  tent, coin, star, bell, card, dice, wifi, gift, chefHat, receipt, pedestal, diningTable, chair, person,
  blobShadow); `makeShowcase()` for floating-object scenes. Palette `CLAY`.
- **Feature section**: `FeatureBlock` (featureId → id, number, tint, heading; stage with the demo; capability cards).
- **Data** (read-only, shared with /app): `src/data/menu.js`, `src/data/table.js`, `src/data/features.js`.
