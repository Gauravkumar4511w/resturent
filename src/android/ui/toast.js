// Snackbar queue. toast('Order sent', { tone: 'success', action: { label: 'View', onClick } })
import { useSyncExternalStore } from 'react'

let items = []
let seq = 0
const listeners = new Set()
const emit = () => listeners.forEach((l) => l())

export function toast(text, { tone = 'default', action = null, ms = 3200 } = {}) {
  const id = ++seq
  items = [...items.slice(-2), { id, text, tone, action }]
  emit()
  setTimeout(() => dismissToast(id), ms)
  return id
}

export function dismissToast(id) {
  items = items.filter((t) => t.id !== id)
  emit()
}

export function useToasts() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => items,
    () => items,
  )
}
