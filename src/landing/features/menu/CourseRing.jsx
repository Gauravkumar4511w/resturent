// A 3D ring of course cards beside the phone. It turns to whichever course the
// tabs select (or, while searching "All", to the first course with a match) and
// dims courses with no matches. Decorative mirror of the tabs (aria-hidden);
// mouse users can also click a card to pick that course.

import { useState } from 'react'
import { CATEGORIES } from '../../../data/menu.js'
import { COURSE_EMOJI, dishCount } from './menuSearch.js'

const N = CATEGORIES.length
const STEP = 360 / N
const R = 118

export default function CourseRing({ course, counts, searching, onPick }) {
  const index = course ? CATEGORIES.indexOf(course) : 0
  // Keep a running angle so the ring always takes the short way round.
  const [rot, setRot] = useState({ index, angle: -index * STEP })
  if (rot.index !== index) {
    let delta = (((index - rot.index) % N) + N) % N
    if (delta > N / 2) delta -= N
    setRot({ index, angle: rot.angle - delta * STEP })
  }
  const overview = !course

  return (
    <div aria-hidden="true" className="relative mx-auto h-[270px] w-full max-w-[380px] select-none" style={{ perspective: '900px' }}>
      <span className="absolute bottom-3 left-1/2 h-10 w-[72%] -translate-x-1/2 rounded-[100%] bg-ink-900/12 blur-xl" />
      <div
        className="absolute top-[46%] left-1/2 transform-3d transition-transform duration-[900ms] ease-[cubic-bezier(.2,.8,.2,1)]"
        style={{ transform: `translateZ(-${R}px) rotateX(${overview ? -12 : -5}deg) rotateY(${rot.angle}deg)` }}
      >
        {CATEGORIES.map((c, i) => {
          const front = !overview && i === index
          const n = counts[c]
          const dim = searching && n === 0
          return (
            <div
              key={c}
              onClick={() => onPick(c)}
              className="absolute top-[-80px] left-[-64px] h-[160px] w-[128px] cursor-pointer backface-hidden transition-transform duration-500"
              style={{ transform: `rotateY(${i * STEP}deg) translateZ(${R + (front ? 26 : 0)}px)` }}
            >
              <div
                className={`flex size-full flex-col items-center justify-center rounded-[1.6rem] bg-white text-center transition duration-500 ${
                  front ? 'shadow-clay-lg ring-2 ring-saffron-400' : 'shadow-clay ring-1 ring-line'
                } ${dim ? 'opacity-40' : ''}`}
              >
                <span className="grid size-16 place-items-center rounded-2xl bg-linear-to-b from-saffron-50 to-saffron-100 text-4xl ring-1 ring-saffron-200">
                  {COURSE_EMOJI[c]}
                </span>
                <span className="mt-3 text-sm font-extrabold text-ink-900">{c}</span>
                <span className="gmono mt-0.5 text-[11px] font-semibold text-ink-500">
                  {searching ? `${n} ${n === 1 ? 'match' : 'matches'}` : dishCount(n)}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
