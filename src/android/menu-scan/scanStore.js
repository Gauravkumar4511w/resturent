// AI menu scan — the one extra store action this feature needs (written with update(), like
// store/actions.js). Retrying a failed scan reuses its history entry instead of adding another.
import { update } from '../store/store.js'

/** Put a failed scan back into 'processing' for a retry. Returns false if it no longer exists. */
export function restartScan(id, { pages, thumb } = {}) {
  return update((s) => {
    const sc = s.menuScans.find((x) => x.id === id)
    if (!sc) return false
    Object.assign(sc, { status: 'processing', error: null, at: Date.now(), pages: pages ?? sc.pages, thumb: thumb ?? sc.thumb })
  })
}
