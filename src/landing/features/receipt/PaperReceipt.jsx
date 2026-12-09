import { useEffect, useRef } from 'react'
import { formatINR } from '../../../data/menu.js'
import { prefersReducedMotion } from '../../../lib/motion.js'
import { RECEIPT } from './receipt.js'

const PRINT_FRAMES = [
  { transform: 'translateY(-14px) rotateX(-78deg)', clipPath: 'inset(0 0 100% 0)', opacity: 0.5 },
  { transform: 'translateY(0) rotateX(14deg)', clipPath: 'inset(0 0 0% 0)', opacity: 1, offset: 0.72 },
  { transform: 'translateY(0) rotateX(-3deg)', clipPath: 'inset(0 0 0% 0)', opacity: 1, offset: 0.88 },
  { transform: 'translateY(0) rotateX(0deg)', clipPath: 'inset(0 0 0% 0)', opacity: 1 },
]

/**
 * Feeds the paper out of the printer slot in 3D (hinged at the slot, rotateX + a clip that
 * reveals it line by line) the first time it's on screen. Reduced motion: shown as is.
 */
function usePrintIn(wrapRef, paperRef) {
  useEffect(() => {
    const wrap = wrapRef.current
    const paper = paperRef.current
    if (!wrap || !paper || prefersReducedMotion() || typeof paper.animate !== 'function') return
    let anim = null
    const play = () => {
      anim = paper.animate(PRINT_FRAMES, { duration: 1500, easing: 'cubic-bezier(.25,.8,.25,1)', fill: 'backwards' })
    }
    if (typeof IntersectionObserver === 'undefined') {
      play()
      return () => anim?.cancel()
    }
    // Hidden in the slot until it's printed.
    paper.style.clipPath = 'inset(0 0 100% 0)'
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        paper.style.clipPath = ''
        play()
      },
      { threshold: 0.3 },
    )
    io.observe(wrap)
    return () => {
      io.disconnect()
      paper.style.clipPath = ''
      anim?.cancel()
    }
  }, [wrapRef, paperRef])
}

/** The itemized receipt as a paper slip coming out of a printer slot. Remount (key) to print again. */
export default function PaperReceipt() {
  const wrapRef = useRef(null)
  const paperRef = useRef(null)
  usePrintIn(wrapRef, paperRef)

  return (
    <div ref={wrapRef} className="relative mx-auto max-w-[23rem]" style={{ perspective: '900px' }}>
      {/* Printer slot */}
      <div aria-hidden="true" className="relative z-10 mx-[-10px] h-4 rounded-full bg-linear-to-b from-ink-700 to-ink-900 shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_6px_10px_-4px_rgb(29_25_21/0.45)]">
        <span className="absolute inset-x-5 top-1.5 h-1 rounded-full bg-black/60" />
      </div>
      <div ref={paperRef} className="relative -mt-2 origin-top px-1.5" style={{ transformStyle: 'preserve-3d' }}>
        <div className="bg-white px-4 pt-6 pb-4 font-gmono text-[12px] text-ink-800 shadow-[0_24px_40px_-24px_rgb(29_25_21/0.45)] ring-1 ring-line @md:px-5">
          <div className="text-center">
            <p className="text-[13px] font-bold tracking-[0.12em] text-ink-900 uppercase">{RECEIPT.restaurant}</p>
            <p className="mt-1 text-[11px] text-ink-500">
              {RECEIPT.table} · Order {RECEIPT.orderId}
            </p>
            <p className="text-[11px] text-ink-500">
              {RECEIPT.date} · {RECEIPT.time}
            </p>
          </div>

          <table className="mt-3 w-full border-t border-dashed border-line-strong text-[12px]">
            <caption className="sr-only">Items ordered</caption>
            <thead>
              <tr className="text-left text-[10px] tracking-wider text-ink-500 uppercase">
                <th scope="col" className="pt-2 pb-1 font-semibold">
                  Qty
                </th>
                <th scope="col" className="pt-2 pb-1 font-semibold">
                  Item
                </th>
                <th scope="col" className="pt-2 pb-1 text-right font-semibold">
                  Price
                </th>
              </tr>
            </thead>
            <tbody>
              {RECEIPT.items.map((i) => (
                <tr key={i.id} className="align-top">
                  <td className="w-8 py-1 text-ink-700">{i.qty}×</td>
                  <td className="py-1 pr-2 text-ink-900">
                    {i.name}
                    {i.portion === 'Half' && <span className="text-ink-500"> (Half)</span>}
                    {i.qty > 1 && <span className="block text-[10.5px] text-ink-500">{formatINR(i.unit)} each</span>}
                  </td>
                  <td className="py-1 text-right font-semibold text-ink-900">{formatINR(i.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <dl className="mt-2 space-y-1 border-t border-dashed border-line-strong pt-2 text-ink-700">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{formatINR(RECEIPT.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>GST ({RECEIPT.taxPct}%)</dt>
              <dd>{formatINR(RECEIPT.tax)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Tip ({RECEIPT.tipPct}%)</dt>
              <dd>{formatINR(RECEIPT.tip)}</dd>
            </div>
            <div className="flex justify-between border-t border-ink-900 pt-1.5 text-[14px] font-bold text-ink-900">
              <dt>Total</dt>
              <dd>{formatINR(RECEIPT.total)}</dd>
            </div>
          </dl>

          <div className="mt-3 border-t border-dashed border-line-strong pt-2 text-ink-700">
            <p>
              Paid at {RECEIPT.table} · <span className="font-bold text-ink-900">{RECEIPT.paymentSummary}</span>
            </p>
            <ul className="mt-1 space-y-0.5">
              {RECEIPT.payments.map((p) => (
                <li key={p.guest} className="flex justify-between gap-3">
                  <span>
                    {p.guest} · {p.method}
                  </span>
                  <span className="text-ink-900">{formatINR(p.amount)}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-4 text-center text-[11px] text-ink-500">Thank you. See you again soon!</p>
        </div>
        {/* Torn edge */}
        <div
          aria-hidden="true"
          className="h-2.5"
          style={{
            background: 'radial-gradient(circle at 7px 0, #fff 6px, transparent 6.5px) 0 0 / 14px 10px repeat-x',
            filter: 'drop-shadow(0 4px 3px rgb(29 25 21 / 0.12))',
          }}
        />
      </div>
    </div>
  )
}
