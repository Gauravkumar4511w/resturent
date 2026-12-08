import { useEffect, useState } from 'react'

/** Elapsed mm:ss since a timestamp, ticking every second. */
export function useElapsed(since, running = true) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [running])
  const s = Math.max(0, Math.floor((now - since) / 1000))
  return { seconds: s, label: `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` }
}
