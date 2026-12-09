// A combo deal: what's in it, was/now price, add in one tap.
import { Plus } from 'lucide-react'
import { formatINR } from '../../store/selectors.js'
import { haptic } from '../../ui/hooks.js'
import { toast } from '../../ui/toast.js'
import { Button, Pill, VegMark } from '../../ui/kit.jsx'
import { addToCart, openCart } from '../cart/useCart.js'
import { comboAvailable } from './menuView.js'

export default function ComboCard({ s, combo }) {
  const dishes = combo.items.map((id) => s.menu.items[id]).filter(Boolean)
  const ok = comboAvailable(s, combo)
  const save = Math.max(0, (combo.was ?? 0) - combo.price)
  const add = () => {
    haptic(12)
    addToCart({ kind: 'combo', comboId: combo.id, qty: 1 })
    toast(`Added ${combo.name}`, { tone: 'success', action: { label: 'View cart', onClick: openCart } })
  }
  return (
    <li className="rounded-3xl bg-linear-to-br from-[#fffaec] to-[#ffefc2] p-4 shadow-clay ring-1 ring-saffron-200">
      <div className="flex items-start gap-3">
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white text-[30px] shadow-clay ring-1 ring-saffron-200" aria-hidden="true">
          {combo.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <VegMark veg={dishes.every((d) => d.veg)} />
            <h3 className="truncate text-[16px] font-extrabold tracking-[-0.02em] text-ink-900">{combo.name}</h3>
          </div>
          <ul className="mt-1.5 space-y-0.5">
            {dishes.map((d) => (
              <li key={d.id} className="flex items-center gap-1.5 text-[13px] text-ink-700">
                <span aria-hidden="true">{d.emoji}</span>
                <span className={d.available ? '' : 'text-ink-500 line-through'}>{d.name}</span>
                {!d.available && <span className="text-[11.5px] font-semibold text-tomato-700">sold out</span>}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <span className="font-gmono text-[18px] font-bold text-ink-900">{formatINR(combo.price)}</span>
        {combo.was > combo.price && (
          <span className="font-gmono text-[13.5px] text-ink-500 line-through">
            <span className="sr-only">was </span>
            {formatINR(combo.was)}
          </span>
        )}
        {save > 0 && <Pill tint="basil">Save {formatINR(save)}</Pill>}
        <span className="flex-1" />
        {ok ? (
          <Button size="sm" icon={Plus} onClick={add} aria-label={`Add ${combo.name}`}>
            Add
          </Button>
        ) : (
          <Pill tint="neutral">Not available</Pill>
        )}
      </div>
    </li>
  )
}
