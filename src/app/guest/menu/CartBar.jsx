// Floating "N items · ₹total · View order" bar above the tab bar on the Menu tab.
// Hidden while the cart is empty. Opens the cart review sheet.

import { useState } from 'react'
import { ChevronRight, ShoppingBag } from 'lucide-react'
import { formatINR } from '../../../data/menu.js'
import { usePopOnIncrease } from './motion.js'
import { toast } from '../../ui/toast.js'
import { useGuest } from '../guestContext.js'
import CartSheet from './CartSheet.jsx'
import { afterRender, focusMainHeading } from './focus.js'
import { itemsLabel } from './menuData.js'

export default function CartBar() {
  const g = useGuest()
  const [open, setOpen] = useState(false)
  const badgeRef = usePopOnIncrease(g.cartCount)
  const count = g.cartCount

  const close = () => {
    setOpen(false)
    // If the cart was emptied in the sheet, the bar (and the button focus would return to) is gone.
    if (!count) afterRender(focusMainHeading)
  }

  const placed = (orderId) => {
    setOpen(false)
    // Placed, not dispatched: staff still send it to the kitchen (matches orderModel's "Order received").
    toast(`Order ${orderId} placed. Staff will send it to the kitchen.`, { tone: 'success', ms: 3200 })
    g.setTab('order')
    afterRender(focusMainHeading)
  }

  return (
    <>
      {count > 0 && (
        <div className="bg-linear-to-t from-white via-white/80 to-white/0 px-3 pt-2 pb-2">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            className="flex w-full animate-pop-in cursor-pointer items-center gap-3 rounded-2xl bg-tomato-600 py-2.5 pr-3 pl-2.5 text-left text-white shadow-[0_14px_30px_-12px_var(--color-tomato-600)] transition hover:bg-tomato-700 active:scale-[0.99]"
          >
            <span className="relative grid size-10 shrink-0 place-items-center rounded-xl bg-white/15">
              <ShoppingBag className="size-5" aria-hidden="true" />
              <span
                ref={badgeRef}
                className="mono absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-[11px] font-extrabold text-tomato-700 ring-2 ring-tomato-600"
                aria-hidden="true"
              >
                {count}
              </span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] leading-tight font-extrabold">
                {itemsLabel(count)} · <span className="mono">{formatINR(g.cartTotal)}</span>
              </span>
              <span className="block text-xs font-semibold">Not sent yet</span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-white px-3 py-1.5 text-[13px] font-extrabold text-tomato-700">
              View order
              <ChevronRight className="size-4" aria-hidden="true" />
            </span>
          </button>
        </div>
      )}
      <CartSheet open={open} onClose={close} onPlaced={placed} />
    </>
  )
}
