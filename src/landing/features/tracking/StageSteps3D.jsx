// The three order stages as raised clay steps on the stage floor, in CSS 3D.
// Reached stages rise into a staircase that climbs toward "Ready" and light
// up; the step being cooked pulses. Each step is a real button that jumps the
// demo to that stage (the 3D interaction of this section).

import { STAGES, clockAt } from './tracking.js'
import { Tilt } from '../../ui/primitives.jsx'

/** Height (px) of each step once reached — a staircase climbing to Ready. */
const RISE = [20, 36, 52]
const FLAT = 6

// Full static class strings so Tailwind generates them.
const LOOK = {
  todo: {
    top: 'bg-linear-to-b from-white to-canvas text-ink-700 ring-1 ring-line-strong',
    side: 'bg-line-strong',
    sideDark: 'bg-canvas-3',
    icon: 'bg-canvas-2 text-ink-500',
    time: 'text-ink-500',
  },
  current: {
    top: 'bg-white text-ocean-700 ring-2 ring-ocean-500',
    side: 'bg-ocean-300',
    sideDark: 'bg-ocean-200',
    icon: 'bg-ocean-100 text-ocean-700',
    time: 'text-ocean-700',
  },
  done: {
    top: 'bg-linear-to-b from-ocean-600 to-ocean-700 text-white',
    side: 'bg-[#173f6c]',
    sideDark: 'bg-[#12345a]',
    icon: 'bg-white/20 text-white',
    time: 'text-white',
  },
  ready: {
    top: 'bg-linear-to-b from-basil-600 to-basil-700 text-white',
    side: 'bg-[#164f2e]',
    sideDark: 'bg-[#113f25]',
    icon: 'bg-white/20 text-white',
    time: 'text-white',
  },
}

/** Wall size: the step height plus the hover lift. */
const WALL = 'calc(var(--h) + var(--lift, 0px))'
const FACE = 'absolute transition-[height,width,background-color] duration-500 ease-[cubic-bezier(.2,.8,.2,1)]'

function Step({ stage, index, stageIdx, onJump }) {
  const allDone = stageIdx === STAGES.length - 1
  const reached = index <= stageIdx
  const state = allDone ? 'ready' : index < stageIdx ? 'done' : index === stageIdx ? 'current' : 'todo'
  const look = LOOK[state]
  const h = reached ? RISE[index] : FLAT
  const Icon = stage.icon
  const time = reached ? clockAt(stage.at) : index === STAGES.length - 1 ? `est. ${clockAt(stage.at)}` : 'Next'
  const status = state === 'todo' ? 'not started' : state === 'current' ? 'in progress' : 'done'

  return (
    <button
      type="button"
      onClick={() => onJump(index)}
      aria-current={index === stageIdx ? 'step' : undefined}
      className="group relative h-[86px] cursor-pointer rounded-xl transform-3d hover:[--lift:8px] sm:h-[104px]"
      style={{ '--h': `${h}px` }}
    >
      {/* Contact shadow on the floor */}
      <span aria-hidden="true" className="absolute inset-1 rounded-xl bg-ink-900/20 blur-md" />
      {/* Walls: front, left, right */}
      <span aria-hidden="true" className={`${FACE} inset-x-0 top-full origin-top ${look.side}`} style={{ height: WALL, transform: 'rotateX(90deg)' }} />
      <span aria-hidden="true" className={`${FACE} inset-y-0 right-full origin-right ${look.sideDark}`} style={{ width: WALL, transform: 'rotateY(90deg)' }} />
      <span aria-hidden="true" className={`${FACE} inset-y-0 left-full origin-left ${look.sideDark}`} style={{ width: WALL, transform: 'rotateY(-90deg)' }} />
      {/* Top face (the whole step rises a little more on hover) */}
      <span
        className={`absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-xl px-1 transition-[transform,background-color,color] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] [transform:translateZ(calc(var(--h)_+_var(--lift,0px)))] group-focus-visible:ring-4 group-focus-visible:ring-tomato-500 ${look.top}`}
      >
        {state === 'current' && (
          <span aria-hidden="true" className="absolute -inset-1 animate-pulse rounded-[14px] ring-2 ring-ocean-400 motion-reduce:animate-none" />
        )}
        <span className={`grid size-7 place-items-center rounded-lg ${look.icon}`}>
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <span className="text-[13px] leading-none font-extrabold sm:text-sm">{stage.label}</span>
        <span className={`gmono text-[10px] font-semibold sm:text-[11px] ${look.time}`}>{time}</span>
        <span className="sr-only">, {status}. Jump the demo here.</span>
      </span>
    </button>
  )
}

export default function StageSteps3D({ stageIdx, onJump }) {
  return (
    <Tilt max={10} restX={0} restY={-10} straighten={false} perspective={1000} className="w-full">
      <div
        role="group"
        aria-label="Order stages. Choose one to jump the demo to it."
        className="mx-auto grid w-full max-w-[440px] grid-cols-3 gap-3 px-2 pt-8 pb-2 transform-3d sm:gap-5"
        style={{ transform: 'rotateX(40deg)' }}
      >
        {STAGES.map((s, i) => (
          <Step key={s.id} stage={s} index={i} stageIdx={stageIdx} onJump={onJump} />
        ))}
      </div>
    </Tilt>
  )
}
