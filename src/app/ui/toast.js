// Minimal toast bus. Call toast('Copied') from anywhere; <Toaster/> renders them
// (mounted once by each app shell) and announces them politely to screen readers.

const listeners = new Set()
let nextId = 1

/** Show a short message. tone: 'default' | 'success' | 'warning' */
export function toast(message, { tone = 'default', ms = 2600 } = {}) {
  const t = { id: nextId++, message, tone, ms }
  listeners.forEach((l) => l(t))
  return t.id
}

export function onToast(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
