import { Banknote, Check, CreditCard, Landmark, Smartphone } from 'lucide-react'
import { PAYMENT_METHODS } from '../../../data/menu.js'
import { FOCUS_WITHIN, METHOD_INFO, MINI_LABEL } from './bill.js'

// Card geometry (px): each card shows a STRIP of itself above the next one; the chosen
// card pushes the rest down by (CARD_H - STRIP + GAP) and lifts toward the viewer.
const STRIP = 40
const CARD_H = 86
const GAP = 8
const LAST = PAYMENT_METHODS.length - 1

/** Per-method card look. Full static class strings (Tailwind). Text colours are AA on each face. */
const LOOK = {
  cash: { face: 'bg-linear-to-br from-basil-600 to-basil-700 text-white', mark: 'bg-white/15 ring-white/30', dot: 'ring-white', fill: 'bg-white', Icon: Banknote },
  bank: { face: 'bg-linear-to-br from-ocean-600 to-ocean-700 text-white', mark: 'bg-white/15 ring-white/30', dot: 'ring-white', fill: 'bg-white', Icon: Landmark },
  card: { face: 'bg-linear-to-br from-plum-600 to-plum-700 text-white', mark: 'bg-white/15 ring-white/30', dot: 'ring-white', fill: 'bg-white', Icon: CreditCard },
  apple: { face: 'bg-linear-to-br from-ink-700 to-ink-900 text-white', mark: 'bg-white/15 ring-white/30', dot: 'ring-white', fill: 'bg-white', Icon: Smartphone },
  google: {
    face: 'bg-linear-to-br from-white to-canvas-2 text-ink-900 ring-1 ring-line-strong',
    mark: 'bg-canvas-2 ring-line-strong',
    dot: 'ring-ink-700',
    fill: 'bg-ink-900',
    Icon: Smartphone,
  },
}

/** Method mark: icons for cash / bank / card, plain text marks for the wallets (no brand logos). */
function Mark({ id }) {
  const look = LOOK[id]
  const base = `grid h-7 w-10 shrink-0 place-items-center rounded-lg ring-1 ${look.mark}`
  if (id === 'apple' || id === 'google') {
    return (
      <span aria-hidden="true" className={`${base} text-[10px] font-extrabold tracking-tight`}>
        {id === 'apple' ? 'Pay' : 'G Pay'}
      </span>
    )
  }
  return (
    <span aria-hidden="true" className={base}>
      <look.Icon className="size-4" />
    </span>
  )
}

/**
 * "Pay with": the five methods as a 3D stack of cards in a tilted wallet. Choosing one lifts
 * it out of the stack (translateZ) and fans the rest down so its face is readable.
 * A native radio group underneath: arrow keys move through the stack.
 */
export default function Wallet({ name, value, onChange }) {
  const sel = Math.max(
    0,
    PAYMENT_METHODS.findIndex((m) => m.id === value),
  )
  const height = (sel < LAST ? LAST * STRIP + CARD_H - STRIP + GAP : LAST * STRIP) + CARD_H + 8

  return (
    <fieldset role="radiogroup" aria-labelledby={`${name}-legend`}>
      <legend id={`${name}-legend`} className={`${MINI_LABEL} mb-2`}>
        Pay with · {PAYMENT_METHODS.length} ways
      </legend>
      <div
        className="relative transition-[height] duration-500 ease-[cubic-bezier(.2,.8,.2,1)]"
        style={{ height, perspective: '820px' }}
      >
        {/* Hinged at the bottom edge, so the far (top) end recedes and nothing grows past the box. */}
        <div className="absolute inset-x-1.5 top-2 bottom-0" style={{ transform: 'rotateX(14deg)', transformStyle: 'preserve-3d', transformOrigin: '50% 100%' }}>
          {PAYMENT_METHODS.map((m, i) => {
            const on = i === sel
            const look = LOOK[m.id]
            const top = i * STRIP + (i > sel ? CARD_H - STRIP + GAP : 0)
            return (
              <label
                key={m.id}
                className={`absolute inset-x-0 flex cursor-pointer flex-col overflow-hidden rounded-2xl px-3 transition-[top,transform,box-shadow] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${FOCUS_WITHIN} ${look.face} ${
                  on
                    ? 'shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_22px_30px_-14px_rgb(29_25_21/0.55)]'
                    : 'shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_-2px_8px_-4px_rgb(29_25_21/0.35)]'
                }`}
                style={{
                  top,
                  height: CARD_H,
                  zIndex: i + (on ? 10 : 0),
                  transform: on ? 'translate3d(0, -6px, 30px) rotateX(-6deg)' : `translate3d(0, 0, ${i}px)`,
                }}
              >
                <input type="radio" name={name} value={m.id} checked={on} onChange={() => onChange(m.id)} className="sr-only" />
                <span className="flex shrink-0 items-center gap-2.5" style={{ height: STRIP }}>
                  <Mark id={m.id} />
                  <span className="min-w-0 flex-1 truncate text-[13px] font-bold">{m.label}</span>
                  {on ? (
                    <span className={`grid size-5 shrink-0 place-items-center rounded-full ${look.fill}`} aria-hidden="true">
                      <Check className={`size-3 ${m.id === 'google' ? 'text-white' : 'text-ink-900'}`} strokeWidth={3} />
                    </span>
                  ) : (
                    <span className={`size-5 shrink-0 rounded-full ring-2 ${look.dot}`} aria-hidden="true" />
                  )}
                </span>
                <span className="flex min-h-0 flex-1 items-end justify-between gap-2 pb-3">
                  <span className="text-[11.5px] leading-snug font-semibold">{METHOD_INFO[m.id].sub}</span>
                  {m.id === 'card' && (
                    <span aria-hidden="true" className="h-6 w-8 shrink-0 rounded-md bg-linear-to-br from-saffron-200 to-saffron-400 ring-1 ring-black/10" />
                  )}
                </span>
              </label>
            )
          })}
        </div>
      </div>
    </fieldset>
  )
}
