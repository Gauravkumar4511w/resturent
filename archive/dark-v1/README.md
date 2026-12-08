# EmberTable — landing page

Marketing landing page for a real-time dine-in restaurant platform that links a
**Guest Mobile Web App**, a **Staff Floor & Order Console** and a **Kitchen Display System**,
plus a manager operations view.

Every section is an interactive mock-up, and the mock-ups are wired together through an
in-page event bus (`src/lib/liveBus.js`) that mirrors the product's Socket.IO events. Place an
order on the guest phone and it lands on the staff console; dispatch it and the KDS splits it by
station; bump it and the guest's stage bar flips to Ready; pay and the manager's revenue moves.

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
| `REQUIREMENTS.md` | Every point of the product brief, numbered (R1–R50, L1–L4) with the section that covers it |
| `src/index.css` | Design tokens (charcoal / burnt-orange / cream) and shared component classes |
| `src/components/ui.jsx` | Shared primitives: `SectionHeader`, `PhoneFrame`, `ScreenFrame`, `Feature`, … |
| `src/lib/liveBus.js` | Event names + payload contract (`order:placed`, `order:dispatched`, `order:stage`, `help:request`, `help:resolved`, `payment:done`, `rating:submitted`) |
| `src/data/menu.js`, `src/data/seedOrder.js` | Demo menu and the seeded table-T5 dinner (#1040) shared by every section |
| `src/components/Hero.jsx` | Auto-playing three-screen sync loop |
| `src/components/sections/` | HowItWorks · GuestOrdering · StaffConsole · KitchenDisplay · WhileYouWait · Checkout · ManagerOps · TechStack · FinalCTA |
| `src/components/LiveEventTicker.jsx` | Floating "socket.emit" log that shows cross-screen sync as visitors click |

All restaurant data, figures and the demo-request form are demo-only — nothing is sent anywhere.
