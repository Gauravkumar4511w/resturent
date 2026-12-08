import { useEffect, useId, useRef } from 'react'
import { ArrowRight, Check, RotateCcw, Swords, Trophy, X } from 'lucide-react'
import { focusInView } from './playHooks.js'
import {
  CHALLENGE_BONUS,
  CHALLENGE_TARGET,
  QUESTIONS,
  TRIVIA_POINTS,
  TRIVIA_ROUND,
  newTriviaRound,
  tableLabel,
  triviaVerdict,
} from './playData.js'

const LETTERS = ['A', 'B', 'C', 'D']

/**
 * Five-question food & spice quiz with instant feedback. The round lives in
 * the Play screen (so a challenge can start one and it survives tab switches):
 *   round      from newTriviaRound()
 *   setRound   state setter
 *   onScore(points)              each right answer
 *   onFinish(challenge, right)   challenge rounds only → 'won' | 'lost' | null
 *   focusSignal                  bump to move focus to the current question
 */
export default function SpiceTrivia({ round, setRound, onScore, onFinish, table, focusSignal = 0 }) {
  const headingRef = useRef(null)
  const qid = useId()
  const stepKey = `${round.id}:${round.index}:${round.done}:${focusSignal}`
  const lastKey = useRef(stepKey)

  // Keyboard users land on the next question (or the result) instead of a removed button.
  useEffect(() => {
    if (lastKey.current === stepKey) return
    lastKey.current = stepKey
    focusInView(headingRef.current)
  }, [stepKey])

  const q = QUESTIONS[round.order[round.index]] ?? QUESTIONS[0]
  const answered = round.picked !== null
  const right = round.results.filter(Boolean).length
  const points = right * TRIVIA_POINTS
  const ch = round.challenge

  function choose(i) {
    if (answered || round.done) return
    const ok = i === q.answer
    setRound({ ...round, picked: i, results: [...round.results, ok] })
    if (ok) onScore(TRIVIA_POINTS)
  }

  function next() {
    if (round.index + 1 < TRIVIA_ROUND) {
      setRound({ ...round, index: round.index + 1, picked: null })
      return
    }
    const outcome = ch ? onFinish(ch, right) : null
    setRound({ ...round, done: true, outcome })
  }

  function restart() {
    setRound(newTriviaRound({ avoid: round.order }))
  }

  return (
    <div className="flex flex-col gap-3">
      {ch && !round.done && (
        <p className="chip self-start bg-plum-50 text-plum-700 ring-1 ring-plum-200">
          <Swords className="size-3.5" aria-hidden="true" />
          vs {tableLabel(ch.from)} · {CHALLENGE_TARGET} of {TRIVIA_ROUND} right wins
        </p>
      )}

      <div className="flex items-center justify-between gap-2">
        <p className="mono text-[11px] font-bold tracking-wider text-ink-500 uppercase">
          {round.done ? 'Round done' : `Question ${round.index + 1} of ${TRIVIA_ROUND}`}
        </p>
        <ol className="flex gap-1" aria-label="Answers so far">
          {Array.from({ length: TRIVIA_ROUND }, (_, i) => {
            const r = round.results[i]
            const cls = r === true ? 'bg-basil-500' : r === false ? 'bg-tomato-500' : i === round.index && !round.done ? 'bg-ink-700' : 'bg-line-strong'
            return (
              <li key={i} className={`h-1.5 w-5 rounded-full transition-colors ${cls}`}>
                <span className="sr-only">
                  Question {i + 1}: {r === true ? 'right' : r === false ? 'wrong' : 'not answered'}
                </span>
              </li>
            )
          })}
        </ol>
      </div>

      {round.done ? (
        <div className="rounded-2xl bg-saffron-50 p-4 text-center ring-1 ring-saffron-200">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-saffron-300 text-ink-900">
            <Trophy className="size-6" aria-hidden="true" />
          </span>
          <h3 ref={headingRef} tabIndex={-1} className="mt-3 font-display text-xl font-bold text-ink-900 outline-none">
            {right} of {TRIVIA_ROUND} right
          </h3>
          <p className="text-sm font-semibold text-saffron-700">{triviaVerdict(right)}</p>
          <p className="mt-2 text-sm text-ink-700">
            <span className="mono font-bold text-ink-900">+{points}</span> game points for you, added to {tableLabel(table)}’s score.
          </p>
          {round.outcome === 'won' && (
            <p className="mt-3 rounded-xl bg-basil-50 px-3 py-2 text-sm font-bold text-basil-700 ring-1 ring-basil-200">
              You beat {tableLabel(ch.from)}! +{CHALLENGE_BONUS} for {tableLabel(table)}.
            </p>
          )}
          {round.outcome === 'lost' && (
            <p className="mt-3 rounded-xl bg-tomato-50 px-3 py-2 text-sm font-bold text-tomato-700 ring-1 ring-tomato-200">
              {tableLabel(ch.from)} wins this one. You needed {CHALLENGE_TARGET} right.
            </p>
          )}
          <button type="button" onClick={restart} className="btn-ink mt-4 w-full">
            <RotateCcw className="size-4" aria-hidden="true" />
            Play again
          </button>
        </div>
      ) : (
        <>
          <h3 ref={headingRef} tabIndex={-1} id={qid} className="font-display text-lg leading-snug font-bold text-ink-900 outline-none">
            {q.q}
          </h3>

          <div role="group" aria-labelledby={qid} className="grid grid-cols-2 gap-2">
            {q.options.map((opt, i) => {
              const state = !answered ? 'idle' : i === q.answer ? 'right' : i === round.picked ? 'wrong' : 'dim'
              const cls = {
                idle: 'cursor-pointer bg-white text-ink-900 ring-1 ring-line-strong hover:bg-saffron-50 hover:ring-saffron-400',
                right: 'bg-basil-50 text-basil-700 ring-2 ring-basil-500',
                wrong: 'bg-tomato-50 text-tomato-700 ring-2 ring-tomato-400',
                dim: 'bg-white text-ink-500 ring-1 ring-line',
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
                  className={`flex min-h-[52px] items-center gap-2 rounded-2xl px-2.5 py-2 text-left text-[13px] leading-tight font-bold transition ${cls}`}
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
                <p className={`text-sm font-extrabold ${round.picked === q.answer ? 'text-basil-700' : 'text-tomato-700'}`}>
                  {round.picked === q.answer ? `Right! +${TRIVIA_POINTS} game points` : `Not quite. It’s ${q.options[q.answer]}.`}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-700">{q.fact}</p>
                <button type="button" onClick={next} className="btn-ink mt-3 w-full py-2">
                  {round.index + 1 < TRIVIA_ROUND ? 'Next question' : ch ? 'See if you won' : 'See my score'}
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
