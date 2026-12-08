import { useEffect, useRef, useState } from 'react'
import { Hand, Play, RotateCcw } from 'lucide-react'
import { useSessionState } from '../../ui/hooks.js'
import { ROTI_BURN_MS, ROTI_ROUND, rotiScore, rotiWait } from './playData.js'

const SPOTS = [
  'top-[22%] left-[30%] size-3',
  'top-[30%] left-[62%] size-2',
  'top-[52%] left-[22%] size-2.5',
  'top-[58%] left-[55%] size-3.5',
  'top-[72%] left-[38%] size-2',
  'top-[40%] left-[44%] size-1.5',
]

/**
 * Reaction game: the roti browns after a random wait; tap Flip (or press
 * Space / Enter) as soon as the spots show. Five rotis a round, every flip
 * scores right away. One button keeps focus through every phase, so keyboard
 * play is just pressing Space. `active` pauses the timers while another game
 * is showing.
 */
export default function RotiFlip({ storageKey, onScore, active = true }) {
  const [phase, setPhase] = useState('idle') // idle | wait | ready | result
  const [delay, setDelay] = useState(0)
  const [flips, setFlips] = useSessionState(storageKey, []) // { ms, pts, label, note }
  const readyAt = useRef(0)

  const roundOver = flips.length >= ROTI_ROUND
  const last = flips.at(-1)
  const total = flips.reduce((s, f) => s + f.pts, 0)
  const times = flips.filter((f) => f.ms > 0).map((f) => f.ms)
  const best = times.length ? Math.min(...times) : null
  const shownPhase = phase === 'idle' && last ? 'result' : phase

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
  }, [phase, delay, active, setFlips])

  function startFlip() {
    setDelay(rotiWait())
    setPhase('wait')
  }

  function record(ms) {
    const r = rotiScore(ms)
    setFlips((f) => [...f, { ms, ...r }])
    setPhase('result')
    if (r.pts) onScore(r.pts)
  }

  function press() {
    if (phase === 'wait') return record(-1)
    if (phase === 'ready') return record(Math.max(1, Math.round(performance.now() - readyAt.current)))
    if (roundOver) setFlips([])
    startFlip()
  }

  // What the roti looks like right now.
  const look =
    shownPhase === 'ready' ? 'ready' : shownPhase === 'result' && last ? (last.ms == null ? 'burned' : last.ms === -1 ? 'raw' : 'done') : 'raw'
  const roti = {
    raw: 'bg-saffron-100 ring-saffron-200',
    ready: 'scale-110 bg-saffron-300 ring-saffron-400',
    done: 'bg-saffron-200 ring-saffron-300',
    burned: 'bg-ink-700 ring-ink-800',
  }[look]
  const spot = look === 'burned' ? 'bg-ink-900' : look === 'ready' ? 'bg-saffron-700/70' : look === 'done' ? 'bg-saffron-700/40' : 'opacity-0'

  const status =
    shownPhase === 'idle'
      ? 'Flip the roti the moment brown spots appear.'
      : shownPhase === 'wait'
        ? 'Cooking… wait for the spots.'
        : shownPhase === 'ready'
          ? 'Ready! Flip it now.'
          : roundOver
            ? `Round done: ${total} game points${best ? `, best flip ${best} ms` : ''}.`
            : `${last.label}${last.pts ? ` +${last.pts}` : ''}. ${last.note}`

  const btn =
    shownPhase === 'ready'
      ? 'bg-tomato-600 text-white shadow-[0_10px_24px_-10px_var(--color-tomato-600)] hover:bg-tomato-700 motion-safe:animate-pulse-ring'
      : shownPhase === 'wait'
        ? 'bg-white text-ink-700 ring-1 ring-line-strong hover:bg-paper-2'
        : 'bg-ink-900 text-white hover:bg-ink-700'

  const label =
    shownPhase === 'ready'
      ? 'Flip!'
      : shownPhase === 'wait'
        ? 'Wait for it…'
        : roundOver
          ? 'Play again'
          : shownPhase === 'idle'
            ? 'Start'
            : `Next roti (${flips.length + 1} of ${ROTI_ROUND})`
  const Icon = shownPhase === 'ready' || shownPhase === 'wait' ? Hand : roundOver ? RotateCcw : Play

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <p className="mono text-[11px] font-bold tracking-wider text-ink-500 uppercase">Tap speed</p>
        <ol className="flex gap-1" aria-label="Flips this round">
          {Array.from({ length: ROTI_ROUND }, (_, i) => {
            const f = flips[i]
            const cls = !f
              ? 'bg-paper-2 text-ink-500 ring-line'
              : f.pts >= 10
                ? 'bg-basil-50 text-basil-700 ring-basil-200'
                : f.pts > 0
                  ? 'bg-saffron-50 text-saffron-700 ring-saffron-200'
                  : 'bg-tomato-50 text-tomato-700 ring-tomato-200'
            return (
              <li key={i} className={`mono grid h-6 min-w-7 place-items-center rounded-full px-1.5 text-[10px] font-bold ring-1 ${cls}`}>
                <span aria-hidden="true">{f ? `+${f.pts}` : i + 1}</span>
                <span className="sr-only">{f ? `Flip ${i + 1}: ${f.label}, ${f.pts} game points` : `Flip ${i + 1}: not played`}</span>
              </li>
            )
          })}
        </ol>
      </div>

      <div className="relative grid place-items-center rounded-2xl bg-paper-2 py-5 ring-1 ring-line" aria-hidden="true">
        <div className="relative grid size-36 place-items-center rounded-full bg-ink-800 shadow-lift">
          <span className="absolute inset-2.5 rounded-full ring-1 ring-white/10" />
          <span className="absolute top-1/2 -right-8 h-3 w-9 -translate-y-1/2 rounded-full bg-ink-700" />
          <span className={`relative size-24 rounded-full ring-2 transition duration-300 ease-out ${roti}`}>
            {SPOTS.map((s) => (
              <span key={s} className={`absolute rounded-full transition-opacity duration-300 ${s} ${spot}`} />
            ))}
          </span>
          {shownPhase === 'ready' && <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-xl motion-safe:animate-float">💨</span>}
        </div>
      </div>

      <p
        role="status"
        className={`min-h-10 text-center text-sm font-bold ${
          shownPhase === 'ready' || (shownPhase === 'result' && !roundOver && last && !last.pts) ? 'text-tomato-700' : 'text-ink-700'
        }`}
      >
        {status}
      </p>

      <button
        type="button"
        onClick={press}
        className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3.5 text-base font-extrabold transition active:scale-[0.98] ${btn}`}
      >
        <Icon className="size-5" aria-hidden="true" />
        {label}
      </button>
    </div>
  )
}
