import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

// One shared timer per interval; components subscribe through useNow(ms).
const clocks = new Map()
function getClock(ms) {
  let c = clocks.get(ms)
  if (c) return c
  const state = { now: Date.now(), listeners: new Set(), timer: null }
  c = {
    get: () => state.now,
    subscribe: (l) => {
      state.listeners.add(l)
      if (!state.timer) {
        state.timer = setInterval(() => {
          state.now = Date.now()
          state.listeners.forEach((x) => x())
        }, ms)
      }
      return () => {
        state.listeners.delete(l)
        if (!state.listeners.size) {
          clearInterval(state.timer)
          state.timer = null
        }
      }
    },
  }
  clocks.set(ms, c)
  return c
}

/** Current time (ms), re-rendering every `ms`. */
export function useNow(ms = 1000) {
  const c = getClock(ms)
  return useSyncExternalStore(c.subscribe, c.get, c.get)
}

/** true for `ms` after `trigger` changes (for flash/pulse feedback). */
export function useFlash(trigger, ms = 1600) {
  const [on, setOn] = useState(false)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    setOn(true)
    const t = setTimeout(() => setOn(false), ms)
    return () => clearTimeout(t)
  }, [trigger, ms])
  return on
}

/** Short vibration on Android (no-op elsewhere). */
export function haptic(ms = 12) {
  try {
    navigator.vibrate?.(ms)
  } catch {
    /* ignore */
  }
}
