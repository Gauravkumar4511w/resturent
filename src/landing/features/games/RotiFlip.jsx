import { useEffect, useRef, useState } from 'react'
import { Hand, Play, RotateCcw } from 'lucide-react'
import { play } from './hooks.js'
import { ROTI_BURN_MS, ROTI_MAX_WAIT_MS, ROTI_MIN_WAIT_MS, ROTI_ROUND, rotiScore, rotiVerdict } from './gameData.js'

// Brown spots on a cooked side (positions on the roti face).
const SPOTS = [
  'top-[18%] left-[30%] size-3',
  'top-[28%] left-[62%] size-2',
  'top-[48%] left-[18%] size-2.5',
  'top-[56%] left-[56%] size-3.5',
  'top-[72%] left-[36%] size-2',
  'top-[40%] left-[42%] size-1.5',
  'top-[66%] left-[72%] size-1.5',
]
// Air bubbles that puff up on the top side when it's time to flip.
const BUBBLES = ['top-[22%] left-[40%] size-5', 'top-[48%] left-[22%] size-4', 'top-[52%] left-[58%] size-6', 'top-[30%] left-[66%] size-3']

const FACE = {
  raw: 'bg-[#f7e9cc]',
  ready: 'bg-[#f1d7a2]',
  perfect: 'bg-[#e8b863]',
  good: 'bg-[#dc9f4c]',
  late: 'bg-[#c7843a]',
  burned: 'bg-ink-700',
}
const SPOT = {
  raw: 'opacity-0',
  ready: 'opacity-0',
  perfect: 'bg-[#8a4b12]/45',
  good: 'bg-[#7a3f0c]/60',
  late: 'bg-[#5e2f08]/75',
  burned: 'bg-ink-900',
}
const DOUGH = '[box-shadow:inset_0_-5px_10px_rgb(120_70_20/0.2),inset_0_3px_6px_rgb(255_255_255/0.55)]'

/**
 * Reaction game on a 3D tawa. The roti puffs up after a random wait; tap Flip
 * (or press Space/Enter) as soon as the bubbles show. The roti is a two-sided
 * disc: it's tossed up and turns over (rotateX) to show how well the underside
 * cooked. Five rotis a round. One button keeps focus through every phase.
 * `active` pauses the timers while another game is showing or the room is off screen.
 */
export default function RotiFlip({ onScore, active = true }) {
  const [phase, setPhase] = useState('idle') // idle | wait | ready | result
  const [delay, setDelay] = useState(0)
  const [flips, setFlips] = useState([]) // { ms, pts, look, label, note }
  const [attempt, setAttempt] = useState(0) // remounts the roti for each new one
  const readyAt = useRef(0)
  const tossRef = useRef(null)

  const roundOver = flips.length >= ROTI_ROUND
  const last = flips.at(-1)
  const total = flips.reduce((s, f) => s + f.pts, 0)
  const times = flips.filter((f) => f.ms > 0).map((f) => f.ms)
  const best = times.length ? Math.min(...times) : null
  const flipped = phase === 'result'

  useEffect(() => {
    if (!active) return
    if (phase === 'wait') {
      const t = setTimeout(() => setPhase('ready'), delay)
      return () => clearTimeout(t)
    }
    if (phase === 'ready') {
      readyAt.current = performance.now()
      const t = setTimeout(() => {
        setFlips((f) => [...f, { ms: null, ...rotiScore(null) }])
        setPhase('result')
      }, ROTI_BURN_MS)
      return () => clearTimeout(t)
    }
  }, [phase, delay, active])

  // Toss: the roti jumps off the tawa while it turns over (no toss with reduced motion).
  useEffect(() => {
    if (phase !== 'result') return
    const anim = play(
      tossRef.current,
      [{ transform: 'translateZ(0)' }, { transform: 'translateZ(64px)', offset: 0.48 }, { transform: 'translateZ(0)' }],
      { duration: 600, easing: 'cubic-bezier(.3,.6,.3,1)' },
    )
    return () => anim?.cancel()
  }, [phase, attempt])

  function startFlip() {
    setAttempt((a) => a + 1)
    setDelay(Math.round(ROTI_MIN_WAIT_MS + Math.random() * (ROTI_MAX_WAIT_MS - ROTI_MIN_WAIT_MS)))
    setPhase('wait')
  }

  function record(ms) {
    const r = rotiScore(ms)
    setFlips((f) => [...f, { ms, ...r }])
    setPhase('result')
    if (r.pts) onScore?.(r.pts)
  }

  function press() {
    if (phase === 'wait') return record(-1)
    if (phase === 'ready') return record(Math.max(1, Math.round(performance.now() - readyAt.current)))
    if (roundOver) setFlips([])
    startFlip()
  }

  const topLook = phase === 'ready' ? 'ready' : 'raw'
  const underLook = flipped && last ? last.look : 'raw'

  const status =
    phase === 'idle'
      ? 'Flip the roti the moment it puffs up.'
      : phase === 'wait'
        ? 'Cooking… wait for the bubbles.'
        : phase === 'ready'
          ? 'It’s puffing! Flip it now.'
          : roundOver
            ? `Round done: ${total} points${best ? `, best ${best} ms` : ''}. ${rotiVerdict(total)}.`
            : `${last.label}${last.pts ? ` +${last.pts}` : ''}. ${last.note}`

  const btn = phase === 'ready' ? 'btn-clay' : phase === 'wait' ? 'btn-clay-light' : 'btn-clay-ink'
  const label =
    phase === 'ready'
      ? 'Flip!'
      : phase === 'wait'
        ? 'Wait for it…'
        : roundOver
          ? 'Play again'
          : phase === 'idle'
            ? 'Start'
            : `Next roti (${flips.length + 1}/${ROTI_ROUND})`
  const Icon = phase === 'ready' || phase === 'wait' ? Hand : roundOver ? RotateCcw : Play
  const bad = phase === 'result' && last && !last.pts

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <p className="gmono text-[11px] font-bold tracking-wider text-ink-500 uppercase">Tap-speed</p>
        <ol className="flex gap-1" aria-label="Flips this round">
          {Array.from({ length: ROTI_ROUND }, (_, i) => {
            const f = flips[i]
            const cls = !f
              ? 'bg-canvas-2 text-ink-700 ring-line'
              : f.pts >= 10
                ? 'bg-basil-50 text-basil-700 ring-basil-200'
                : f.pts > 0
                  ? 'bg-saffron-50 text-saffron-700 ring-saffron-200'
                  : 'bg-tomato-50 text-tomato-700 ring-tomato-200'
            return (
              <li key={i} className={`gmono grid h-6 min-w-7 place-items-center rounded-full px-1.5 text-[10px] font-bold ring-1 ${cls}`}>
                <span aria-hidden="true">{f ? `+${f.pts}` : i + 1}</span>
                <span className="sr-only">{f ? `Flip ${i + 1}: ${f.label}, ${f.pts} points` : `Flip ${i + 1}: not played`}</span>
              </li>
            )
          })}
        </ol>
      </div>

      {/* The stove: a tawa lying flat in 3D with the roti on it. Decorative; the status line says what happens. */}
      <div
        aria-hidden="true"
        className="relative h-[200px] overflow-hidden rounded-2xl bg-linear-to-b from-canvas to-canvas-2 ring-1 ring-line perspective-[560px] perspective-origin-[50%_0%]"
      >
        <span
          className={`absolute bottom-2 left-1/2 h-12 w-40 -translate-x-1/2 rounded-full blur-xl transition-colors duration-500 ${
            phase === 'ready' ? 'bg-tomato-300/80' : 'bg-saffron-200/70'
          }`}
        />
        <div className="absolute top-[60%] left-1/2 size-[148px] -translate-x-1/2 -translate-y-1/2 rotate-x-[56deg] transform-3d">
          {/* pan: rim thickness + surface + handle */}
          <span className="absolute inset-0 -translate-z-2 rounded-full bg-ink-900" />
          <span className="absolute inset-0 -translate-z-1 rounded-full bg-ink-800" />
          <span className="absolute inset-0 rounded-full bg-radial from-ink-500 via-ink-700 to-ink-800 ring-2 ring-ink-900" />
          <span className="absolute top-1/2 left-full h-4 w-12 -translate-x-1 -translate-y-1/2 rounded-r-full bg-linear-to-r from-ink-800 to-ink-500" />

          {/* the roti: toss wrapper (lifted by the animation) → two-sided disc that turns over */}
          <div ref={tossRef} className="absolute inset-[13%] transform-3d">
            <div
              key={attempt}
              className={`relative size-full translate-z-[3px] transition-transform duration-[600ms] ease-[cubic-bezier(.3,.6,.3,1)] transform-3d ${
                flipped ? 'rotate-x-180' : ''
              }`}
            >
              {/* top side: raw, puffs up when ready */}
              <span
                className={`absolute inset-0 rounded-full backface-hidden transition-[background-color,scale] duration-300 ${DOUGH} ${FACE[topLook]} ${
                  topLook === 'ready' ? 'scale-[1.06]' : ''
                }`}
              >
                {BUBBLES.map((b) => (
                  <span
                    key={b}
                    className={`absolute rounded-full bg-[#fbeccc] shadow-[inset_0_-2px_3px_rgb(140_80_20/0.25),0_2px_3px_rgb(140_80_20/0.25)] transition-opacity duration-300 ${b} ${
                      topLook === 'ready' ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                ))}
              </span>
              {/* underside: shows how it cooked */}
              <span className={`absolute inset-0 rotate-x-180 rounded-full backface-hidden ${DOUGH} ${FACE[underLook]}`}>
                {SPOTS.map((s) => (
                  <span key={s} className={`absolute rounded-full ${s} ${SPOT[underLook]}`} />
                ))}
              </span>
            </div>
          </div>
        </div>

        {/* steam while it's ready */}
        <span className={`absolute top-3 left-1/2 flex -translate-x-1/2 gap-3 transition-opacity duration-300 ${phase === 'ready' ? 'opacity-100' : 'opacity-0'}`}>
          <span className="h-7 w-1.5 rounded-full bg-ink-900/15 motion-safe:animate-float" />
          <span className="h-9 w-1.5 rounded-full bg-ink-900/15 [animation-delay:-1.5s] motion-safe:animate-float" />
          <span className="h-6 w-1.5 rounded-full bg-ink-900/15 [animation-delay:-3s] motion-safe:animate-float" />
        </span>
      </div>

      <p role="status" className={`min-h-10 text-center text-sm leading-snug font-bold ${phase === 'ready' || bad ? 'text-tomato-700' : 'text-ink-700'}`}>
        {status}
      </p>

      <button type="button" onClick={press} className={`${btn} w-full text-base`}>
        <Icon className="size-5" aria-hidden="true" />
        {label}
      </button>
    </div>
  )
}
