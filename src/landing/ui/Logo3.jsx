import { Flame } from 'lucide-react'

/** v3 wordmark: a raised clay flame tile + "EmberTable" in Geist. */
export default function Logo3({ className = '', size = 'md' }) {
  const tile = size === 'lg' ? 'size-12 rounded-2xl [&>svg]:size-6' : 'size-9 rounded-xl [&>svg]:size-5'
  const word = size === 'lg' ? 'text-3xl' : 'text-[1.3rem]'
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        className={`grid place-items-center bg-linear-to-b from-tomato-500 to-tomato-700 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_3px_0_var(--color-tomato-800),0_10px_18px_-8px_rgb(211_64_26/0.6)] ${tile}`}
      >
        <Flame strokeWidth={2.4} aria-hidden="true" />
      </span>
      <span className={`font-geist font-extrabold tracking-[-0.04em] text-ink-900 ${word}`}>
        Ember<span className="text-tomato-600">Table</span>
      </span>
    </span>
  )
}
