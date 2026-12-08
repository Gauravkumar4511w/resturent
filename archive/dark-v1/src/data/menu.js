// Shared demo data for every mock-up on the landing page.
// Restaurant: "Spice Route Kitchen". Currency: Indian rupee (₹).

export const RESTAURANT = {
  name: 'Spice Route Kitchen',
  wifi: { ssid: 'SpiceRoute_Guest', password: 'tandoor2026' },
  currency: '₹',
}

export const formatINR = (n) => '₹' + Math.round(n).toLocaleString('en-IN')

/** Kitchen stations the KDS splits tickets into. */
export const STATIONS = ['Tandoor', 'Curry', 'Drinks']

export const CATEGORIES = ['All', 'Starters', 'Tandoor', 'Curries', 'Breads', 'Drinks', 'Combos']

/** Allergen tags shown on dishes. */
export const ALLERGENS = {
  dairy: 'Dairy',
  gluten: 'Gluten',
  nuts: 'Nuts',
  egg: 'Egg',
  fish: 'Fish',
  soy: 'Soy',
}

export const SPICE_LEVELS = ['Mild', 'Medium', 'Hot', 'Fiery']
export const PORTIONS = [
  { id: 'half', label: 'Half', mult: 0.6 },
  { id: 'regular', label: 'Regular', mult: 1 },
  { id: 'large', label: 'Large', mult: 1.4 },
]

/**
 * station: which KDS station cooks it.
 * spicy: whether the spice-level picker applies.
 * veg: vegetarian marker.
 */
export const MENU = [
  { id: 'paneer-tikka', name: 'Paneer Tikka', category: 'Tandoor', station: 'Tandoor', price: 320, allergens: ['dairy'], spicy: true, veg: true, minutes: 12, desc: 'Charred cottage cheese, hung-curd marinade, mint chutney.' },
  { id: 'chicken-tikka', name: 'Chicken Tikka', category: 'Tandoor', station: 'Tandoor', price: 380, allergens: ['dairy'], spicy: true, veg: false, minutes: 14, desc: 'Clay-oven chicken thigh, smoked chilli, lemon.' },
  { id: 'tandoori-prawns', name: 'Tandoori Prawns', category: 'Tandoor', station: 'Tandoor', price: 520, allergens: ['fish', 'dairy'], spicy: true, veg: false, minutes: 15, desc: 'Ajwain-spiced tiger prawns, garlic butter.' },
  { id: 'samosa-chaat', name: 'Samosa Chaat', category: 'Starters', station: 'Curry', price: 180, allergens: ['gluten', 'dairy'], spicy: true, veg: true, minutes: 8, desc: 'Crushed samosa, chickpea curry, tamarind, yoghurt.' },
  { id: 'gobi-65', name: 'Gobi 65', category: 'Starters', station: 'Curry', price: 220, allergens: ['gluten'], spicy: true, veg: true, minutes: 9, desc: 'Crisp curry-leaf cauliflower, red chilli batter.' },
  { id: 'butter-chicken', name: 'Butter Chicken', category: 'Curries', station: 'Curry', price: 420, allergens: ['dairy', 'nuts'], spicy: true, veg: false, minutes: 16, desc: 'Tandoori chicken in silky tomato-cashew makhani.' },
  { id: 'dal-makhani', name: 'Dal Makhani', category: 'Curries', station: 'Curry', price: 290, allergens: ['dairy'], spicy: false, veg: true, minutes: 10, desc: 'Black lentils slow-cooked overnight, cream, butter.' },
  { id: 'fish-moilee', name: 'Kerala Fish Moilee', category: 'Curries', station: 'Curry', price: 460, allergens: ['fish'], spicy: true, veg: false, minutes: 15, desc: 'Coconut-turmeric curry, green chilli, curry leaves.' },
  { id: 'garlic-naan', name: 'Garlic Naan', category: 'Breads', station: 'Tandoor', price: 90, allergens: ['gluten', 'dairy'], spicy: false, veg: true, minutes: 5, desc: 'Blistered clay-oven bread, garlic butter.' },
  { id: 'laccha-paratha', name: 'Laccha Paratha', category: 'Breads', station: 'Tandoor', price: 80, allergens: ['gluten', 'dairy'], spicy: false, veg: true, minutes: 5, desc: 'Flaky layered wholewheat bread.' },
  { id: 'mango-lassi', name: 'Mango Lassi', category: 'Drinks', station: 'Drinks', price: 150, allergens: ['dairy'], spicy: false, veg: true, minutes: 3, desc: 'Alphonso mango, yoghurt, cardamom.' },
  { id: 'masala-chai', name: 'Masala Chai', category: 'Drinks', station: 'Drinks', price: 90, allergens: ['dairy'], spicy: false, veg: true, minutes: 4, desc: 'Ginger, cardamom, slow-brewed Assam.' },
  { id: 'nimbu-soda', name: 'Nimbu Soda', category: 'Drinks', station: 'Drinks', price: 110, allergens: [], spicy: false, veg: true, minutes: 2, desc: 'Fresh lime, black salt, sparkling water.' },
]

/** Combo deals guests can add in one tap. */
export const COMBOS = [
  { id: 'combo-tandoor', name: 'Tandoor Feast for 2', category: 'Combos', items: ['chicken-tikka', 'paneer-tikka', 'garlic-naan', 'mango-lassi'], price: 899, was: 1060, tag: 'Save ₹161' },
  { id: 'combo-curry', name: 'Curry Night Thali', category: 'Combos', items: ['butter-chicken', 'dal-makhani', 'laccha-paratha', 'masala-chai'], price: 799, was: 880, tag: 'Save ₹81' },
  { id: 'combo-lunch', name: 'Quick Veg Lunch', category: 'Combos', items: ['samosa-chaat', 'dal-makhani', 'garlic-naan', 'nimbu-soda'], price: 590, was: 670, tag: 'Save ₹80' },
]

export const byId = Object.fromEntries(MENU.map((d) => [d.id, d]))
