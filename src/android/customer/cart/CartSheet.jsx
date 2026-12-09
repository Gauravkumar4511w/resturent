// Cart bottom sheet: lines (qty / remove), kitchen note, subtotal → Place order.
import { useState } from 'react'
import { Gift, Send, Trash2 } from 'lucide-react'
import { placeOrder } from '../../store/actions.js'
import { formatINR } from '../../store/selectors.js'
import { navigate } from '../../ui/nav.js'
import { toast } from '../../ui/toast.js'
import { Button, EmptyState, IconButton, Pill, Sheet, Stepper, TextField, VegMark } from '../../ui/kit.jsx'
import { cx } from '../../ui/tints.js'
import { changeQty, emptyCart, removeFromCart, setCartNote, useCart } from './useCart.js'
import { cartLineMeta, kitchenNote, orderLines, priceCart } from './cart.js'

function Line({ l }) {
  const meta = cartLineMeta(l)
  return (
    <li className="flex gap-3 py-3">
      <span className={cx('grid size-12 shrink-0 place-items-center rounded-2xl bg-canvas-2 text-2xl ring-1 ring-line', !l.ok && 'opacity-50 grayscale')} aria-hidden="true">
        {l.emoji}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <VegMark veg={l.veg} />
          <span className={cx('truncate text-[15px] font-bold', l.ok ? 'text-ink-900' : 'text-ink-500 line-through')}>{l.name}</span>
        </div>
        {meta && <p className="mt-0.5 text-[12.5px] leading-snug text-ink-500">{meta}</p>}
        {!l.ok && (
          <p className="mt-1 text-[12.5px] font-bold text-tomato-700" role="status">
            {l.status === 'gone' ? 'No longer on the menu' : 'Sold out'} — it won’t be ordered{l.kind === 'reward' ? ' (remove it to get your points back)' : ''}
          </p>
        )}
        <div className="mt-2 flex items-center justify-between gap-2">
          {l.kind === 'reward' ? (
            <Pill tint="basil">
              <Gift className="size-3.5" aria-hidden="true" />
              Free reward
            </Pill>
          ) : (
            <Stepper size="sm" value={l.qty} min={0} max={20} onChange={(q) => changeQty(l, q)} label={`Quantity of ${l.name}`} />
          )}
          <span className="font-gmono text-[15px] font-bold text-ink-900">{l.kind === 'reward' ? 'Free' : formatINR(l.total)}</span>
        </div>
      </div>
      <IconButton icon={Trash2} label={`Remove ${l.name}`} onClick={() => removeFromCart(l)} className="-mr-2" />
    </li>
  )
}

export default function CartSheet({ c, open, onClose }) {
  const { s, me, table, session, guest } = c
  const cart = useCart()
  const [busy, setBusy] = useState(false)
  if (!open) return null
  const p = priceCart(s, cart)

  const closed = s.restaurant.open === false
  const place = () => {
    if (closed) {
      toast('The kitchen isn’t taking new orders right now. Please ask your waiter.', { tone: 'error' })
      return
    }
    if (!p.ok.length || !session) return
    setBusy(true)
    const id = placeOrder({ table, sessionId: session.id, guestId: me.guestId, guestName: guest?.name || me.name || 'Guest', lines: orderLines(p), note: kitchenNote(p, cart.note) })
    setBusy(false)
    if (!id) {
      toast('We couldn’t send your order. Please try again, or call a waiter.', { tone: 'error' })
      return
    }
    emptyCart({ ordered: p.ok })
    onClose()
    navigate('/c/order')
    const skipped = p.blocked.length ? ` · ${p.blocked.map((l) => l.name).join(', ')} left out (sold out)` : ''
    toast(`Order ${id} placed — the staff will send it to the kitchen${skipped}`, { tone: 'success', ms: 4200 })
  }

  return (
    <Sheet
      open
      onClose={onClose}
      title="Your cart"
      footer={
        cart.lines.length ? (
          <Button block size="lg" icon={Send} loading={busy} disabled={closed || !p.ok.length || busy} onClick={place}>
            {closed ? 'Kitchen closed — not taking orders' : p.ok.length ? `Place order · ${formatINR(p.subtotal)}` : 'Nothing to order'}
          </Button>
        ) : null
      }
    >
      {!cart.lines.length ? (
        <EmptyState
          emoji="🛍️"
          title="Your cart is empty"
          body="Add a few dishes from the menu — they’ll wait here until you place the order."
          action={
            <Button
              variant="light"
              onClick={() => {
                onClose()
                navigate('/c/menu')
              }}
            >
              Browse the menu
            </Button>
          }
        />
      ) : (
        <>
          {p.blocked.length > 0 && (
            <div className="mb-1 rounded-2xl bg-tomato-50 p-3 text-[13.5px] font-semibold text-tomato-800 ring-1 ring-tomato-200" role="alert">
              {p.blocked.length === 1 ? `${p.blocked[0].name} just sold out.` : `${p.blocked.length} items just sold out.`} We’ll leave {p.blocked.length === 1 ? 'it' : 'them'} out of your order.
            </div>
          )}
          <ul className="divide-y divide-line/80" aria-label="Items in your cart">
            {p.lines.map((l) => (
              <Line key={l.id} l={l} />
            ))}
          </ul>
          <TextField className="mt-3" multiline label="Note for the kitchen (optional)" placeholder="e.g. it’s a birthday, please bring a candle" value={cart.note} onChange={(e) => setCartNote(e.target.value)} maxLength={200} />
          <div className="mt-4 space-y-1.5 rounded-2xl bg-white p-4 ring-1 ring-line">
            <div className="flex justify-between text-[15px] font-bold text-ink-900">
              <span>
                Subtotal · {p.count} {p.count === 1 ? 'item' : 'items'}
              </span>
              <span className="font-gmono">{formatINR(p.subtotal)}</span>
            </div>
            <p className="text-[12.5px] text-ink-500">GST ({Math.round((s.restaurant.taxRate ?? 0.05) * 100)}%) is added on the bill. You pay at the end — nothing is charged now.</p>
          </div>
        </>
      )}
    </Sheet>
  )
}
