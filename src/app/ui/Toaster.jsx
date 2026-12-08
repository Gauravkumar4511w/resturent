import { useEffect, useState } from 'react'
import { CircleCheck, Info, TriangleAlert } from 'lucide-react'
import { onToast } from './toast.js'

const TONE = {
  default: { cls: 'bg-ink-900 text-white', Icon: Info },
  success: { cls: 'bg-basil-600 text-white', Icon: CircleCheck },
  warning: { cls: 'bg-saffron-300 text-ink-900', Icon: TriangleAlert },
}

/** Renders toasts from toast(). `className` positions the stack (default: bottom centre). */
export default function Toaster({ className = 'bottom-24 left-1/2 -translate-x-1/2' }) {
  const [items, setItems] = useState([])
  useEffect(
    () =>
      onToast((t) => {
        setItems((xs) => [...xs.slice(-2), t])
        setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== t.id)), t.ms)
      }),
    [],
  )
  return (
    <div role="status" aria-live="polite" className={`pointer-events-none fixed z-[60] flex w-[min(92vw,380px)] flex-col items-center gap-2 ${className}`}>
      {items.map((t) => {
        const { cls, Icon } = TONE[t.tone] ?? TONE.default
        return (
          <div key={t.id} className={`flex w-full animate-pop-in items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-bold shadow-lift ${cls}`}>
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0">{t.message}</span>
          </div>
        )
      })}
    </div>
  )
}
