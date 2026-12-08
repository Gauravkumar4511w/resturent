import { useEffect, useState } from 'react'
import { ChefHat, ListChecks, Pause, Play, RotateCcw, SkipForward, Timer } from 'lucide-react'
import { FeatureSection, TryHint } from '../ui.jsx'
import { prefersReducedMotion } from '../../lib/motion.js'
import { ORDER_ID, TABLE } from '../../data/table.js'
import TrackingPhone from './table/TrackingPhone.jsx'
import { COOK_AT, READY_AT, STAGES, STAGE_MESSAGES, clockAt, stageIndexAt } from './table/tracking.js'
import { useInView } from './table/useInView.js'

const TICK_MS = 250
const SPEEDS = [
  { value: 1, label: '×1' },
  { value: 30, label: '×30' },
]

const POINTS = [
  {
    icon: Timer,
    title: 'Three clear stages',
    text: 'Ordered, Cooking, Ready. Each one is stamped with the time it happened.',
  },
  {
    icon: ChefHat,
    title: 'A countdown from the kitchen',
    text: 'The estimate comes from the kitchen’s own tickets, so it moves when they do.',
  },
  {
    icon: ListChecks,
    title: 'Every dish on its own',
    text: 'Drinks often come out first. You see each item turn ready as it is plated.',
  },
]

function Demo() {
  const [elapsed, setElapsed] = useState(0)
  const [speed, setSpeed] = useState(30)
  // Reduced motion: nothing moves on its own; the buttons still work.
  const [playing, setPlaying] = useState(() => !prefersReducedMotion())
  const [ref, inView] = useInView()

  const stageIdx = stageIndexAt(elapsed)
  const ready = stageIdx === 2
  const running = playing && inView && !ready

  useEffect(() => {
    if (!running) return
    const step = (speed * TICK_MS) / 1000
    const id = setInterval(() => setElapsed((e) => Math.min(READY_AT, e + step)), TICK_MS)
    return () => clearInterval(id)
  }, [running, speed])

  const nextStage = () => setElapsed((e) => (e < COOK_AT ? COOK_AT : READY_AT))
  const replay = () => {
    setElapsed(0)
    setPlaying(!prefersReducedMotion())
  }

  const small = 'px-4 py-2 text-xs'
  const off = 'aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:active:scale-100'

  return (
    <div ref={ref} className="flex flex-col items-center gap-6">
      <div className="relative w-full max-w-[330px]">
        <TrackingPhone elapsed={elapsed} />
        {/* Floating note — decorative, desktop only */}
        <div
          aria-hidden="true"
          className="absolute top-28 -left-28 hidden w-44 rotate-[-4deg] rounded-2xl bg-white p-3 shadow-lift ring-1 ring-line xl:block"
        >
          <p className="mono text-[10px] font-bold tracking-widest text-ocean-700 uppercase">Kitchen display</p>
          <p className="mt-1 text-xs font-bold text-ink-900">
            {TABLE.id} · {ORDER_ID}
          </p>
          <p className="mt-0.5 text-[11px] text-ink-500">Every tap the chefs make updates this phone.</p>
        </div>
      </div>

      {/* Stage changes only — never every tick of the countdown. */}
      <p className="sr-only" aria-live="polite">
        {`${STAGES[stageIdx].label}. ${STAGE_MESSAGES[stageIdx].title}.`}
      </p>

      <div className="card w-full max-w-[420px] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-ink-900">Demo controls</p>
            <p className="mono text-[11px] text-ink-500">
              Clock {clockAt(elapsed)} · {ready ? 'done' : running ? 'running' : 'paused'}
            </p>
          </div>
          <div role="group" aria-label="Demo speed" className="flex rounded-full bg-paper-2 p-1 ring-1 ring-line">
            {SPEEDS.map((s) => (
              <button
                key={s.value}
                type="button"
                aria-pressed={speed === s.value}
                onClick={() => setSpeed(s.value)}
                className={`mono cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  speed === s.value ? 'bg-white text-ink-900 shadow-soft ring-1 ring-line' : 'text-ink-500 hover:text-ink-900'
                }`}
              >
                {s.label}
                <span className="sr-only"> speed</span>
              </button>
            ))}
          </div>
        </div>
        {/* aria-disabled (not disabled) keeps focus on the button you just pressed. */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={ready ? undefined : () => setPlaying((p) => !p)}
            aria-disabled={ready || undefined}
            className={`btn-secondary ${small} ${off}`}
          >
            {playing && !ready ? <Pause className="size-3.5" aria-hidden="true" /> : <Play className="size-3.5" aria-hidden="true" />}
            {playing && !ready ? 'Pause' : 'Play'}
          </button>
          <button type="button" onClick={ready ? undefined : nextStage} aria-disabled={ready || undefined} className={`btn-ink ${small} ${off}`}>
            <SkipForward className="size-3.5" aria-hidden="true" />
            Next stage
          </button>
          <button
            type="button"
            onClick={elapsed === 0 ? undefined : replay}
            aria-disabled={elapsed === 0 || undefined}
            className={`btn-secondary ${small} ${off}`}
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Replay
          </button>
        </div>
      </div>
    </div>
  )
}

export default function OrderTracking() {
  return (
    <FeatureSection
      featureId="tracking"
      band="paper"
      title="Know exactly when dinner lands."
      lead="Once you order, the same browser tab turns into a live tracker. See what the kitchen is cooking and how long is left, without waving anyone down."
      points={POINTS}
      visual={<Demo />}
    >
      <TryHint className="mt-8">Try it: switch to ×1, skip a stage or replay</TryHint>
    </FeatureSection>
  )
}
