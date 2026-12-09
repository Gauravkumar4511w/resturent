// Emoji Dish Guess clue bank. `kind` groups dishes so the wrong options look believable
// (a curry clue gets other curries as decoys). `read` explains the emoji on the reveal screen.
// Emoji are Unicode 14 or older so they render on Android 12+.
export const CLUES = [
  // mains
  { emoji: '🧈🐔', answer: 'Butter Chicken', kind: 'main', read: 'Butter + chicken' },
  { emoji: '🥬🧀', answer: 'Palak Paneer', kind: 'main', read: 'Spinach + paneer' },
  { emoji: '🥔🥦', answer: 'Aloo Gobi', kind: 'main', read: 'Potato + cauliflower (close enough!)' },
  { emoji: '🫘🧈', answer: 'Dal Makhani', kind: 'main', read: 'Black lentils + lots of butter' },
  { emoji: '🐟🥥', answer: 'Goan Fish Curry', kind: 'main', read: 'Fish + coconut' },
  { emoji: '🦐🌶️', answer: 'Prawn Masala', kind: 'main', read: 'Prawns + spice' },
  { emoji: '🐑🔴', answer: 'Rogan Josh', kind: 'main', read: 'Lamb in a deep red gravy' },
  { emoji: '🥚🍛', answer: 'Egg Curry', kind: 'main', read: 'Egg + curry' },
  { emoji: '🍚🍗🍲', answer: 'Chicken Biryani', kind: 'main', read: 'Rice + chicken, slow-cooked in a pot' },
  { emoji: '🫘🍚', answer: 'Rajma Chawal', kind: 'main', read: 'Kidney beans + rice' },
  { emoji: '🍋🍚', answer: 'Lemon Rice', kind: 'main', read: 'Lemon + rice' },
  { emoji: '🥞🥔', answer: 'Masala Dosa', kind: 'main', read: 'A thin crisp pancake + spiced potato' },
  { emoji: '☁️🍚', answer: 'Idli', kind: 'main', read: 'Fluffy, cloud-soft rice cakes' },
  // breads
  { emoji: '🧄🫓', answer: 'Garlic Naan', kind: 'bread', read: 'Garlic + flatbread' },
  { emoji: '🫓🥔', answer: 'Aloo Paratha', kind: 'bread', read: 'Flatbread stuffed with potato' },
  { emoji: '🧀🫓', answer: 'Cheese Naan', kind: 'bread', read: 'Cheese + flatbread' },
  { emoji: '🫘🎈', answer: 'Chole Bhature', kind: 'bread', read: 'Chickpeas + a big puffed-up bread' },
  // starters & street food
  { emoji: '🧀🔥', answer: 'Paneer Tikka', kind: 'starter', read: 'Paneer + the tandoor’s fire' },
  { emoji: '🔺🥔', answer: 'Samosa', kind: 'starter', read: 'A triangle filled with potato' },
  { emoji: '🍗🔥', answer: 'Tandoori Chicken', kind: 'starter', read: 'Chicken + the tandoor’s fire' },
  { emoji: '🧅💍', answer: 'Onion Bhaji', kind: 'starter', read: 'Crispy onion rings' },
  { emoji: '💧🎈', answer: 'Pani Puri', kind: 'starter', read: 'Little puffed balls filled with spiced water' },
  { emoji: '🌽🔥', answer: 'Roasted Bhutta', kind: 'starter', read: 'Corn roasted over coals' },
  { emoji: '🥟🌶️', answer: 'Momos', kind: 'starter', read: 'Dumplings + spicy chutney' },
  { emoji: '🌶️🍗', answer: 'Chilli Chicken', kind: 'starter', read: 'Chili + chicken, Indo-Chinese style' },
  { emoji: '🍜🥢', answer: 'Hakka Noodles', kind: 'starter', read: 'Stir-fried noodles' },
  { emoji: '🍌🍟', answer: 'Banana Chips', kind: 'starter', read: 'Banana, fried crisp' },
  // sweets
  { emoji: '🌹🟤', answer: 'Gulab Jamun', kind: 'sweet', read: 'Rose syrup + round brown dumplings' },
  { emoji: '🍦🌰', answer: 'Kulfi', kind: 'sweet', read: 'Ice cream + nuts' },
  { emoji: '🍚🥛', answer: 'Kheer', kind: 'sweet', read: 'Rice + milk' },
  { emoji: '🥕🍮', answer: 'Gajar Halwa', kind: 'sweet', read: 'Carrot + a sweet pudding' },
  { emoji: '🌀🍯', answer: 'Jalebi', kind: 'sweet', read: 'Swirls soaked in syrup' },
  { emoji: '🌹🍨', answer: 'Falooda', kind: 'sweet', read: 'Rose + ice cream' },
  // drinks
  { emoji: '🥭🥛', answer: 'Mango Lassi', kind: 'drink', read: 'Mango + yogurt drink' },
  { emoji: '🫖🫚', answer: 'Masala Chai', kind: 'drink', read: 'Teapot + ginger — spiced milky tea' },
  { emoji: '🍋🫧', answer: 'Fresh Lime Soda', kind: 'drink', read: 'Lime + bubbles' },
  { emoji: '☕🥛', answer: 'Filter Coffee', kind: 'drink', read: 'Coffee + milk, South Indian style' },
  { emoji: '🥛🌰', answer: 'Thandai', kind: 'drink', read: 'Milk + nuts' },
]
