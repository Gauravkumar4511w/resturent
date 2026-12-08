import { useEffect, useId, useRef, useState } from 'react'
import { ArrowRight, Check, RotateCcw, Swords, Trophy, X } from 'lucide-react'
import { TABLE } from '../../../data/table.js'
import {
  CHALLENGE,
  QUESTIONS,
  TRIVIA_POINTS,
  TRIVIA_ROUND,
  shuffle,
  tableLabel,
  triviaOrder,
  triviaVerdict,
} from './gameData.js'

const LETTERS = ['A', 'B', 'C', 'D']

/**
 * Five-question food & spice quiz. Instant right/wrong feedback, +10 per right
 * answer (sent straight to the table score). `challenge` is the hub's challenge
 * state, so a round can count as Table 7's challenge.
 */
export default function SpiceTrivia({ onScore, onFinish, challenge, seed = 0, focusOnMount = false }) {
  const [order, setOrder] = useState(() => triviaOrder(seed))
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState(null)
  const [results, setResults] = useState([])
  const [done, setDone] = useState(false)
  const [wasChallenge, setWasChallenge] = useState(false) // did the finished round count for the challenge?
  const headingRef = useRef(null)
  const moveFocus = useRef(focusOnMount)
  const qid = useId()

  const q = QUESTIONS[order[index]]
  const answered = picked !== null
  const right = results.filter(Boolean).length
  const points = right * TRIVIA_POINTS
  const forChallenge = challenge?.status === 'accepted'

  // Keyboard users land on the next question (or the result) instead of a removed button.
  useEffect(() => {
    if (moveFocus.current) headingRef.current?.focus()
  }, [index, done])

  function choose(i) {
    if (answered) return
    const ok = i === q.answer
    setPicked(i)
    setResults((r) => [...r, ok])
    if (ok) onScore?.(TRIVIA_POINTS)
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

  return (
    <div className="flex flex-col gap-3">
      {forChallenge && !done && (
        <p className="chip self-start bg-plum-50 text-plum-700 ring-1 ring-plum-200">
          <Swords className="size-3.5" aria-hidden="true" />
          vs {tableLabel(CHALLENGE.from)} · beat their {CHALLENGE.target}
        </p>
      )}

      <div className="flex items-center justify-between gap-2">
        <p className="mono text-[11px] font-bold tracking-wider text-ink-500 uppercase">
          {done ? 'Round done' : `Q${index + 1} of ${TRIVIA_ROUND}`}
        </p>
        <ol className="flex gap-1" aria-label="Answers so far">
          {Array.from({ length: TRIVIA_ROUND }, (_, i) => {
            const r = results[i]
            const cls =
              r === true ? 'bg-basil-500' : r === false ? 'bg-tomato-500' : i === index && !done ? 'bg-ink-700' : 'bg-line-strong'
            return (
              <li key={i} className={`h-1.5 w-5 rounded-full transition-colors ${cls}`}>
                <span className="sr-only">
                  Question {i + 1}: {r === true ? 'right' : r === false ? 'wrong' : 'not answered'}
                </span>
              </li>
            )
          })}
        </ol>
        <p className="mono text-xs font-bold text-ink-900">
          <span className="font-semibold text-ink-500">Score</span> {points}
        </p>
      </div>

      {done ? (
        <div className="rounded-2xl bg-saffron-50 p-4 text-center ring-1 ring-saffron-200">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-saffron-300 text-ink-900">
            <Trophy className="size-6" aria-hidden="true" />
          </span>
          <p ref={headingRef} tabIndex={-1} className="mt-3 font-display text-xl font-bold text-ink-900 outline-none">
            {right} of {TRIVIA_ROUND} right
          </p>
          <p className="text-sm font-semibold text-saffron-700">{triviaVerdict(right)}</p>
          <p className="mt-2 text-sm text-ink-700" aria-live="polite">
            <span className="mono font-bold text-ink-900">+{points}</span> to {TABLE.label}’s game score.
          </p>
          {wasChallenge && (challenge?.status === 'won' || challenge?.status === 'lost') && (
            <p className={`mt-2 text-sm font-bold ${challenge.status === 'won' ? 'text-basil-700' : 'text-tomato-700'}`}>
              {challenge.status === 'won'
                ? `You beat ${tableLabel(CHALLENGE.from)}! +${CHALLENGE.bonus} bonus.`
                : `${tableLabel(CHALLENGE.from)} keeps the lead, ${CHALLENGE.target} to ${challenge.points}.`}
            </p>
          )}
          <button type="button" onClick={restart} className="btn-ink mt-4 w-full">
            <RotateCcw className="size-4" aria-hidden="true" />
            Play again
          </button>
        </div>
      ) : (
        <>
          <p
            ref={headingRef}
            tabIndex={-1}
            id={qid}
            className="font-display text-lg leading-snug font-bold text-ink-900 outline-none"
          >
            {q.q}
          </p>

          <div role="group" aria-labelledby={qid} className="grid grid-cols-2 gap-2">
            {q.options.map((opt, i) => {
              const state = !answered ? 'idle' : i === q.answer ? 'right' : i === picked ? 'wrong' : 'dim'
              const cls = {
                idle: 'cursor-pointer bg-white text-ink-900 ring-line-strong hover:bg-saffron-50 hover:ring-saffron-400',
                right: 'bg-basil-50 text-basil-700 ring-2 ring-basil-500',
                wrong: 'bg-tomato-50 text-tomato-700 ring-2 ring-tomato-400',
                dim: 'bg-white text-ink-500 ring-line',
              }[state]
              const badge = {
                idle: 'bg-paper-2 text-ink-700',
                right: 'bg-basil-600 text-white',
                wrong: 'bg-tomato-600 text-white',
                dim: 'bg-paper-2 text-ink-500',
              }[state]
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => choose(i)}
                  aria-disabled={answered}
                  className={`flex min-h-[52px] items-center gap-2 rounded-2xl px-2.5 py-2 text-left text-[13px] leading-tight font-bold ring-1 transition ${cls}`}
                >
                  <span className={`grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-extrabold ${badge}`} aria-hidden="true">
                    {state === 'right' ? <Check className="size-3.5" /> : state === 'wrong' ? <X className="size-3.5" /> : LETTERS[i]}
                  </span>
                  <span className="min-w-0">{opt}</span>
                  {state === 'right' && <span className="sr-only">(right answer)</span>}
                  {state === 'wrong' && <span className="sr-only">(your answer, wrong)</span>}
                </button>
              )
            })}
          </div>

          <div aria-live="polite">
            {answered && (
              <div className="animate-pop-in rounded-2xl bg-paper-2 p-3 ring-1 ring-line">
                <p className={`text-sm font-extrabold ${picked === q.answer ? 'text-basil-700' : 'text-tomato-700'}`}>
                  {picked === q.answer ? `Right! +${TRIVIA_POINTS}` : `Not quite. It’s ${q.options[q.answer]}.`}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-700">{q.fact}</p>
                <button type="button" onClick={next} className="btn-ink mt-3 w-full py-2">
                  {index + 1 < TRIVIA_ROUND ? 'Next question' : 'See my score'}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
