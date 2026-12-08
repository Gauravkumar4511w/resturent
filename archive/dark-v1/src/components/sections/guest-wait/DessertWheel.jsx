import { useEffect, useRef, useState } from 'react'
import { Gift, RotateCw } from 'lucide-react'
import { prefersReducedMotion } from './motion.js'

// Six dessert rewards; every slice also carries bonus loyalty points.
const SLICES = [
  { name: 'Gulab Jamun', pts: 20, fill: '#e2691e', ink: '#0e0c0a' },
  { name: 'Kulfi', pts: 30, fill: '#221d19', ink: '#fbf3e6' },
  { name: 'Rasmalai', pts: 40, fill: '#f5b83d', ink: '#0e0c0a' },
  { name: 'Jalebi', pts: 25, fill: '#983f16', ink: '#fbf3e6' },
  { name: 'Phirni', pts: 35, fill: '#f3e5cf', ink: '#0e0c0a' },
  { name: 'Gajar Halwa', pts: 50, fill: '#3d342d', ink: '#fbf3e6' },
]
const SLICE_DEG = 360 / SLICES.length
const SPIN_MS = 3200
const R = 96

const point = (deg, r = R) => {
  const rad = (deg * Math.PI) / 180
  return [+(r * Math.sin(rad)).toFixed(2), +(-r * Math.cos(rad)).toFixed(2)]
}

function slicePath(i) {
  const [x1, y1] = point(i * SLICE_DEG)
  const [x2, y2] = point((i + 1) * SLICE_DEG)
  return `M0 0 L${x1} ${y1} A${R} ${R} 0 0 1 ${x2} ${y2} Z`
}

/** Table mini-game: spin once per visit for a dessert on the house + bonus points. */
export default function DessertWheel({ onEarn }) {
  const [rotation, setRotation] = useState(0)
  const [spin, setSpin] = useState(null) // { index, animate } while the wheel is turning
  const [result, setResult] = useState(null) // { index, awarded }
  const [rewarded, setRewarded] = useState(false)
  const onEarnRef = useRef(onEarn)
  useEffect(() => {
    onEarnRef.current = onEarn
  })

  // Settle the spin once the wheel stops (immediately with reduced motion).
  useEffect(() => {
    if (!spin) return
    const id = setTimeout(
      () => {
        const slice = SLICES[spin.index]
        const awarded = !rewarded
        setResult({ index: spin.index, awarded })
        setSpin(null)
        if (awarded) {
          setRewarded(true)
          onEarnRef.current?.(slice.pts, `Dessert Wheel — ${slice.name}`)
        }
      },
      spin.animate ? SPIN_MS + 80 : 0,
    )
    return () => clearTimeout(id)
  }, [spin, rewarded])

  function go() {
    if (spin) return
    const index = Math.floor(Math.random() * SLICES.length)
    const jitter = (Math.random() - 0.5) * (SLICE_DEG * 0.6)
    const target = (360 - (index * SLICE_DEG + SLICE_DEG / 2) + jitter + 360) % 360
    const animate = !prefersReducedMotion()
    setRotation((r) => {
      const base = r - (((r % 360) + 360) % 360)
      return base + (animate ? 360 * 5 : 360) + target
    })
    setResult(null)
    setSpin({ index, animate })
  }

  const landed = result ? SLICES[result.index] : null
  const spinning = Boolean(spin)

  return (
    <div className="grid items-center gap-6 sm:grid-cols-[minmax(0,15rem)_1fr] sm:gap-8">
      <div className="relative mx-auto w-full max-w-60">
        {/* pointer */}
        <svg viewBox="0 0 24 20" className="absolute -top-1 left-1/2 z-10 w-6 -translate-x-1/2" aria-hidden="true">
          <path d="M12 20 0 0h24z" fill="#15120f" />
          <path d="M12 15 5 3h14z" fill="#f08a45" />
        </svg>
        <svg viewBox="-100 -100 200 200" className="w-full drop-shadow-[0_14px_24px_rgb(0_0_0/0.25)]" aria-hidden="true">
          <circle r="99" fill="#15120f" />
          <g
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: spin?.animate ? `transform ${SPIN_MS}ms cubic-bezier(.15,.75,.2,1)` : 'none',
            }}
          >
            {SLICES.map((s, i) => (
              <g key={s.name}>
                <path d={slicePath(i)} fill={s.fill} stroke="#15120f" strokeWidth="1.2" />
                <g transform={`rotate(${i * SLICE_DEG + SLICE_DEG / 2})`}>
                  <text
                    y="-66"
                    textAnchor="middle"
                    fill={s.ink}
                    style={{ font: '700 10px Manrope, ui-sans-serif, sans-serif' }}
                  >
                    {s.name}
                  </text>
                  <text
                    y="-53"
                    textAnchor="middle"
                    fill={s.ink}
                    opacity="0.75"
                    style={{ font: '600 8px "JetBrains Mono", ui-monospace, monospace' }}
                  >
                    +{s.pts}
                  </text>
                </g>
              </g>
            ))}
          </g>
          <circle r="17" fill="#fffbf5" stroke="#15120f" strokeWidth="3" />
          <circle r="6" fill="#e2691e" />
        </svg>
      </div>

      <div>
        <p className="font-display text-xl leading-snug font-semibold text-char-900 sm:text-2xl">
          Spin for something sweet.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-char-700">
          One spin per visit lands a dessert on the house plus bonus points — added to the bill and the rewards balance
          automatically.
        </p>

        <button
          type="button"
          onClick={go}
          aria-disabled={spinning}
          className={`btn-dark mt-5 ${spinning ? 'cursor-wait opacity-70' : ''}`}
        >
          <RotateCw className={`size-4 ${spinning ? 'animate-spin' : ''}`} aria-hidden="true" />
          {spinning ? 'Spinning…' : rewarded ? 'Spin again — just for fun' : 'Spin the wheel'}
        </button>

        <div aria-live="polite" className="mt-4 min-h-14">
          {spinning ? (
            <p className="text-sm text-char-600">Spinning…</p>
          ) : landed ? (
            <div className="flex animate-slide-in items-start gap-3 rounded-2xl bg-char-900 p-4 text-cream-50">
              <Gift className="mt-0.5 size-5 shrink-0 text-ember-400" aria-hidden="true" />
              <p className="text-sm leading-relaxed">
                <span className="font-semibold">{landed.name}!</span>{' '}
                {result.awarded ? (
                  <>
                    One’s on the house tonight, plus{' '}
                    <span className="mono font-semibold text-ember-300">+{landed.pts} pts</span>.
                  </>
                ) : (
                  'Nice spin — your reward for this visit is already saved.'
                )}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
