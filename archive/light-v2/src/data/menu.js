// Shared demo data for every mock-up on the landing page.
// Restaurant: "Spice Route Kitchen". Currency: Indian rupee (₹).
// Read-only for section builders — put section-specific data in your own folder.

export const RESTAURANT = {
  name: 'Spice Route Kitchen',
  slug: 'spice-route',
  domain: 'embertable.app',
  wifi: { ssid: 'SpiceRoute_Guest', password: 'tandoor2026' },
}

export const formatINR = (n) => '₹' + Math.round(n).toLocaleString('en-IN')

/** Menu categories guests switch between (the brief names Starters, Mains, Breads, Drinks). */
export const CATEGORIES = ['Starters', 'Mains', 'Breads', 'Drinks', 'Desserts']

/** Allergen tags shown as warnings on dishes. */
export const ALLERGENS = {
  dairy: 'Dairy',
  nuts: 'Nuts',
  gluten: 'Gluten',
  egg: 'Egg',
  fish: 'Fish',
  soy: 'Soy',
}

export const SPICE_LEVELS = ['Mild', 'Medium', 'Hot', 'Extra hot']

/** Portion sizes. `price` on a dish is the Full price; Half = 60%. */
export const PORTIONS = [
  { id: 'half', label: 'Half', mult: 0.6 },
  { id: 'full', label: 'Full', mult: 1 },
]

/**
 * category: which menu tab it lives under.
 * station: which kitchen station cooks it (used by the "for restaurants" section).
 * spicy: whether the spice-level picker applies.
 * halfOk: whether a Half portion is offered.
 * emoji: decorative only (render with aria-hidden).
 */
export const MENU = [
  { id: 'samosa-chaat', name: 'Samosa Chaat', category: 'Starters', station: 'Curry', price: 180, allergens: ['gluten', 'dairy'], spicy: true, halfOk: true, veg: true, minutes: 8, emoji: '🥟', desc: 'Crushed samosa, chickpea curry, tamarind, yogurt.' },
  { id: 'gobi-65', name: 'Gobi 65', category: 'Starters', station: 'Curry', price: 220, allergens: ['gluten'], spicy: true, halfOk: true, veg: true, minutes: 9, emoji: '🥦', desc: 'Crisp curry-leaf cauliflower, red chili batter.' },
  { id: 'paneer-tikka', name: 'Paneer Tikka', category: 'Starters', station: 'Tandoor', price: 320, allergens: ['dairy'], spicy: true, halfOk: true, veg: true, minutes: 12, emoji: '🧀', desc: 'Charred cottage cheese, hung-curd marinade, mint chutney.', popular: true },
  { id: 'chicken-tikka', name: 'Chicken Tikka', category: 'Starters', station: 'Tandoor', price: 380, allergens: ['dairy'], spicy: true, halfOk: true, veg: false, minutes: 14, emoji: '🍢', desc: 'Clay-oven chicken thigh, smoked chili, lemon.' },
  { id: 'butter-chicken', name: 'Butter Chicken', category: 'Mains', station: 'Curry', price: 420, allergens: ['dairy', 'nuts'], spicy: true, halfOk: true, veg: false, minutes: 16, emoji: '🍛', desc: 'Tandoori chicken in silky tomato-cashew makhani.', popular: true },
  { id: 'dal-makhani', name: 'Dal Makhani', category: 'Mains', station: 'Curry', price: 290, allergens: ['dairy'], spicy: false, halfOk: true, veg: true, minutes: 10, emoji: '🥘', desc: 'Black lentils slow-cooked overnight, cream, butter.' },
  { id: 'malai-kofta', name: 'Malai Kofta', category: 'Mains', station: 'Curry', price: 340, allergens: ['dairy', 'nuts'], spicy: true, halfOk: true, veg: true, minutes: 14, emoji: '🍲', desc: 'Paneer-potato dumplings in a cashew cream gravy.' },
  { id: 'fish-moilee', name: 'Kerala Fish Moilee', category: 'Mains', station: 'Curry', price: 460, allergens: ['fish'], spicy: true, halfOk: false, veg: false, minutes: 15, emoji: '🐟', desc: 'Coconut-turmeric curry, green chili, curry leaves.' },
  { id: 'veg-biryani', name: 'Veg Dum Biryani', category: 'Mains', station: 'Curry', price: 360, allergens: ['dairy', 'nuts'], spicy: true, halfOk: true, veg: true, minutes: 18, emoji: '🍚', desc: 'Sealed-pot basmati, saffron, fried onion, raita.' },
  { id: 'garlic-naan', name: 'Garlic Naan', category: 'Breads', station: 'Tandoor', price: 90, allergens: ['gluten', 'dairy'], spicy: false, halfOk: false, veg: true, minutes: 5, emoji: '🫓', desc: 'Blistered clay-oven bread, garlic butter.' },
  { id: 'laccha-paratha', name: 'Laccha Paratha', category: 'Breads', station: 'Tandoor', price: 80, allergens: ['gluten', 'dairy'], spicy: false, halfOk: false, veg: true, minutes: 5, emoji: '🥞', desc: 'Flaky layered wholewheat bread.' },
  { id: 'tandoori-roti', name: 'Tandoori Roti', category: 'Breads', station: 'Tandoor', price: 50, allergens: ['gluten'], spicy: false, halfOk: false, veg: true, minutes: 4, emoji: '🫓', desc: 'Whole-wheat flatbread straight off the clay oven.' },
  { id: 'mango-lassi', name: 'Mango Lassi', category: 'Drinks', station: 'Drinks', price: 150, allergens: ['dairy'], spicy: false, halfOk: false, veg: true, minutes: 3, emoji: '🥭', desc: 'Alphonso mango, yogurt, cardamom.', popular: true },
  { id: 'masala-chai', name: 'Masala Chai', category: 'Drinks', station: 'Drinks', price: 90, allergens: ['dairy'], spicy: false, halfOk: false, veg: true, minutes: 4, emoji: '🍵', desc: 'Ginger, cardamom, slow-brewed Assam.' },
  { id: 'nimbu-soda', name: 'Nimbu Soda', category: 'Drinks', station: 'Drinks', price: 110, allergens: [], spicy: false, halfOk: false, veg: true, minutes: 2, emoji: '🍋', desc: 'Fresh lime, black salt, sparkling water.' },
  { id: 'gulab-jamun', name: 'Gulab Jamun', category: 'Desserts', station: 'Drinks', price: 140, allergens: ['dairy', 'gluten'], spicy: false, halfOk: false, veg: true, minutes: 4, emoji: '🍡', desc: 'Warm milk dumplings in rose-cardamom syrup.' },
  { id: 'pista-kulfi', name: 'Pista Kulfi', category: 'Desserts', station: 'Drinks', price: 160, allergens: ['dairy', 'nuts'], spicy: false, halfOk: false, veg: true, minutes: 2, emoji: '🍨', desc: 'Slow-reduced milk ice cream, pistachio, saffron.' },
]

/** Combo deals guests can add in one tap. `items` are dish ids. */
export const COMBOS = [
  { id: 'combo-tandoor', name: 'Tandoor Feast for 2', items: ['chicken-tikka', 'paneer-tikka', 'garlic-naan', 'mango-lassi'], price: 849, was: 940, emoji: '🔥' },
  { id: 'combo-curry', name: 'Curry Night Thali', items: ['butter-chicken', 'dal-makhani', 'laccha-paratha', 'masala-chai'], price: 799, was: 880, emoji: '🍛' },
  { id: 'combo-sweet', name: 'Chai & Sweet Break', items: ['masala-chai', 'gulab-jamun'], price: 199, was: 230, emoji: '🍵' },
]

export const byId = Object.fromEntries(MENU.map((d) => [d.id, d]))

/** Unit price of a dish at a portion ('half' | 'full'). */
export const portionPrice = (dish, portionId = 'full') =>
  Math.round(dish.price * (PORTIONS.find((p) => p.id === portionId)?.mult ?? 1))

/** Every payment method the brief lists, in display order. */
export const PAYMENT_METHODS = [
  { id: 'cash', label: 'Cash' },
  { id: 'bank', label: 'Bank Transfer' },
  { id: 'card', label: 'Card' },
  { id: 'apple', label: 'Apple Pay' },
  { id: 'google', label: 'Google Pay' },
]

/** Tip percentage presets. */
export const TIP_PRESETS = [0, 5, 10, 15, 20]

/** Loyalty programme: 1 point per ₹10 spent. */
export const LOYALTY = {
  pointsPerRupee: 0.1,
  balance: 420, // points the demo guest already has before tonight's meal
  rewards: [
    { points: 500, label: 'Free Masala Chai', emoji: '🍵', dishId: 'masala-chai' },
    { points: 1000, label: 'Free dessert', emoji: '🍨', dishId: 'gulab-jamun' },
    { points: 2000, label: 'Free Butter Chicken', emoji: '🍛', dishId: 'butter-chicken' },
  ],
}
