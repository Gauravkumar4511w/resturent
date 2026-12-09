// Exploded "layers" view of the line being built, in CSS 3D (isometric slabs):
// dish → allergens → spice → portion → combo. The layer you just changed lifts out;
// hovering spreads the stack; adding to the order presses it flat into a ticket.
// Decorative mirror of the phone (aria-hidden) — the phone holds the real controls.

import { TINT3 } from '../../ui/tints.js'

/** Slab colours per layer tone (complete strings for Tailwind). */
const TONES = {
  dish: { face: 'bg-white ring-1 ring-line', edge: 'bg-canvas-3', tile: 'basil' },
  allergens: { face: 'bg-saffron-100 ring-1 ring-saffron-300', edge: 'bg-saffron-300', tile: 'saffron' },
  spice: { face: 'bg-tomato-100 ring-1 ring-tomato-200', edge: 'bg-tomato-300', tile: 'tomato' },
  portion: { face: 'bg-ocean-100 ring-1 ring-ocean-200', edge: 'bg-ocean-300', tile: 'ocean' },
  combo: { face: 'bg-basil-100 ring-1 ring-basil-300', edge: 'bg-basil-300', tile: 'basil' },
  ghost: { face: 'border-2 border-dashed border-basil-300 bg-white/40', edge: null, tile: null },
}

const EDGE = [3, 6]

/**
 * layers    – [{ id, icon, kicker, value, tone }] bottom → top
 * lifted    – id of the layer to lift out (just changed)
 * flat      – press the stack flat (added to the order / sent)
 * tag       – optional { text, tone: 'added' | 'sent' } shown above the stack
 */
export default function LayerStack({ layers, lifted, flat, tag }) {
  return (
    <div aria-hidden="true" className="relative mx-auto h-[420px] w-full max-w-[460px] select-none" style={{ perspective: '1600px' }}>
      <div
        className={`absolute top-[64%] left-1/2 h-[124px] w-[250px] transform-3d ${flat ? '' : '[--gap:30px] hover:[--gap:44px]'}`}
        style={{ marginLeft: -125, marginTop: -62, transform: 'rotateX(58deg) rotateZ(-36deg)', ...(flat ? { '--gap': '5px' } : null) }}
      >
        <span className="absolute -inset-4 rounded-[36px] bg-ink-900/15 blur-xl" style={{ transform: 'translateZ(-12px)' }} />
        {layers.map((l, i) => {
          const tone = TONES[l.tone]
          const Icon = l.icon
          return (
            <div
              key={l.id}
              className="absolute inset-0 transform-3d transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)]"
              style={{ transform: `translateZ(calc(var(--gap) * ${i} + ${l.id === lifted && !flat ? 24 : 0}px))` }}
            >
              {tone.edge &&
                EDGE.map((z) => (
                  <span key={z} className={`absolute inset-0 rounded-[22px] ${tone.edge}`} style={{ transform: `translateZ(-${z}px)` }} />
                ))}
              <div className={`absolute inset-0 flex items-center gap-3 rounded-[22px] px-4 ${tone.face}`}>
                {tone.tile ? (
                  <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${TINT3[tone.tile].tile}`}>
                    <Icon className="size-5" />
                  </span>
                ) : (
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl border-2 border-dashed border-basil-300 text-basil-700">
                    <Icon className="size-5" />
                  </span>
                )}
                <span className="min-w-0">
                  <span className="gmono block text-[10px] font-bold tracking-widest text-ink-500 uppercase">{l.kicker}</span>
                  <span className="block truncate text-[15px] font-extrabold text-ink-900">{l.value}</span>
                </span>
              </div>
            </div>
          )
        })}
      </div>
      {tag && (
        <span
          key={tag.text}
          className={`pill absolute top-2 left-1/2 -translate-x-1/2 animate-pop-in py-1.5 font-bold shadow-clay ${
            tag.tone === 'sent' ? 'bg-basil-600 text-white' : 'bg-white text-ink-900 ring-1 ring-line'
          }`}
        >
          {tag.text}
        </span>
      )}
    </div>
  )
}
