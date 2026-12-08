import { useEffect, useId, useRef, useState } from 'react'
import { ArrowRight, Check, RotateCcw, Trophy, X } from 'lucide-react'

export const POINTS_PER_CORRECT = 10

const QUESTIONS = [
  {
    q: 'Which spice is the most expensive in the world by weight?',
    options: ['Cardamom', 'Saffron', 'Vanilla', 'Black pepper'],
    answer: 1,
    fact: 'Each crocus flower gives just three hand-picked stigmas — it takes roughly 150,000 flowers to make a kilo.',
  },
  {
    q: 'Cloves are the dried ___ of an evergreen tree.',
    options: ['Seeds', 'Bark', 'Flower buds', 'Berries'],
    answer: 2,
    fact: 'Clove buds are picked before they open and sun-dried until dark brown. Cinnamon, by contrast, is bark.',
  },
  {
    q: 'Chillies are central to Indian cooking today — but where did they originally come from?',
    options: ['The Americas', 'Persia', 'China', 'East Africa'],
    answer: 0,
    fact: 'Portuguese traders brought chillies to India in the 1500s. Before that, the heat came from black pepper and long pepper.',
  },
  {
    q: 'Black pepper is native to which part of India?',
    options: ['The Punjab plains', 'The Malabar Coast', 'The Rann of Kutch', 'The Sundarbans'],
    answer: 1,
    fact: 'Pepper grows wild in the Western Ghats behind the Malabar Coast — it was so prized in trade it was called “black gold”.',
  },
  {
    q: 'What does “garam” mean in garam masala?',
    options: ['Ground', 'Royal', 'Hot or warming', 'Mixed'],
    answer: 2,
    fact: 'It refers to “warming” spices like cinnamon, clove and cardamom — not chilli heat. “Masala” simply means spice blend.',
  },
]

const LETTERS = ['A', 'B', 'C', 'D']

function verdict(score) {
  if (score === QUESTIONS.length) return 'Spice master'
  if (score >= 3) return 'Masala maven'
  if (score >= 1) return 'Curious taster'
  return 'Fresh palate'
}

/**
 * Table mini-game: five-question spice quiz (panel body — framed by TableGames).
 * Points are awarded once per visit, for the first completed round.
 */
export default function SpiceTrivia({ onEarn }) {
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState(null)
  const [results, setResults] = useState([]) // true / false per answered question
  const [done, setDone] = useState(false)
  const [rewarded, setRewarded] = useState(false) // first completed round already paid out?
  const [lastAward, setLastAward] = useState(null) // points paid for the round just finished
  const headingRef = useRef(null)
  const questionId = useId()
  const interacted = useRef(false)

  const q = QUESTIONS[index]
  const answered = picked !== null
  const score = results.filter(Boolean).length
  const forPoints = !rewarded

  // Move focus to the new question / result so keyboard users aren't stranded.
  useEffect(() => {
    if (!interacted.current) return
    headingRef.current?.focus()
  }, [index, done])

  function pick(i) {
    if (answered) return
    setPicked(i)
    setResults((r) => [...r, i === q.answer])
  }

  function next() {
    interacted.current = true
    if (index + 1 < QUESTIONS.length) {
      setIndex(index + 1)
      setPicked(null)
      return
    }
    setDone(true)
    if (forPoints) {
      const pts = score * POINTS_PER_CORRECT
      setRewarded(true)
      setLastAward(pts)
      if (pts > 0) onEarn?.(pts, `Spice Trivia — ${score}/${QUESTIONS.length} correct`)
    } else {
      setLastAward(null)
    }
  }

  function restart() {
    interacted.current = true
    setIndex(0)
    setPicked(null)
    setResults([])
    setDone(false)
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[11px] font-semibold tracking-widest text-char-600 uppercase">
          {done ? 'Round complete' : `Question ${index + 1} of ${QUESTIONS.length}`}
          <span className="text-char-500 normal-case">
            {' '}
            · {forPoints || (done && lastAward != null) ? `+${POINTS_PER_CORRECT} pts per correct answer` : 'practice round'}
          </span>
        </p>
        <div className="flex items-center gap-3">
          <ol className="flex gap-1.5" aria-label="Quiz progress">
            {QUESTIONS.map((_, i) => {
              const r = results[i]
              return (
                <li
                  key={i}
                  className={`h-1.5 w-6 rounded-full transition-colors ${
                    r === true
                      ? 'bg-herb-500'
                      : r === false
                        ? 'bg-chili-500'
                        : i === index && !done
                          ? 'bg-char-900'
                          : 'bg-char-900/15'
                  }`}
                >
                  <span className="sr-only">
                    Question {i + 1}: {r === true ? 'correct' : r === false ? 'wrong' : 'not answered'}
                  </span>
                </li>
              )
            })}
          </ol>
          <p className="mono text-sm font-semibold text-char-700">
            {score}/{QUESTIONS.length}
          </p>
        </div>
      </div>

      {done ? (
        <div className="mt-6 flex flex-col items-start gap-4 rounded-2xl bg-char-900 p-6 text-cream-50 sm:flex-row sm:items-center">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-ember-500 text-char-950">
            <Trophy className="size-7" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p ref={headingRef} tabIndex={-1} className="font-display text-2xl font-semibold outline-none">
              {score}/{QUESTIONS.length} — {verdict(score)}
            </p>
            <p className="mt-1 text-sm text-cream-200/75" aria-live="polite">
              {lastAward != null ? (
                <>
                  <span className="mono font-semibold text-ember-300">+{lastAward} pts</span> added to your rewards balance.
                </>
              ) : (
                'Points are earned on your first round each visit — this one was for bragging rights.'
              )}
            </p>
          </div>
          <button type="button" onClick={restart} className="btn-primary shrink-0 px-5 py-2.5">
            <RotateCcw className="size-4" aria-hidden="true" />
            Play again
          </button>
        </div>
      ) : (
        <>
          <p
            ref={headingRef}
            tabIndex={-1}
            id={questionId}
            className="mt-4 font-display text-xl leading-snug font-semibold text-char-900 outline-none sm:text-2xl"
          >
            {q.q}
          </p>

          <div role="group" aria-labelledby={questionId} className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {q.options.map((opt, i) => {
              const isAnswer = i === q.answer
              const isPicked = i === picked
              const state = !answered ? 'idle' : isAnswer ? 'right' : isPicked ? 'wrong' : 'dim'
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => pick(i)}
                  aria-disabled={answered}
                  className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold ring-1 transition ${
                    state === 'idle'
                      ? 'cursor-pointer bg-white text-char-900 ring-char-900/10 hover:-translate-y-0.5 hover:ring-ember-500/60 active:translate-y-0'
                      : state === 'right'
                        ? 'bg-herb-500 text-char-950 ring-herb-500'
                        : state === 'wrong'
                          ? 'bg-chili-400 text-char-950 ring-chili-400'
                          : 'bg-white/60 text-char-900/45 ring-char-900/5'
                  }`}
                >
                  <span
                    className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                      state === 'idle' ? 'bg-char-900/[0.06] text-char-700' : state === 'dim' ? 'bg-char-900/5' : 'bg-white/25'
                    }`}
                    aria-hidden="true"
                  >
                    {state === 'right' ? <Check className="size-4" /> : state === 'wrong' ? <X className="size-4" /> : LETTERS[i]}
                  </span>
                  <span>{opt}</span>
                  {state === 'right' && <span className="sr-only">(correct answer)</span>}
                  {state === 'wrong' && <span className="sr-only">(your answer, incorrect)</span>}
                </button>
              )
            })}
          </div>

          <div aria-live="polite" className="mt-4">
            {answered && (
              <div className="flex animate-slide-in flex-col gap-4 rounded-2xl bg-char-900/[0.05] p-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <p
                    className={`inline-block rounded-xl px-3 py-1 text-[13px] leading-snug font-bold ${
                      picked === q.answer ? 'bg-herb-500 text-char-950' : 'bg-chili-400 text-char-950'
                    }`}
                  >
                    {picked === q.answer
                      ? `Correct!${forPoints ? ` +${POINTS_PER_CORRECT} pts when you finish the round` : ''}`
                      : `Not quite — it’s ${q.options[q.answer]}.`}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-char-700">{q.fact}</p>
                </div>
                <button type="button" onClick={next} className="btn-dark shrink-0">
                  {index + 1 >= QUESTIONS.length ? 'See score' : 'Next question'}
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
