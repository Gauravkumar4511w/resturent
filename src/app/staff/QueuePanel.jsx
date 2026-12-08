import { CircleCheck } from 'lucide-react'

/**
 * Frame for one action queue: icon, heading with a live count, a one-line hint,
 * an optional header action, the list, and a calm empty state.
 * The heading takes focus (tabIndex -1) when the item you acted on leaves the list.
 */
export default function QueuePanel({ id, title, Icon, tint, countCls, count, hint, action, empty, footer, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="card scroll-mt-36 overflow-hidden xl:scroll-mt-28">
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3">
        <span className={`grid size-10 shrink-0 place-items-center rounded-2xl ${tint}`}>
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id={`${id}-h`} tabIndex={-1} className="flex items-center gap-2 font-display text-lg leading-tight font-bold tracking-tight text-ink-900">
            {title}
            <span
              className={`mono inline-grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs font-bold ${count > 0 ? countCls : 'bg-paper-2 text-ink-500 ring-1 ring-line'}`}
            >
              <span className="sr-only">: </span>
              {count}
            </span>
          </h2>
          {hint && <p className="mt-0.5 text-xs text-ink-500">{hint}</p>}
        </div>
        {action}
      </div>
      {count > 0 ? (
        <ul className="divide-y divide-line">{children}</ul>
      ) : (
        <div className="flex items-start gap-3 px-4 py-5 text-sm">
          <CircleCheck className="mt-0.5 size-5 shrink-0 text-basil-600" aria-hidden="true" />
          <p className="text-ink-500">
            <strong className="font-bold text-ink-900">All clear.</strong> {empty}
          </p>
        </div>
      )}
      {footer}
    </section>
  )
}
