import { useLayoutEffect, useRef } from 'react'

/**
 * Keeps keyboard focus inside a station column when the focused ticket goes
 * away — bumped here, bumped by another tab or the autopilot, recalled, or
 * served. Tickets live in two zones:
 *   'active' – open tickets (focus target: the ticket <article>)
 *   'bumped' – the Bumped rail (focus target: its Recall button)
 * Wrap focus targets in an element with data-zone / data-order and register
 * them with ref={register(zone, orderId)}.
 *
 * When focus is lost:
 *   - the same ticket still exists (e.g. its Start button vanished) → its primary button
 *   - a recalled ticket moved back to 'active' → that ticket
 *   - otherwise → the ticket now at the same position, the previous one, or the heading
 */
export function useFocusRescue(activeIds, bumpedIds, headingRef) {
  const nodes = useRef(new Map())
  const last = useRef(null)

  const register = (zone, id) => (el) => {
    const k = `${zone}:${id}`
    if (el) nodes.current.set(k, el)
    return () => {
      if (nodes.current.get(k) === el) nodes.current.delete(k)
    }
  }

  const onFocus = (e) => {
    const holder = e.target.closest?.('[data-zone]')
    if (!holder) {
      last.current = null
      return
    }
    const zone = holder.dataset.zone
    const id = holder.dataset.order
    const list = zone === 'active' ? activeIds : bumpedIds
    last.current = { el: e.target, zone, id, index: list.indexOf(id) }
  }

  const onBlur = (e) => {
    // Focus moved somewhere else on purpose — stop tracking.
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) last.current = null
  }

  /** Arrow-key travel between open tickets. */
  const move = (id, delta) => {
    const i = activeIds.indexOf(id)
    const next = activeIds[i + delta]
    if (next) nodes.current.get(`active:${next}`)?.focus()
  }

  useLayoutEffect(() => {
    const lf = last.current
    if (!lf || lf.el.isConnected) return
    const ae = document.activeElement
    if (ae && ae !== document.body) return
    last.current = null
    const get = (zone, id) => (id ? nodes.current.get(`${zone}:${id}`) : null)
    const list = lf.zone === 'active' ? activeIds : bumpedIds
    let target = null
    if (list.includes(lf.id)) {
      const holder = get(lf.zone, lf.id)
      target = holder?.querySelector?.('[data-primary]') ?? holder
    } else if (lf.zone === 'bumped' && activeIds.includes(lf.id)) {
      target = get('active', lf.id)
    } else if (list.length) {
      target = get(lf.zone, list[Math.min(Math.max(lf.index, 0), list.length - 1)])
    } else if (lf.zone === 'bumped' && activeIds.length) {
      target = get('active', activeIds[0])
    }
    ;(target ?? headingRef.current)?.focus()
  })

  return { register, onFocus, onBlur, move }
}
