// AI menu scan — demo data (pure JS; server/menu-ai/extract.mjs imports it by relative path).
//
// SAMPLE_MENU is what "Use a sample menu photo" draws on a canvas. In demo mode a scan of that
// photo returns exactly these dishes (the coffee-stained price comes back as low confidence).
// DEMO_PAGE stands in for any other photo while no AI key is configured. Items use the
// provider shape (see normalize.js); "Paneer Tikka" deliberately repeats a live dish at a new price.

export const SAMPLE_MENU = {
  restaurant: 'The Saffron Leaf',
  tagline: 'Home-style North & South Indian kitchen · Since 1998',
  footer: 'Prices in ₹ and inclusive of GST · Please tell us about any allergies',
  currency: 'INR',
  sections: [
    {
      heading: 'Starters',
      items: [
        { name: 'Hara Bhara Kebab', price: 240, description: 'Spinach and green pea patties, mint chutney', veg: true, spicy: false, allergens: ['gluten'], half_price: 0 },
        { name: 'Chicken 65', price: 320, description: 'Curry-leaf fried chicken, red chilli, garlic', veg: false, spicy: true, allergens: [], half_price: 0, confidence: 'low', stain: true },
        { name: 'Paneer Tikka', price: 349, description: 'Charred cottage cheese, hung-curd marinade', veg: true, spicy: true, allergens: ['dairy'], half_price: 199 },
      ],
    },
    {
      heading: 'Main Course',
      items: [
        { name: 'Kadai Paneer', price: 330, description: 'Paneer, bell peppers, fresh-ground kadai masala', veg: true, spicy: true, allergens: ['dairy'], half_price: 190 },
        { name: 'Mutton Rogan Josh', price: 480, description: 'Kashmiri chilli, slow-braised goat on the bone', veg: false, spicy: true, allergens: ['dairy'], half_price: 0 },
        { name: 'Jeera Rice', price: 160, description: 'Basmati rice tempered with cumin and ghee', veg: true, spicy: false, allergens: ['dairy'], half_price: 0 },
      ],
    },
    {
      heading: 'Beverages',
      items: [
        { name: 'Sweet Lassi', price: 120, description: 'Chilled churned yogurt, a pinch of cardamom', veg: true, spicy: false, allergens: ['dairy'], half_price: 0 },
        { name: 'Filter Coffee', price: 80, description: 'Chicory-blend decoction with frothy hot milk', veg: true, spicy: false, allergens: ['dairy'], half_price: 0 },
      ],
    },
  ],
}

/** The sample photo's dishes as a provider would return them (category = printed heading). */
export function sampleMenuItems() {
  return SAMPLE_MENU.sections.flatMap((sec) =>
    sec.items.map(({ stain: _stain, confidence = 'high', ...it }) => ({ ...it, category: sec.heading, confidence })),
  )
}

/** Demo result for any real photo while no AI key is set: a "Chef's Specials" page. */
export const DEMO_PAGE = {
  restaurant_name: "Chef's Specials",
  currency: 'INR',
  items: [
    { name: 'Hyderabadi Chicken Biryani', price: 420, category: 'Main Course', description: 'Dum-cooked basmati, saffron, fried onion, mirchi ka salan', veg: false, spicy: true, allergens: ['dairy', 'nuts'], half_price: 260, confidence: 'high' },
    { name: 'Paneer Butter Masala', price: 340, category: 'Main Course', description: 'Cottage cheese in a buttery tomato-cashew gravy', veg: true, spicy: false, allergens: ['dairy', 'nuts'], half_price: 200, confidence: 'high' },
    { name: 'Chole Bhature', price: 220, category: 'Main Course', description: 'Spiced chickpeas with two fluffy fried breads', veg: true, spicy: true, allergens: ['gluten', 'dairy'], half_price: 0, confidence: 'high' },
    { name: 'Malabar Prawn Curry', price: 520, category: 'Main Course', description: 'Prawns in coconut milk, kokum and curry leaves', veg: false, spicy: true, allergens: ['fish'], half_price: 0, confidence: 'low' },
    { name: 'Masala Dosa', price: 160, category: 'South Indian', description: 'Crisp rice crêpe, potato masala, sambar, coconut chutney', veg: true, spicy: false, allergens: [], half_price: 0, confidence: 'high' },
    { name: 'Paneer Tikka', price: 360, category: 'Appetisers', description: 'Clay-oven cottage cheese, hung-curd marinade, mint chutney', veg: true, spicy: true, allergens: ['dairy'], half_price: 210, confidence: 'high' },
    { name: 'Filter Coffee', price: 70, category: 'Beverages', description: 'Madras decoction with frothy hot milk', veg: true, spicy: false, allergens: ['dairy'], half_price: 0, confidence: 'high' },
    { name: 'Rasmalai', price: 150, category: 'Sweets', description: 'Soft cottage-cheese discs in saffron milk, pistachio', veg: true, spicy: false, allergens: ['dairy', 'nuts'], half_price: 0, confidence: 'high' },
    { name: 'Kesar Kulfi Falooda', price: 0, category: 'Sweets', description: 'Saffron kulfi, rose syrup, vermicelli, basil seeds', veg: true, spicy: false, allergens: ['dairy', 'nuts', 'gluten'], half_price: 0, confidence: 'low' },
  ],
}
