import { useCallback, useState } from 'react'
import { STATIONS } from '../store/selectors.js'

// Which station this screen shows. A station cook's tablet shows one station;
// the pass / head chef shows all. Read from ?station= first, then the last
// choice saved on this device; every change updates both.

const KEY = 'embertable-kds-station'

function normalize(v) {
  if (!v) return null
  const low = String(v).toLowerCase()
  if (low === 'all') return 'all'
  return STATIONS.find((s) => s.toLowerCase() === low) ?? null
}

function initial() {
  try {
    const fromUrl = normalize(new URLSearchParams(window.location.search).get('station'))
    if (fromUrl) return fromUrl
  } catch {
    /* no window */
  }
  try {
    return normalize(localStorage.getItem(KEY)) ?? 'all'
  } catch {
    return 'all'
  }
}

/** [station, setStation] — station is 'all' | 'Tandoor' | 'Curry' | 'Drinks'. */
export function useStationFilter() {
  const [station, setStation] = useState(initial)
  const choose = useCallback((next) => {
    const v = normalize(next) ?? 'all'
    setStation(v)
    try {
      localStorage.setItem(KEY, v)
    } catch {
      /* storage blocked */
    }
    try {
      const url = new URL(window.location.href)
      if (v === 'all') url.searchParams.delete('station')
      else url.searchParams.set('station', v.toLowerCase())
      window.history.replaceState(window.history.state, '', url)
    } catch {
      /* ignore */
    }
  }, [])
  return [station, choose]
}
