# App store — how the demo stands in for the backend

The production design (from the brief) is **React + Tailwind** clients, a **Node.js + Express**
API, **MongoDB** for data, **Socket.IO** rooms for instant cross-screen sync, a **payment
gateway** (UPI / cards / wallets) and a **transactional email** service for receipts.

In this repo everything runs in the browser so the demo works with no server:

| Production piece | Demo stand-in |
|---|---|
| MongoDB collections (`tables`, `sessions`, `orders`, `requests`, `payments`, `ratings`, `receipts`, `members`) | `state` object in `localStorage` (`embertable-app-v1`), same shapes |
| Express routes (`POST /orders`, `PATCH /orders/:id/dispatch`, …) | functions in `actions.js` |
| Socket.IO broadcast to the restaurant room | the browser `storage` event: every other tab re-renders instantly |
| Event names | `state.events[].type` (see below) |
| Payment gateway | `pay()` — card / Apple Pay / Google Pay confirm instantly; cash and bank transfer stay `pending` until staff call `confirmPayment()` |
| Transactional email | `sendReceipt()` records the receipt; the guest app renders the email it would send |
| Staff / kitchen workers when nobody is at those screens | `sim.js` autopilot (toggle in the Demo menu) |

## Socket.IO event contract

| Event | Emitted by | Payload (state object) |
|---|---|---|
| `table:opened`, `table:joined` | guest scans the QR | session |
| `order:placed` | guest | order (`items[]` with `station`, `spice`, `portion`, `guestId`) |
| `order:dispatched` | staff | order |
| `order:stage`, `item:ready` | kitchen | order |
| `order:served` | staff | order |
| `help:request` / `help:ack` / `help:resolved` | guest / staff / staff | request (`type`: waiter, water, napkins, bill, cutlery) |
| `payment:pending` / `payment:done` | guest / staff | payment (`method`: cash, bank, card, apple, google) |
| `table:paid`, `table:closed` | server / staff | session |
| `rating:submitted`, `receipt:sent` | guest | rating / receipt |
| `loyalty:joined`, `loyalty:earned`, `loyalty:redeemed` | server | member |
| `game:challenge` | server | challenge |

Times: `settings.speed` (Demo menu → Kitchen speed) compresses cooking time. One "menu
minute" lasts `60s / speed`; countdowns and timers multiply real elapsed time by `speed`
so they read in restaurant minutes.
