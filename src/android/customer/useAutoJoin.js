// Phones that already know their table (showcase presets: ?as=customer&table=T5&name=Aarav, or a
// phone whose session vanished after a demo reset) join it straight away — no prompts.
import { useEffect, useRef } from 'react'
import { setDevice } from '../device.js'
import { joinTable } from '../store/actions.js'
import { tableLabel } from '../store/selectors.js'
import { toast } from '../ui/toast.js'

/** Returns true while this phone should be (re)joining its table. */
export function useAutoJoin(c) {
  const tried = useRef('')
  const { table, sessionId, guestId, name } = c.me
  const need = !c.session && !c.closed && !!table
  const restaurant = c.s.restaurant.name

  useEffect(() => {
    if (!need) return
    const key = `${table}|${sessionId}|${guestId}`
    if (tried.current === key) return
    tried.current = key
    const res = joinTable({ table, guestId, name: name || 'Guest' })
    if (res) {
      setDevice({ sessionId: res.sessionId })
      toast(`You’re at ${tableLabel(table)} · ${restaurant}`, { tone: 'success' })
    } else {
      setDevice({ table: null, sessionId: null })
      toast(`We couldn’t find ${tableLabel(table)} — scan the code on your table.`, { tone: 'error' })
    }
  }, [need, table, sessionId, guestId, name, restaurant])

  return need
}
