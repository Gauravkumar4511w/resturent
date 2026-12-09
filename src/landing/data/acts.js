// The page tells one dinner in three acts. Each act opens with a banner
// (ActIntro) that has its own 3D centrepiece, then its feature sections.

// Keep this file free of static three.js imports (scenes load lazily).
export const ACT_CAMERA = { fov: 30, position: [0, 1.4, 8.8], lookAt: [0, 0.1, 0] }

const loadOrder = () => import('../three/scenes/acts.js').then((m) => m.buildOrderAct)
const loadWait = () => import('../three/scenes/acts.js').then((m) => m.buildWaitAct)
const loadSettle = () => import('../three/scenes/acts.js').then((m) => m.buildSettleAct)

export const ACTS = [
  {
    key: 'order',
    id: 'act-order',
    numeral: 'I',
    label: 'Order',
    tint: 'tomato',
    title: ['Scan, browse,', 'order your way.'],
    lead: 'The QR code on the table opens the menu in the browser, already linked to the table. Search it, flip categories, set the spice and portion, then send it to the kitchen.',
    features: ['qr', 'menu', 'customize'],
    load: loadOrder,
  },
  {
    key: 'wait',
    id: 'act-wait',
    numeral: 'II',
    label: 'Wait',
    tint: 'ocean',
    title: ['The wait,', 'made fun.'],
    lead: 'Follow the food from Ordered to Cooking to Ready, get on the WiFi, collect points and play games with your table, or against the table next to you.',
    features: ['tracking', 'wifi', 'rewards', 'games'],
    load: loadWait,
  },
  {
    key: 'settle',
    id: 'act-settle',
    numeral: 'III',
    label: 'Pay',
    tint: 'basil',
    title: ['Help, the bill,', 'and a thank-you.'],
    lead: 'Call the waiter in one tap, split the bill and tip, pay at the table however you like, then get an itemized receipt by email and rate the meal.',
    features: ['service', 'pay', 'receipt'],
    load: loadSettle,
  },
]

export const actByKey = Object.fromEntries(ACTS.map((a) => [a.key, a]))
