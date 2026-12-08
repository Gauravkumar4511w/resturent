import { UtensilsCrossed } from 'lucide-react'
import { Card, Empty } from './Bits.jsx'

/** M4 — the five most-ordered dishes today, ranked, with portions as bars. */
export default function TopDishesCard({ dishes }) {
  const top = Math.max(1, ...dishes.map((d) => d.qty))
  return (
    <Card id="dishes" title="Top dishes today" subtitle="By portions ordered" icon={UtensilsCrossed} tint="bg-tomato-100 text-tomato-700">
      {dishes.length === 0 ? (
        <Empty icon={UtensilsCrossed} title="No orders yet today" />
      ) : (
        <ol className="space-y-3">
          {dishes.map((d, i) => (
            <li key={d.id} className="grid grid-cols-[1.25rem_2rem_minmax(0,1fr)] items-center gap-x-2.5">
              <span className="font-mono text-xs font-bold text-ink-500">{i + 1}</span>
              <span className="grid size-8 place-items-center rounded-xl bg-paper-2 text-base" aria-hidden="true">
                {d.emoji}
              </span>
              <span className="min-w-0">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-sm font-bold text-ink-900">{d.name}</span>
                  <span className="shrink-0 font-mono text-sm text-ink-900">
                    {d.qty}
                    <span className="sr-only"> portions</span>
                  </span>
                </span>
                <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-ocean-100" aria-hidden="true">
                  <span className="block h-full rounded-full bg-ocean-500 transition-[width] duration-500" style={{ width: `${(d.qty / top) * 100}%` }} />
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </Card>
  )
}
