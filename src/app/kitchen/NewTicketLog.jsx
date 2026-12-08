import { ANNOUNCE_MS, newTicketText } from './kitchen.js'

/**
 * Screen-reader log of tickets sent in the last minute — one line per ticket,
 * added once, so each new ticket is announced politely exactly once. Built
 * from dispatch times, so it works whoever sent the order (staff tab or autopilot).
 */
export default function NewTicketLog({ orders, stations, now }) {
  const lines = Object.values(orders)
    .filter((o) => o.dispatchedAt && !o.servedAt && now - o.dispatchedAt < ANNOUNCE_MS)
    .sort((a, b) => a.dispatchedAt - b.dispatchedAt)
    .map((o) => ({ id: o.id, text: newTicketText(o, stations) }))
    .filter((l) => l.text)
  return (
    <div role="log" aria-live="polite" aria-relevant="additions" aria-label="New tickets" className="sr-only">
      {lines.map((l) => (
        <p key={l.id}>{l.text}</p>
      ))}
    </div>
  )
}
