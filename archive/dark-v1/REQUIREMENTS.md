# Landing page — requirements checklist

Every point from the product brief, numbered so builders and the auditor can trace coverage.
**Owner** = which component must visibly cover it on the landing page.

| ID | Requirement (from brief) | Owner component(s) |
|----|--------------------------|--------------------|
| **Visual style** |||
| R1 | Warm, high-contrast visual style | all (theme in `src/index.css`) |
| R2 | Deep charcoal backgrounds | all |
| R3 | Burnt-orange accents | all |
| R4 | Clean cream cards | all |
| **Platform** |||
| R5 | Real-time dine-in restaurant management web platform | Hero |
| R6 | Three synchronized interfaces: Guest Mobile Web App, Staff Floor & Order Console, Kitchen Display System (KDS). The manager ops view is an extra unified view, not a fourth "interface" — copy must never say "four screens" | Hero, HowItWorks |
| **Guest ordering** |||
| R7 | Guest scans a table-specific QR code | HowItWorks, GuestOrdering |
| R8 | Opens a browser menu pre-linked to their table number | GuestOrdering |
| R9 | No app download needed | GuestOrdering, Hero |
| R10 | Search dishes | GuestOrdering |
| R11 | Filter by category | GuestOrdering |
| R12 | View allergen tags | GuestOrdering |
| R13 | Customize spice level | GuestOrdering |
| R14 | Customize portion size | GuestOrdering |
| R15 | Add combo deals | GuestOrdering |
| R16 | Place orders | GuestOrdering |
| **Staff & kitchen** |||
| R17 | Staff receive the incoming ticket on their live console | StaffConsole |
| R18 | Staff dispatch the ticket to the KDS | StaffConsole |
| R19 | KDS splits items by kitchen station (Tandoor, Curry, Drinks) | KitchenDisplay |
| R20 | KDS shows live elapsed timers | KitchenDisplay |
| **While waiting (guest)** |||
| R21 | Live countdown | WhileYouWait |
| R22 | Stage bar: Ordered → Cooking → Ready | WhileYouWait |
| R23 | Copy guest WiFi details in one tap | WhileYouWait |
| R24 | Earn loyalty points | WhileYouWait |
| R25 | Interactive table mini-games (plural), e.g. a spice trivia quiz | WhileYouWait |
| R26 | Quick-request chips: Water, Napkins, Bill | WhileYouWait |
| R27 | Chips trigger instant HELP alerts on the staff's live table map | WhileYouWait (emit) + StaffConsole (table map) |
| **Checkout** |||
| R28 | Split the itemized bill | Checkout |
| R29 | Tip presets | Checkout |
| R30 | Pay via Cash | Checkout |
| R31 | Pay via Card | Checkout |
| R32 | Pay via Bank Transfer | Checkout |
| R33 | Pay via Apple Pay | Checkout |
| R34 | Pay via Google Pay / UPI | Checkout |
| R35 | Automatic digital receipt by email | Checkout |
| R36 | One-tap star rating | Checkout |
| **Manager** |||
| R37 | Monitor live table occupancy | ManagerOps |
| R38 | Total order counts | ManagerOps |
| R39 | Daily revenue | ManagerOps |
| R40 | Unified operations view | ManagerOps |
| **Tech stack (shown on the page)** |||
| R41 | React (or Next.js) | TechStack |
| R42 | Tailwind CSS | TechStack |
| R43 | Three role-based views | TechStack |
| R44 | QR URL routing (`?table=T5`) | TechStack, GuestOrdering |
| R45 | Node.js + Express | TechStack |
| R46 | WebSockets (Socket.IO) | TechStack |
| R47 | MongoDB | TechStack |
| R48 | Instant cross-screen state sync | TechStack, Hero, LiveEventTicker |
| R49 | UPI / payment gateway integration | TechStack, Checkout |
| R50 | Transactional email integration for receipts | TechStack, Checkout |
| **Landing-page basics** |||
| L1 | Responsive from 360px phones to wide desktops | all |
| L2 | Clear calls to action (top and bottom) | Hero, FinalCTA |
| L3 | Accessible: semantic HTML, focus rings, aria labels, `prefers-reduced-motion` respected | all |
| L4 | Nav links reach every section | Nav |
