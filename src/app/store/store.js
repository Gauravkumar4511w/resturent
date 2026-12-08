// Tiny client-side store that stands in for the backend (Express + MongoDB)
// and the Socket.IO channel. State lives in localStorage, so every open tab
// (guest phone, staff console, KDS, manager) sees the same data, and the
// browser's `storage` event pushes each change to the other tabs instantly.
//
// Read:   const s = useStore()            (re-renders on every change)
//         const x = useStore((s) => s.orders)
// Write:  use the functions in actions.js — never mutate state directly.

import { useSyncExternalStore } from 'react'
import { createSeedState, STATE_VERSION } from './seed.js'

const KEY = 'embertable-app-v1'
const listeners = new Set()

function parse(raw) {
  try {
    const s = JSON.parse(raw)
    return s && s.version === STATE_VERSION ? s : null
  } catch {
    return null
  }
}

function readStorage() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? parse(raw) : null
  } catch {
    return null
  }
}

function writeStorage(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    /* storage full / blocked — keep working in memory */
  }
}

let state = readStorage()
if (!state) {
  state = createSeedState(Date.now())
  writeStorage(state)
}

function emit() {
  listeners.forEach((l) => l())
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return
    const next = e.newValue ? parse(e.newValue) : null
    state = next ?? createSeedState(Date.now())
    emit()
  })
}

export function getState() {
  return state
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/**
 * Apply a change. `mutator(draft)` edits a fresh deep copy of the latest state
 * (re-read from storage so two tabs never overwrite each other) and may return
 * a value, which update() returns. Return `false` from the mutator to cancel.
 */
export function update(mutator) {
  const base = readStorage() ?? state
  const draft = structuredClone(base)
  const result = mutator(draft)
  if (result === false) return false
  draft.rev = (base.rev ?? 0) + 1
  state = draft
  writeStorage(draft)
  emit()
  return result
}

/** Replace everything with a fresh seed (Reset demo). */
export function resetState() {
  state = createSeedState(Date.now())
  writeStorage(state)
  emit()
}

/** React hook. Pass a selector to pick part of the state (computed on every change). */
export function useStore(selector) {
  const s = useSyncExternalStore(subscribe, getState, getState)
  return selector ? selector(s) : s
}
