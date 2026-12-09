// 04 · Live order tracking (D4.1 stages, D4.2 countdown).
// The guest app on a 3D phone follows order #1040 from Ordered to Cooking to
// Ready; beside it an extruded countdown and the three stages as raised clay
// steps that climb and light up. Demo controls fast-forward and replay.

import { useEffect, useState } from 'react'
import { ChefHat, ListChecks, Pause, Play, RotateCcw, SkipForward, Timer, UtensilsCrossed } from 'lucide-react'
import { ORDER_ID, TABLE } from '../../../data/table.js'
import { prefersReducedMotion } from '../../../lib/motion.js'
import { FeatureBlock, FloatCard, LiveDot, Phone3D, Tilt } from '../../ui/primitives.jsx'
import { TINT3 } from '../../ui/tints.js'
import StageSteps3D from './StageSteps3D.jsx'
import TrackingScreen from './TrackingScreen.jsx'
import { COOK_AT, READY_AT, STAGES, STAGE_JUMP, STAGE_MESSAGES, TRACKED_ITEMS, clockAt, itemStatusAt, mmss, stageIndexAt } from './tracking.js'
import { useInView } from './useInView.js'

const TICK_MS = 250
const SPEEDS = [
  { value: 1, label: '×1', sr: 'real time' },
  { value: 30, label: '×30', sr: '30 times faster' },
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
    text: 'Drinks often come out first. You see each dish turn ready as it is plated.',
  },
]

function Countdown({ elapsed, stageIdx }) {
  const ready = stageIdx === 2
  return (
    <div className="text-center">
      <p className="kicker text-ocean-700">
        Order {ORDER_ID} · {TABLE.id}
        {ready ? <span className="font-bold text-basil-700">Done</span> : <LiveDot />}
      </p>
      <p role="timer" className="mt-6">
        <span className="sr-only">{ready ? 'Status: ' : 'Time left until the food is ready: '}</span>
        <span
          style={TINT3[ready ? 'basil' : 'ocean'].depth}
          className={`text-3d block text-[4.25rem] leading-none font-extrabold tracking-[-0.04em] sm:text-[5.75rem] ${
            ready ? 'font-geist text-basil-700' : 'gmono text-ink-900'
          }`}
        >
          {ready ? 'Ready!' : mmss(READY_AT - elapsed)}
        </span>
      </p>
      <p className="mt-4 text-sm font-semibold text-ink-700">
        {ready ? (
          <>
            Served at <span className="gmono font-bold text-ink-900">{clockAt(READY_AT)}</span>. Enjoy your meal.
          </>
        ) : (
          <>
            left · ready about <span className="gmono font-bold text-ink-900">{clockAt(READY_AT)}</span>
          </>
        )}
      </p>
    </div>
  )
}

function Controls({ elapsed, ready, playing, running, speed, setSpeed, onPlay, onNext, onReplay }) {
  // aria-disabled (not disabled) keeps focus on the button you just pressed.
  const off = 'aria-disabled:cursor-not-allowed aria-disabled:opacity-50'
  return (
    <div className="clay w-full max-w-[440px] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-ink-900">Demo controls</p>
          <p className="gmono text-[11px] text-ink-500">
            Clock {clockAt(elapsed)} · {ready ? 'done' : running ? 'running' : 'paused'}
          </p>
        </div>
        <div role="group" aria-label="Demo speed" className="flex rounded-full bg-canvas-2 p-1 ring-1 ring-line">
          {SPEEDS.map((s) => (
            <button
              key={s.value}
              type="button"
              aria-pressed={speed === s.value}
              onClick={() => setSpeed(s.value)}
              className={`gmono cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                speed === s.value ? 'bg-white text-ink-900 shadow-clay ring-1 ring-line' : 'text-ink-700 hover:text-ink-900'
              }`}
            >
              {s.label}
              <span className="sr-only"> speed, {s.sr}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-x-3 gap-y-4 pb-1">
        <button type="button" onClick={ready ? undefined : onPlay} aria-disabled={ready || undefined} className={`btn-clay-light btn-sm ${off}`}>
          {playing && !ready ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
          {playing && !ready ? 'Pause' : 'Play'}
        </button>
        <button type="button" onClick={ready ? undefined : onNext} aria-disabled={ready || undefined} className={`btn-clay-ink btn-sm ${off}`}>
          <SkipForward className="size-4" aria-hidden="true" />
          Next stage
        </button>
        <button
          type="button"
          onClick={elapsed === 0 ? undefined : onReplay}
          aria-disabled={elapsed === 0 || undefined}
          className={`btn-clay-light btn-sm ${off}`}
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Replay
        </button>
      </div>
    </div>
  )
}

function Demo() {
  const [elapsed, setElapsed] = useState(0)
  const [speed, setSpeed] = useState(30)
  // Reduced motion: nothing moves on its own; every button still works.
  const [playing, setPlaying] = useState(() => !prefersReducedMotion())
  const [ref, inView] = useInView()

  const stageIdx = stageIndexAt(elapsed)
  const ready = stageIdx === 2
  const running = playing && inView && !ready
  const plated = TRACKED_ITEMS.filter((it) => itemStatusAt(it, elapsed) === 'ready').length

  useEffect(() => {
    if (!running) return
    const step = (speed * TICK_MS) / 1000
    const id = setInterval(() => setElapsed((e) => Math.min(READY_AT, e + step)), TICK_MS)
    return () => clearInterval(id)
  }, [running, speed])

  const jump = (i) => {
    setElapsed(STAGE_JUMP[i])
    if (i === 0) setPlaying(!prefersReducedMotion())
  }
  const next = () => setElapsed((e) => (e < COOK_AT ? COOK_AT : READY_AT))
  const replay = () => jump(0)

  return (
    <div ref={ref} className="grid items-center gap-12 lg:grid-cols-2 lg:gap-6">
      {/* The guest app on a phone, with glass notes floating at depth */}
      <div className="relative mx-auto w-full max-w-[330px] xl:mr-0">
        <Tilt restX={4} restY={14} max={6}>
          <Phone3D tilt={false} className="transform-3d" path="/order" screenClassName="h-[660px]" label={`Order tracking screen for order ${ORDER_ID}, ${TABLE.label}`}>
            <TrackingScreen elapsed={elapsed} />
          </Phone3D>
          {/* Beside the phone (left), only where the stage has room: single column from 900px, or xl two columns
              (the phone then sits at the right of its column). Offset so they never cover the screen at rest. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden transform-3d min-[900px]:block lg:hidden xl:block">
            <FloatCard
              icon={ChefHat}
              tint="ocean"
              title="Kitchen display"
              sub={`${TABLE.id} · ${ORDER_ID} · ${STAGES[stageIdx].label}`}
              z={60}
              className="absolute top-28 right-[calc(100%+12px)] w-[164px]"
            />
            <FloatCard
              icon={UtensilsCrossed}
              tint={ready ? 'basil' : 'saffron'}
              title={`${plated} of ${TRACKED_ITEMS.length} dishes plated`}
              sub={ready ? 'On the way to your table' : 'Drinks come out first'}
              z={40}
              delay="-2.5s"
              className="absolute right-[calc(100%+12px)] bottom-40 w-[164px]"
            />
          </div>
        </Tilt>
      </div>

      {/* Extruded countdown, the three stages as 3D steps, and the demo controls */}
      <div className="sd-swing-r flex min-w-0 flex-col items-center gap-8">
        <Countdown elapsed={elapsed} stageIdx={stageIdx} />
        <StageSteps3D stageIdx={stageIdx} onJump={jump} />
        <Controls
          elapsed={elapsed}
          ready={ready}
          playing={playing}
          running={running}
          speed={speed}
          setSpeed={setSpeed}
          onPlay={() => setPlaying((p) => !p)}
          onNext={next}
          onReplay={replay}
        />
      </div>

      {/* Stage changes only — never every tick of the countdown. */}
      <p className="sr-only" aria-live="polite">
        {`${STAGES[stageIdx].label}. ${STAGE_MESSAGES[stageIdx].title}.`}
      </p>
    </div>
  )
}

export default function OrderTracking() {
  return (
    <FeatureBlock
      featureId="tracking"
      title={
        <>
          Know exactly when <em className="accent">dinner lands.</em>
        </>
      }
      lead="Once you order, the same browser tab turns into a live tracker. See what the kitchen is cooking and how long is left, without waving anyone down."
      points={POINTS}
      hint="Try it: tap a step, skip ahead, or switch to ×1"
    >
      <Demo />
    </FeatureBlock>
  )
}
