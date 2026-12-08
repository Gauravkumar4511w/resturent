// Cart review: every line with its options, quantity, remove, a note for the
// kitchen, the subtotal and "Place order" (the only thing that reaches staff).

import { useId, useRef, useState } from 'react'
import { Gift, Info, ShoppingBag, Trash2, TriangleAlert } from 'lucide-react'
import { byId, formatINR } from '../../../data/menu.js'
import { placeOrder, refundReward } from '../../store/actions.js'
import Sheet from '../../ui/Sheet.jsx'
import { toast } from '../../ui/toast.js'
import { useSessionState } from '../../ui/hooks.js'
import { useGuest } from '../guestContext.js'
import { CATEGORY_TILE, COMBO_TILE, NAME_MAX, NOTE_MAX, allergenText, cartAllergens, itemsLabel, lineDetail, refundablePoints } from './menuData.js'
import { EmojiTile, QtyStepper } from './parts.jsx'
import { afterRender } from './focus.js'

const tileFor = (line) =>
  line.kind === 'combo' ? COMBO_TILE : line.kind === 'reward' ? 'bg-basil-50 ring-basil-200' : (CATEGORY_TILE[byId[line.dishId]?.category] ?? 'bg-paper-2 ring-line')

function CartLine({ line, onQty, onRemove }) {
  const reward = line.kind === 'reward'
  const detail = lineDetail(line)
  const refund = refundablePoints(line)
  return (
    <li className="flex gap-3 py-4">
      <EmojiTile emoji={line.emoji || (reward ? '🎁' : '🍽️')} tone={tileFor(line)} size="sm" />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p className="min-w-0 text-[15px] leading-snug font-bold text-ink-900">{line.name}</p>
          <p className="mono shrink-0 text-sm font-bold text-ink-900">
            {reward ? <span className="text-basil-700">Free</span> : formatINR(line.unit * line.qty)}
          </p>
        </div>
        {detail && (
          <p className={`mt-0.5 text-[13px] leading-snug ${reward ? 'font-semibold text-basil-700' : 'text-ink-500'}`}>
            {reward && <Gift className="mr-1 inline size-3.5 align-[-2px]" aria-hidden="true" />}
            {detail}
          </p>
        )}
        {!reward && line.qty > 1 && <p className="mono mt-0.5 text-xs text-ink-500">{formatINR(line.unit)} each</p>}
        {refund > 0 && <p className="mt-0.5 text-xs text-ink-500">If you remove it, your {refund} points come back.</p>}
        <div className="mt-2.5 flex items-center justify-between gap-2">
          {reward ? (
            <span className="mono text-xs font-bold text-ink-700">Qty 1</span>
          ) : (
            <QtyStepper value={line.qty} onChange={onQty} label={`Quantity of ${line.name}`} size="sm" />
          )}
          <button
            type="button"
            data-remove=""
            onClick={onRemove}
            aria-label={refund ? `Remove ${line.reward || line.name} and return ${refund} points` : `Remove ${line.name}`}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold text-ink-700 transition hover:bg-tomato-50 hover:text-tomato-700"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            Remove
          </button>
        </div>
      </div>
    </li>
  )
}

/** The cart review sheet. Stays mounted (closed) so it can open over the menu at any time. */
export default function CartSheet({ open, onClose, onPlaced }) {
  const g = useGuest()
  const noteKey = `et-note-${g.table}`
  const [note, setNote] = useSessionState(noteKey, '')
  const [nameDraft, setNameDraft] = useState('')
  const listRef = useRef(null)
  const emptyRef = useRef(null)
  const noteId = useId()
  const nameId = useId()
  const empty = g.cart.length === 0
  const allergens = cartAllergens(g.cart)
  const tableNo = g.table.slice(1)

  const remove = (line, index) => {
    g.removeLine(line.lineId)
    // A redeemed free item gives its points back when it leaves the cart.
    const points = refundablePoints(line)
    if (points && refundReward(line.memberId, { points, label: line.reward || line.name })) {
      toast(`${points} points returned to your rewards`, { tone: 'success' })
    } else {
      toast(`Removed ${line.name}`)
    }
    // The focused button just disappeared: move to the next line, or the empty state.
    afterRender(() => {
      const buttons = listRef.current?.querySelectorAll('[data-remove]') ?? []
      const next = buttons[Math.min(index, buttons.length - 1)]
      if (next) next.focus()
      else emptyRef.current?.focus()
    })
  }

  const place = () => {
    if (empty || !g.sessionId) return
    const name = (nameDraft.trim() || g.me.name || '').slice(0, NAME_MAX)
    if (name && name !== g.me.name) g.setName(name)
    const id = placeOrder({
      table: g.table,
      sessionId: g.sessionId,
      guestId: g.me.guestId,
      guestName: name || 'Guest',
      lines: g.cart,
      note: note.trim(),
    })
    if (!id) {
      toast('The order didn’t go through. Please try again.', { tone: 'warning' })
      return
    }
    g.clearCart()
    setNote('')
    try {
      sessionStorage.removeItem(noteKey)
    } catch {
      /* ignore */
    }
    onPlaced(id)
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Your order"
      subtitle={empty ? `Table ${tableNo}` : `Table ${tableNo} · ${itemsLabel(g.cartCount)} · not sent yet`}
      footer={
        empty ? null : (
          <div>
            <p className="mb-2.5 flex items-start gap-2 text-xs leading-snug font-semibold text-ink-700">
              <Info className="mt-px size-3.5 shrink-0 text-ocean-700" aria-hidden="true" />
              Nothing reaches the kitchen until you place the order.
            </p>
            <button type="button" onClick={place} disabled={!g.sessionId} className="btn-primary w-full py-3.5 text-[15px]">
              Place order · <span className="mono">{formatINR(g.cartTotal)}</span>
            </button>
          </div>
        )
      }
    >
      {empty ? (
        <div className="flex flex-col items-center px-2 py-10 text-center">
          <span className="grid size-16 place-items-center rounded-2xl bg-paper-2 text-ink-700 ring-1 ring-line">
            <ShoppingBag className="size-7" aria-hidden="true" />
          </span>
          <h3 ref={emptyRef} tabIndex={-1} className="mt-4 font-display text-lg font-bold text-ink-900">
            Your order is empty
          </h3>
          <p className="mt-1 text-sm text-ink-500">Add dishes from the menu. They wait here until you place the order.</p>
          <button type="button" onClick={onClose} className="btn-secondary mt-5 px-5 py-2.5">
            Back to the menu
          </button>
        </div>
      ) : (
        <>
          <ul ref={listRef} aria-label="Items in your order" className="-mt-2 divide-y divide-line">
            {g.cart.map((l, i) => (
              <CartLine key={l.lineId} line={l} onQty={(q) => g.setQty(l.lineId, q)} onRemove={() => remove(l, i)} />
            ))}
          </ul>

          {allergens.length > 0 && (
            <p className="mt-1 flex items-start gap-2 rounded-2xl bg-saffron-50 p-3 text-xs leading-snug text-ink-700 ring-1 ring-saffron-200">
              <TriangleAlert className="mt-px size-3.5 shrink-0 text-saffron-700" aria-hidden="true" />
              <span>
                <span className="font-extrabold text-ink-900">Allergens in this order:</span> {allergenText(allergens)}
              </span>
            </p>
          )}

          <div className="mt-5">
            <label htmlFor={noteId} className="flex items-baseline justify-between gap-2 text-sm font-extrabold text-ink-900">
              Note for the kitchen
              <span className="text-xs font-semibold text-ink-500">Optional</span>
            </label>
            <textarea
              id={noteId}
              value={note}
              onChange={(e) => setNote(e.target.value.slice(0, NOTE_MAX))}
              rows={2}
              maxLength={NOTE_MAX}
              placeholder="e.g. No onions in the biryani, please"
              aria-describedby={`${noteId}-count`}
              className="mt-2 block w-full resize-none rounded-2xl bg-white px-3.5 py-3 text-base text-ink-900 ring-1 ring-line-strong transition placeholder:text-ink-500 focus:ring-2 focus:ring-tomato-500 focus:outline-none"
            />
            <p id={`${noteId}-count`} className="mono mt-1 text-right text-[11px] text-ink-500">
              {note.length}/{NOTE_MAX}
            </p>
          </div>

          {!g.me.name && (
            <div className="mt-3">
              <label htmlFor={nameId} className="flex items-baseline justify-between gap-2 text-sm font-extrabold text-ink-900">
                Your name
                <span className="text-xs font-semibold text-ink-500">Optional</span>
              </label>
              <input
                id={nameId}
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value.slice(0, NAME_MAX))}
                maxLength={NAME_MAX}
                autoComplete="given-name"
                placeholder="So your table knows whose dish is whose"
                className="mt-2 block w-full rounded-full bg-white px-4 py-2.5 text-base text-ink-900 ring-1 ring-line-strong transition placeholder:text-ink-500 focus:ring-2 focus:ring-tomato-500 focus:outline-none"
              />
            </div>
          )}

          <div className="well mt-5 px-4 py-3.5">
            <p className="flex justify-between gap-3 text-sm font-extrabold text-ink-900">
              <span>Subtotal</span>
              <span className="mono">{formatINR(g.cartTotal)}</span>
            </p>
            <p className="mt-1 text-xs text-ink-500">5% GST is added on the table bill.</p>
          </div>
          <p className="mt-3 text-center text-xs text-ink-500">
            Ordering for Table {tableNo} as <span className="font-bold text-ink-700">{nameDraft.trim() || g.me.name || 'Guest'}</span>
          </p>
        </>
      )}
    </Sheet>
  )
}
