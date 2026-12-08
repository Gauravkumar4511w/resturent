import { ListChecks } from 'lucide-react'

/** "All day" — how many of each dish are still to cook across the open tickets on screen. */
export default function AllDay({ rows, scope }) {
  return (
    <section aria-labelledby="allday-h" className="border-b border-line bg-white px-4 py-2.5 lg:px-6">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h2 id="allday-h" className="flex shrink-0 items-center gap-2 text-sm font-extrabold tracking-wider text-ink-900 uppercase">
          <ListChecks className="size-4 text-tomato-700" aria-hidden="true" />
          All day
          <span className="text-xs font-semibold tracking-normal text-ink-500 normal-case">still to cook · {scope}</span>
        </h2>
        {rows.length === 0 ? (
          <p className="text-sm font-semibold text-ink-500">Nothing waiting — every open dish is ready.</p>
        ) : (
          <ul className="flex min-w-0 flex-wrap gap-2">
            {rows.map((r) => (
              <li key={r.dishId} className="inline-flex items-center gap-2 rounded-xl bg-paper-2 py-1 pr-3 pl-2 ring-1 ring-line">
                <span className="mono grid min-w-8 place-items-center rounded-lg bg-ink-900 px-1.5 text-lg leading-7 font-bold text-white">{r.qty}</span>
                <span aria-hidden="true">{r.emoji}</span>
                <span className="text-sm font-bold text-ink-900">{r.name}</span>
                {r.cooking > 0 && <span className="text-xs font-bold text-tomato-700">{r.cooking === r.qty ? 'all cooking' : `${r.cooking} cooking`}</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
