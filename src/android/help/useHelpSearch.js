// Search text for a help screen, mirrored into the URL (?q=…) so it survives opening a topic
// and coming back with the back arrow.
import { useState } from 'react'
import { navigate } from '../ui/nav.js'

export function useHelpSearch(basePath, initial = '') {
  const [q, setQ] = useState(initial)
  const change = (next) => {
    setQ(next)
    const t = next.trim()
    navigate(t ? `${basePath}?q=${encodeURIComponent(next)}` : basePath, { replace: true })
  }
  return [q, change]
}
