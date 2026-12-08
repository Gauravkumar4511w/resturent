import { Banknote, CreditCard, Landmark } from 'lucide-react'

const ICON_MARKS = {
  cash: { Icon: Banknote, cls: 'bg-basil-100 text-basil-700' },
  bank: { Icon: Landmark, cls: 'bg-ocean-100 text-ocean-700' },
  card: { Icon: CreditCard, cls: 'bg-plum-100 text-plum-700' },
}

/**
 * Small tile for a payment method. Apple Pay and Google Pay get plain styled
 * text marks (no brand logos). Decorative: the method name is always written next to it.
 */
export default function MethodMark({ id, className = '' }) {
  const base = `grid h-8 w-11 shrink-0 place-items-center rounded-lg ${className}`
  if (id === 'apple') {
    return (
      <span aria-hidden="true" className={`${base} bg-ink-900 text-[10px] font-extrabold tracking-tight text-white`}>
        Pay
      </span>
    )
  }
  if (id === 'google') {
    return (
      <span aria-hidden="true" className={`${base} bg-white text-[10px] font-extrabold tracking-tight text-ink-900 ring-1 ring-line-strong`}>
        G Pay
      </span>
    )
  }
  const { Icon, cls } = ICON_MARKS[id]
  return (
    <span aria-hidden="true" className={`${base} ${cls}`}>
      <Icon className="size-4" />
    </span>
  )
}
