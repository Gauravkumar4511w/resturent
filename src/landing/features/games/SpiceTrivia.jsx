import { useEffect, useId, useRef, useState } from 'react'
import { ArrowRight, Check, RotateCcw, Swords, Trophy, X } from 'lucide-react'
import { GUESTS, TABLE } from '../../../data/table.js'
import { TINTS } from '../../ui/tints.js'
import { play } from './hooks.js'
import {
  CHALLENGE,
  QUESTIONS,
  SIM_GUESTS,
  TABLE_PICKS,
  TRIVIA_POINTS,
  TRIVIA_ROUND,
  shuffle,
  tableLabel,
  triviaOrder,
  triviaVerdict,
} from './gameData.js'

const LETTERS = ['A', 'B', 'C', 'D']
const GUEST = Object.fromEntries(GUESTS.map((g) => [g.id, g]))
// Cards waiting in the deck behind the question (decorative depth).
const DECK = [
  'translate-y-2 -translate-z-4 rotate-z-[1.5deg]',
  'translate-y-4 -translate-z-8 -rotate-z-[1.5deg]',
  'translate-y-6 -translate-z-12 rotate-z-[1deg]',
]

function names(list) {
  if (list.length <= 1) return list.join('')
  return `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`
}

/**
 * Five-question food & spice quiz, played as a table round: Priya, Arjun and
 * Sam get the same question on their phones, and their picks show once you
 * answer. Questions sit on a 3D deck; each new one is dealt off the top.
 * `challenge` is the room's challenge state, so a round can count against Table 7.
 */
export default function SpiceTrivia({ onScore, onTableScore, onFinish, challenge, seed = 0, focusOnMount = false }) {
  const [order, setOrder] = useState(() => triviaOrder(seed))
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState(null)
  const [results, setResults] = useState([])
  const [done, setDone] = useState(false)
  const [wasChallenge, setWasChallenge] = useState(false)
  const headingRef = useRef(null)
  const cardRef = useRef(null)
  const moveFocus = useRef(focusOnMount)
  const qid = useId()

  const qIndex = order[index]
  const q = QUESTIONS[qIndex]
  const picks = TABLE_PICKS[qIndex]
  const answered = picked !== null
  const right = results.filter(Boolean).length
  const points = right * TRIVIA_POINTS
  const forChallenge = challenge?.status === 'accepted'
  const left = TRIVIA_ROUND - index - 1

  // Keyboard users land on the next question (or the result) instead of a removed button,
  // and each new card is dealt off the deck (a 3D flip down; none with reduced motion).
  useEffect(() => {
    if (!moveFocus.current) return
    headingRef.current?.focus()
    const anim = play(
      cardRef.current,
      [
        { transform: 'translateY(-14px) rotateX(-78deg)', opacity: 0 },
        { transform: 'translateY(0) rotateX(0deg)', opacity: 1 },
      ],
      { duration: 520 },
    )
    return () => anim?.cancel()
  }, [index, done])

  function choose(i) {
    if (answered) return
    const ok = i === q.answer
    setPicked(i)
    setResults((r) => [...r, ok])
    if (ok) onScore?.(TRIVIA_POINTS)
    // Everyone else at the table answered too.
    const rightGuests = SIM_GUESTS.filter((id) => picks[id] === q.answer)
    if (rightGuests.length) onTableScore?.(rightGuests, TRIVIA_POINTS)
  }

  function next() {
    moveFocus.current = true
    if (index + 1 < TRIVIA_ROUND) {
      setIndex(index + 1)
      setPicked(null)
      return
    }
    setDone(true)
    setWasChallenge(forChallenge)
    onFinish?.(points)
  }

  function restart() {
    moveFocus.current = true
    setOrder(shuffle(QUESTIONS.map((_, i) => i)).slice(0, TRIVIA_ROUND))
    setIndex(0)
    setPicked(null)
    setResults([])
    setDone(false)
    setWasChallenge(false)
  }

  const othersRight = SIM_GUESTS.filter((id) => picks[id] === q.answer).map((id) => GUEST[id].name)

  return (
    <div className="flex flex-col gap-3">
      {forChallenge && !done && (
        <p className="pill self-start bg-plum-50 text-plum-700 ring-1 ring-plum-200">
          <Swords className="size-3.5" aria-hidden="true" />
          vs {tableLabel(CHALLENGE.from)} · beat their {CHALLENGE.target}
        </p>
      )}

      <div className="flex items-center justify-between gap-2">
        <p className="gmono text-[11px] font-bold tracking-wider text-ink-500 uppercase">
          {done ? 'Round done' : `Q${index + 1} of ${TRIVIA_ROUND}`}
        </p>
        <ol className="flex gap-1" aria-label="Answers so far">
          {Array.from({ length: TRIVIA_ROUND }, (_, i) => {
            const r = results[i]
            const cls = r === true ? 'bg-basil-500' : r === false ? 'bg-tomato-500' : i === index && !done ? 'bg-ink-700' : 'bg-line-strong'
            return (
              <li key={i} className={`h-1.5 w-4 rounded-full transition-colors sm:w-5 ${cls}`}>
                <span className="sr-only">
                  Question {i + 1}: {r === true ? 'right' : r === false ? 'wrong' : 'not answered'}
                </span>
              </li>
            )
          })}
        </ol>
        <p className="gmono text-xs font-bold text-ink-900">
          <span className="font-semibold text-ink-500">Score</span> {points}
        </p>
      </div>

      {/* Question card on top of a 3D deck. Answering turns the card over (rotateY) to show the answer. */}
      <div className={`relative perspective-[800px] ${done ? '' : 'pb-4'}`}>
        <div className="relative transform-3d">
          {!done &&
            DECK.slice(0, Math.min(3, left)).map((d) => (
              <span key={d} aria-hidden="true" className={`absolute inset-0 rounded-2xl bg-white ring-1 ring-line shadow-clay ${d}`} />
            ))}
          {/* Own perspective: the flip is drawn inside this card's plane, so it never cuts through the deck. */}
          <div ref={cardRef} className="relative origin-top perspective-[900px]">
            {done ? (
              <div className="rounded-2xl bg-white p-4 text-center ring-1 ring-line shadow-clay">
                <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-linear-to-b from-saffron-300 to-saffron-400 text-ink-900 shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_3px_0_var(--color-saffron-500)]">
                  <Trophy className="size-6" aria-hidden="true" />
                </span>
                <p ref={headingRef} tabIndex={-1} className="mt-3 text-xl font-extrabold tracking-tight text-ink-900 outline-none">
                  {right} of {TRIVIA_ROUND} right
                </p>
                <p className="text-sm font-bold text-saffron-700">{triviaVerdict(right)}</p>
                <p className="mt-2 text-sm text-ink-700" aria-live="polite">
                  <span className="gmono font-bold text-ink-900">+{points}</span> to {TABLE.label}’s game score.
                </p>
                {wasChallenge && (challenge?.status === 'won' || challenge?.status === 'lost') && (
                  <p className={`mt-2 text-sm font-bold ${challenge.status === 'won' ? 'text-basil-700' : 'text-tomato-700'}`}>
                    {challenge.status === 'won'
                      ? `You beat ${tableLabel(CHALLENGE.from)}! +${CHALLENGE.bonus} bonus.`
                      : `${tableLabel(CHALLENGE.from)} keeps the lead, ${CHALLENGE.target} to ${challenge.points}.`}
                  </p>
                )}
              </div>
            ) : (
              <div
                key={index}
                className={`grid transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] transform-3d ${answered ? 'rotate-y-180' : ''}`}
              >
                {/* front: the question */}
                <div className="rounded-2xl bg-white p-4 ring-1 ring-line shadow-clay backface-hidden [grid-area:1/1]">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold text-ink-500">
                    <span className="flex -space-x-1.5" aria-hidden="true">
                      {GUESTS.map((g) => (
                        <span key={g.id} className={`grid size-5 place-items-center rounded-full text-[8px] font-extrabold ring-2 ring-white ${TINTS[g.tint].solid}`}>
                          {g.initials}
                        </span>
                      ))}
                    </span>
                    Table round · all 4 of you
                  </p>
                  <p ref={headingRef} tabIndex={-1} id={qid} className="mt-2 text-[17px] leading-snug font-extrabold tracking-tight text-ink-900 outline-none">
                    {q.q}
                  </p>
                </div>
                {/* back: the answer (a live region, filled once you answer) */}
                <div
                  aria-live="polite"
                  className={`rotate-y-180 rounded-2xl p-4 ring-1 shadow-clay backface-hidden [grid-area:1/1] ${
                    picked === q.answer ? 'bg-basil-50 ring-basil-200' : 'bg-tomato-50 ring-tomato-200'
                  }`}
                >
                  {answered && (
                    <>
                      <p className={`text-sm font-extrabold ${picked === q.answer ? 'text-basil-700' : 'text-tomato-700'}`}>
                        {picked === q.answer ? `Right! +${TRIVIA_POINTS}` : `Not quite. It’s ${q.options[q.answer]}.`}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-ink-700">{q.fact}</p>
                      <p className="mt-1.5 text-xs font-bold text-ink-900">
                        {othersRight.length
                          ? `${names(othersRight)} got it too: +${TRIVIA_POINTS}${othersRight.length > 1 ? ' each' : ''}.`
                          : 'Nobody else at the table got this one.'}
                      </p>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {done ? (
        <button type="button" onClick={restart} className="btn-clay-ink btn-sm w-full">
          <RotateCcw className="size-4" aria-hidden="true" />
          Play again
        </button>
      ) : (
        <>
          <div role="group" aria-labelledby={qid} className="grid grid-cols-2 gap-2">
            {q.options.map((opt, i) => {
              const state = !answered ? 'idle' : i === q.answer ? 'right' : i === picked ? 'wrong' : 'dim'
              const cls = {
                idle: 'cursor-pointer bg-white text-ink-900 ring-line-strong shadow-[0_3px_0_var(--color-line-strong)] hover:-translate-y-0.5 hover:bg-saffron-50 hover:ring-saffron-400 active:translate-y-[3px] active:shadow-none',
                right: 'bg-basil-50 text-basil-700 ring-2 ring-basil-500 shadow-[0_3px_0_var(--color-basil-300)]',
                wrong: 'bg-tomato-50 text-tomato-700 ring-2 ring-tomato-500 shadow-[0_3px_0_var(--color-tomato-200)]',
                dim: 'bg-white text-ink-500 ring-line',
              }[state]
              const badge = {
                idle: 'bg-canvas-2 text-ink-700',
                right: 'bg-basil-600 text-white',
                wrong: 'bg-tomato-600 text-white',
                dim: 'bg-canvas-2 text-ink-500',
              }[state]
              const who = answered ? SIM_GUESTS.filter((id) => picks[id] === i) : []
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => choose(i)}
                  aria-disabled={answered}
                  className={`relative flex min-h-[52px] items-center gap-2 rounded-2xl px-2.5 py-2 text-left text-[13px] leading-tight font-bold ring-1 transition ${cls}`}
                >
                  <span className={`grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-extrabold ${badge}`} aria-hidden="true">
                    {state === 'right' ? <Check className="size-3.5" /> : state === 'wrong' ? <X className="size-3.5" /> : LETTERS[i]}
                  </span>
                  <span className="min-w-0">{opt}</span>
                  {state === 'right' && <span className="sr-only">(right answer)</span>}
                  {state === 'wrong' && <span className="sr-only">(your answer, wrong)</span>}
                  {who.length > 0 && (
                    <span className="absolute -top-2 -right-1 flex -space-x-1.5">
                      {who.map((id) => (
                        <span
                          key={id}
                          className={`grid size-5 place-items-center rounded-full text-[8px] font-extrabold ring-2 ring-white motion-safe:animate-pop-in ${TINTS[GUEST[id].tint].solid}`}
                          aria-hidden="true"
                        >
                          {GUEST[id].initials}
                        </span>
                      ))}
                      <span className="sr-only">(picked by {names(who.map((id) => GUEST[id].name))})</span>
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          <div className="grid min-h-10 place-items-center">
            {answered ? (
              <button type="button" onClick={next} className="btn-clay-ink btn-sm w-full">
                {index + 1 < TRIVIA_ROUND ? 'Next question' : 'See my score'}
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            ) : (
              <p className="text-center text-xs leading-snug font-semibold text-ink-700">
                Priya, Arjun and Sam are answering on their phones too.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  )
}
