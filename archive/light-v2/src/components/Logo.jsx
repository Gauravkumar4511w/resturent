import { Flame } from 'lucide-react'

export default function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="grid size-9 place-items-center rounded-xl bg-tomato-600 text-white shadow-[0_8px_20px_-8px_var(--color-tomato-600)]">
        <Flame className="size-5" strokeWidth={2.4} aria-hidden="true" />
      </span>
      <span className="font-display text-xl font-bold tracking-tight text-ink-900">
        Ember<span className="text-tomato-600">Table</span>
      </span>
    </span>
  )
}
