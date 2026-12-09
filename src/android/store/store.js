// EmberTable for Android — the shared store.
//
// Stands in for the backend (Express + MongoDB) and the Socket.IO channel, exactly like the web
// app's store in src/app/store, but self-contained so the Android build ships only this.
// State lives in localStorage under its own key, so every open phone (each showcase iframe or
// browser tab is one "phone") sees the same restaurant, and the browser's `storage` event pushes
// each change to the other phones instantly.
//
// Read:   const s = useStore()                 (re-renders on every change)
//         const orders = useStore((s) => s.orders)
// Write:  call the functions in actions.js / games.js (or your own module that uses update()).
//         Never mutate state directly.
//
// Node-safe: without localStorage (node --test) it keeps state in memory.

import { useSyncExternalStore } from 'react'
import { createSeedState, STATE_VERSION } from './seed.js'

export const STORE_KEY = 'embertable-android-v1'
const listeners = new Set()
const hasStorage = (() => {
  try {
    return typeof localStorage !== 'undefined' && localStorage !== null
  } catch {
    return false
  }
})()

function parse(raw) {
  try {
    const s = JSON.parse(raw)
    return s && s.version === STATE_VERSION ? s : null
  } catch {
    return null
  }
}

function readStorage() {
  if (!hasStorage) return null
  try {
    const raw = localStorage.getItem(STORE_KEY)
    return raw ? parse(raw) : null
  } catch {
    return null
  }
}

function writeStorage(s) {
  if (!hasStorage) return
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(s))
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
    if (e.key !== STORE_KEY) return
    const next = e.newValue ? parse(e.newValue) : null
    state = next ?? createSeedState(Date.now())
    emit()
  })
}

export function getState() {
  return state
}

export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/**
 * Apply a change. `mutator(draft)` edits a fresh deep copy of the latest state (re-read from
 * storage so two phones never overwrite each other) and may return a value, which update()
 * returns. Return `false` from the mutator to cancel (nothing is written).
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
  return result === undefined ? true : result
}

/** Replace everything with a fresh seed (Settings → Reset demo, or the showcase's Reset). */
export function resetState(now = Date.now()) {
  state = createSeedState(now)
  writeStorage(state)
  emit()
  return state
}

/** React hook. Pass a selector to pick part of the state (computed on every change). */
export function useStore(selector) {
  const s = useSyncExternalStore(subscribe, getState, getState)
  return selector ? selector(s) : s
}
