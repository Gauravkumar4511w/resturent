// Demo-request form: options, validation and the "what happens next" steps.
// The form is a demo — nothing is sent anywhere.

export const TABLE_OPTIONS = [
  { value: '1-10', label: '1–10 tables' },
  { value: '11-25', label: '11–25 tables' },
  { value: '26-50', label: '26–50 tables' },
  { value: '50+', label: 'More than 50 tables' },
]

export const EMPTY_FORM = { name: '', restaurant: '', email: '', tables: '' }

/** Order fields are checked in, so focus goes to the first problem. */
export const FIELD_ORDER = ['name', 'restaurant', 'email', 'tables']

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Returns { field: message } for every invalid field. */
export function validateDemo(v) {
  const e = {}
  if (!v.name.trim()) e.name = 'Enter your name.'
  if (!v.restaurant.trim()) e.restaurant = "Enter your restaurant's name."
  if (!v.email.trim()) e.email = 'Enter your work email.'
  else if (!EMAIL_RE.test(v.email.trim())) e.email = 'Enter an email like name@restaurant.com.'
  if (!v.tables) e.tables = 'Choose how many tables you have.'
  return e
}

export const DEMO_STEPS = [
  { title: 'We load your menu', text: 'Your dishes, prices, allergens and tables, set up for you.' },
  { title: 'You scan and order', text: 'Scan a table QR with your own phone and place a test order.' },
  { title: 'Your team sees it land', text: 'Watch it reach the staff console and kitchen display live.' },
]
