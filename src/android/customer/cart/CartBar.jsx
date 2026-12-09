// Sticky cart bar above the navigation bar ("3 items · ₹640 · View cart").
import { ChevronRight, ShoppingBag, TriangleAlert } from 'lucide-react'
import { formatINR } from '../../store/selectors.js'
import { useStore } from '../../store/store.js'
import { haptic } from '../../ui/hooks.js'
import { useCart } from './useCart.js'
import { priceCart } from './cart.js'

export function CartBar({ onOpen }) {
  const s = useStore()
  const cart = useCart()
  if (!cart.lines.length) return null
  const p = priceCart(s, cart)
  const label = p.count ? `${p.count} ${p.count === 1 ? 'item' : 'items'} · ${formatINR(p.subtotal)}` : 'Nothing can be ordered'
  return (
    <div className="pointer-events-none absolute inset-x-3 bottom-[82px] z-30 animate-pop-in">
      <button
        type="button"
        onClick={() => {
          haptic(10)
          onOpen()
        }}
        className="pointer-events-auto flex h-14 w-full cursor-pointer items-center gap-3 rounded-2xl bg-linear-to-b from-ink-700 to-ink-900 px-4 text-left text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_4px_0_#000,0_16px_26px_-12px_rgb(29_25_21/0.6)] transition active:translate-y-1"
      >
        <span className="relative grid size-9 shrink-0 place-items-center rounded-xl bg-white/12">
          <ShoppingBag className="size-5" aria-hidden="true" />
          {p.blocked.length > 0 && <TriangleAlert className="absolute -top-1.5 -right-1.5 size-4 fill-saffron-300 text-ink-900" aria-hidden="true" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-gmono text-[15px] font-bold">{label}</span>
          {p.blocked.length > 0 && <span className="block truncate text-[12px] font-semibold text-saffron-200">{p.blocked.length} sold out — check your cart</span>}
        </span>
        <span className="inline-flex shrink-0 items-center text-[14px] font-bold">
          View cart
          <ChevronRight className="size-5" aria-hidden="true" />
        </span>
      </button>
    </div>
  )
}

/** Room at the end of a scrolling screen so the cart bar never covers the last item. */
export function CartSpacer() {
  const cart = useCart()
  return cart.lines.length ? <div className="h-20" aria-hidden="true" /> : null
}
