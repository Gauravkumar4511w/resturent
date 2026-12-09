// Toast + vibrate when a new order or a guest request arrives (from any phone). The first state
// seen (and the state right after a demo reset) is the baseline, so old items never toast.
import { useEffect, useRef } from 'react'
import { useStore } from '../store/store.js'
import { toast } from '../ui/toast.js'
import { haptic } from '../ui/hooks.js'
import { navigate } from '../ui/nav.js'
import { arrivalKeys, newArrivals } from './lib/alerts.js'
import { requestMeta, tableLabel } from './lib/owner.js'

export function useOwnerAlerts() {
  const s = useStore()
  const seen = useRef(null)

  useEffect(() => {
    if (!seen.current || seen.current.createdAt !== s.createdAt) {
      seen.current = { createdAt: s.createdAt, keys: arrivalKeys(s) }
      return
    }
    const { orders, requests, keys } = newArrivals(seen.current.keys, s)
    seen.current.keys = keys
    const total = orders.length + requests.length
    if (!total) return
    haptic(requests.length ? 60 : 35)
    if (total > 2) {
      toast(`${total} new things need you`, { action: { label: 'View', onClick: () => navigate('/o/home') } })
      return
    }
    orders.forEach((o) =>
      toast(`New order ${o.id} from ${tableLabel(o.table)}`, {
        action: { label: 'View', onClick: () => navigate('/o/orders?tab=new') },
        ms: 4500,
      }),
    )
    requests.forEach((q) =>
      toast(`${tableLabel(q.table)} asked for ${requestMeta(q.type).label.toLowerCase()}`, {
        action: { label: 'View', onClick: () => navigate('/o/tables') },
        ms: 4500,
      }),
    )
  }, [s])
}
