import { Flame } from 'lucide-react'

export default function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="grid size-9 place-items-center rounded-xl bg-ember-500 text-char-950 shadow-[0_8px_24px_-8px_var(--color-ember-500)]">
        <Flame className="size-5" strokeWidth={2.4} aria-hidden="true" />
      </span>
      <span className="font-display text-xl font-semibold tracking-tight text-cream-50">
        Ember<span className="text-ember-400">Table</span>
      </span>
    </span>
  )
}
