// This phone's identity and preferences (NOT shared between phones — the restaurant state is in
// the store). In the showcase each iframe is one phone, named by `?device=`; on a real phone or in
// the APK there's one device, 'phone'.
//
// const me = useDevice()   → { deviceId, role, guestId, name, table, sessionId, memberId, email, ownerAuthed, onboarded }
// setDevice({ table: 'T5' }) merges a patch.
//
// First-run presets (used by the showcase): ?device=diner-a&as=customer&table=T5&name=Aarav
// or &as=owner. Presets apply only when the device has no saved prefs yet (or with &reset=1).

import { useSyncExternalStore } from 'react'

const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams()
export const DEVICE_ID = (params.get('device') || 'phone').replace(/[^a-z0-9_-]/gi, '').slice(0, 32) || 'phone'
const KEY = `embertable-android-device:${DEVICE_ID}`
export const IN_SHOWCASE = params.has('device')

const listeners = new Set()

function newGuestId() {
  return `g-${DEVICE_ID}-${Math.random().toString(36).slice(2, 7)}`
}

function defaults() {
  return { deviceId: DEVICE_ID, role: null, guestId: newGuestId(), name: '', table: null, sessionId: null, memberId: null, email: '', ownerAuthed: false, onboarded: false }
}

function read() {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null
    return raw ? { ...defaults(), ...JSON.parse(raw), deviceId: DEVICE_ID } : null
  } catch {
    return null
  }
}

function write(d) {
  try {
    localStorage.setItem(KEY, JSON.stringify(d))
  } catch {
    /* ignore */
  }
}

let device = params.get('reset') === '1' ? null : read()
if (!device) {
  device = defaults()
  const as = params.get('as')
  if (as === 'customer' || as === 'owner') {
    device.role = as
    device.onboarded = true
    if (as === 'owner') device.ownerAuthed = true
    if (params.get('table')) device.table = params.get('table').toUpperCase()
    if (params.get('name')) device.name = params.get('name').slice(0, 24)
  }
  write(device)
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      device = read() ?? defaults()
      listeners.forEach((l) => l())
    }
  })
}

export function getDevice() {
  return device
}

export function setDevice(patch) {
  device = { ...device, ...(typeof patch === 'function' ? patch(device) : patch) }
  write(device)
  listeners.forEach((l) => l())
  return device
}

/** Forget everything about this phone (sign out / leave). Keeps the same device id. */
export function resetDevice() {
  device = defaults()
  write(device)
  listeners.forEach((l) => l())
}

function subscribe(l) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useDevice() {
  return useSyncExternalStore(subscribe, getDevice, getDevice)
}

/** Clear every phone's saved prefs and carts (showcase "Reset demo"). */
export function clearAllDevices() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith('embertable-android-device:') || k.startsWith('embertable-android-cart:'))
      .forEach((k) => localStorage.removeItem(k))
  } catch {
    /* ignore */
  }
}
