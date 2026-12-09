// Spice Quiz board — rules in ./logic.js, contract in ../README.md.
// Phases: ready (3-2-1) → question (15 s, 4 answers) → reveal (right/wrong, who picked what, fun fact) … → done.
import { useId } from 'react'
import { Check, Lightbulb, Lock, X, Zap } from 'lucide-react'
import { haptic } from '../../ui/hooks.js'
import { cx } from '../../ui/tints.js'
import { ANSWER_MS } from './logic.js'
import { Announce, Finished, GetReady, Minis, NextIn, RoundPips, TimerRing, WhoAnswered } from './parts.jsx'
import { listNames, nameOf, signed } from './people.js'

const LETTERS = ['A', 'B', 'C', 'D']

const OPTION = {
  idle: 'cursor-pointer bg-white text-ink-900 shadow-[inset_0_1px_0_#fff,0_0_0_1px_var(--color-line-strong),0_4px_0_var(--color-line-strong)] hover:bg-tomato-50 active:translate-y-[3px] active:shadow-[inset_0_1px_0_#fff,0_0_0_1px_var(--color-line-strong),0_1px_0_var(--color-line-strong)]',
  chosen: 'translate-y-[3px] bg-ink-900 text-white shadow-[0_1px_0_#000]',
  dim: 'bg-white/70 text-ink-500 ring-1 ring-line',
  right: 'bg-basil-50 text-basil-700 ring-2 ring-basil-500',
  wrong: 'bg-tomato-50 text-tomato-700 ring-2 ring-tomato-400',
}
const LETTER = {
  idle: 'bg-canvas-2 text-ink-700 ring-1 ring-line',
  chosen: 'bg-white text-ink-900',
  dim: 'bg-canvas-2 text-ink-500',
  right: 'bg-basil-600 text-white',
  wrong: 'bg-tomato-600 text-white',
}

export default function Board({ room, state, me, move, now }) {
  const qid = useId()
  if (!state) return null
  if (state.phase === 'ready') {
    return (
      <GetReady
        endsAt={state.phaseEndsAt}
        now={now}
        emoji="🌶️"
        title="Spice Quiz"
        tint="tomato"
        tips={['Everyone gets the same question at once', 'Right answers score 10, plus up to 5 for speed', `${state.questions.length} questions — be quick!`]}
      />
    )
  }
  if (state.phase === 'done') return <Finished title="That’s all the questions!" />

  const players = room.players
  const total = state.questions.length
  const q = state.questions[state.round]
  const answers = state.answers[state.round] ?? {}
  const mine = me ? answers[me.id] : null
  const reveal = state.phase === 'reveal'
  const inGame = !!me && Object.hasOwn(state.scores, me.id)
  const canAnswer = inGame && !reveal && !mine

  const results = state.questions.map((_, i) => {
    if (i > state.round || (i === state.round && !reveal)) return null
    const a = me && state.answers[i]?.[me.id]
    return a ? (a.correct ? 'right' : 'wrong') : 'missed'
  })

  function pick(i) {
    if (!canAnswer) return
    haptic(15)
    move({ type: 'answer', choice: i })
  }

  const pickers = (i) => players.filter((p) => answers[p.id]?.choice === i)
  const rightNames = players.filter((p) => answers[p.id]?.correct).map((p) => nameOf(p, me))

  let said = `Question ${state.round + 1} of ${total}. ${q.q}`
  if (mine && !reveal) said = `Locked in: ${q.options[mine.choice]}. Waiting for the others.`
  if (reveal) said = `The answer is ${q.options[q.answer]}. ${mine ? (mine.correct ? `You got it: ${signed(mine.points)} points.` : 'You missed this one.') : inGame ? 'You didn’t answer in time.' : ''}`

  return (
    <div className="flex flex-col gap-3.5">
      <Announce>{said}</Announce>

      <div className="flex items-center justify-between gap-3">
        <RoundPips label={`Question ${state.round + 1} of ${total}`} current={state.round} results={results} />
        {reveal ? <NextIn endsAt={state.phaseEndsAt} now={now} last={state.round + 1 >= total} noun="question" /> : <TimerRing endsAt={state.phaseEndsAt} total={ANSWER_MS} now={now} tint="tomato" />}
      </div>

      <section key={state.round} className="rounded-3xl bg-white p-4 shadow-clay ring-1 ring-line/70 animate-pop-in" aria-labelledby={qid}>
        <p className="flex items-center gap-1.5 text-[11.5px] font-bold tracking-[0.04em] text-tomato-700 uppercase">
          <span aria-hidden="true">🌶️</span> Same question for everyone
        </p>
        <h3 id={qid} className="mt-1.5 text-[19px] leading-snug font-extrabold tracking-[-0.02em] text-balance text-ink-900">
          {q.q}
        </h3>
      </section>

      <ul className="flex flex-col gap-2.5" aria-label="Answers">
        {q.options.map((opt, i) => {
          const isRight = i === q.answer
          const isMine = mine?.choice === i
          if (reveal) {
            const k = isRight ? 'right' : isMine ? 'wrong' : 'dim'
            const who = pickers(i)
            return (
              <li key={i} className={cx('flex min-h-14 items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[15.5px] leading-snug font-bold', OPTION[k])}>
                <span className={cx('grid size-8 shrink-0 place-items-center rounded-full text-[13px] font-extrabold', LETTER[k])} aria-hidden="true">
                  {k === 'right' ? <Check className="size-4" strokeWidth={3} /> : k === 'wrong' ? <X className="size-4" strokeWidth={3} /> : LETTERS[i]}
                </span>
                <span className="min-w-0 flex-1">
                  {opt}
                  {(isRight || isMine) && (
                    <span className="mt-0.5 block text-[11.5px] font-bold tracking-[0.03em] uppercase">
                      {isRight && isMine ? 'Right — your pick' : isRight ? 'Right answer' : 'Your pick'}
                    </span>
                  )}
                </span>
                <Minis room={room} players={who} me={me} label={who.length ? `Picked by ${listNames(who.map((p) => nameOf(p, me)))}` : 'Nobody picked this'} />
              </li>
            )
          }
          const k = mine ? (isMine ? 'chosen' : 'dim') : 'idle'
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => pick(i)}
                aria-disabled={!canAnswer}
                aria-label={`${LETTERS[i]}: ${opt}${isMine ? ' (your answer, locked in)' : ''}`}
                className={cx('flex min-h-14 w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left text-[15.5px] leading-snug font-bold transition', OPTION[k], !inGame && 'cursor-default')}
              >
                <span className={cx('grid size-8 shrink-0 place-items-center rounded-full text-[13px] font-extrabold', LETTER[k])} aria-hidden="true">
                  {isMine ? <Lock className="size-3.5" strokeWidth={2.6} /> : LETTERS[i]}
                </span>
                <span className="min-w-0 flex-1">{opt}</span>
              </button>
            </li>
          )
        })}
      </ul>

      {!reveal && <WhoAnswered room={room} me={me} answered={(p) => !!answers[p.id]} locked={!!mine} />}

      {reveal && (
        <div key={`r${state.round}`} className="flex flex-col gap-2.5 animate-pop-in">
          {inGame && (
            <div className={cx('flex items-center gap-3 rounded-3xl p-3.5 ring-1', mine?.correct ? 'bg-basil-50 ring-basil-200' : 'bg-white ring-line shadow-clay')}>
              <span className={cx('grid size-12 shrink-0 place-items-center rounded-2xl font-gmono text-[17px] font-extrabold', mine?.correct ? 'bg-basil-600 text-white' : 'bg-canvas-2 text-ink-700')} aria-hidden="true">
                {signed(mine?.points ?? 0)}
              </span>
              <div className="min-w-0 flex-1">
                <p className={cx('text-[15.5px] font-extrabold', mine?.correct ? 'text-basil-700' : 'text-ink-900')}>
                  {mine?.correct ? 'You got it!' : mine ? 'Not this time' : 'Time’s up!'}
                </p>
                <p className="text-[13px] leading-snug text-ink-700">
                  {mine?.correct ? (
                    <span className="inline-flex items-center gap-1">
                      <Zap className="size-3.5 text-saffron-700" aria-hidden="true" />
                      10 for the answer + {mine.points - 10} speed bonus
                    </span>
                  ) : mine ? (
                    `It was ${q.options[q.answer]}.`
                  ) : (
                    'You didn’t pick an answer.'
                  )}
                </p>
              </div>
            </div>
          )}
          <p className="px-1 text-center text-[13px] font-semibold text-ink-700">{rightNames.length ? `Got it right: ${listNames(rightNames)}` : 'Nobody got this one!'}</p>
          <div className="flex gap-3 rounded-3xl bg-saffron-50 p-3.5 ring-1 ring-saffron-200">
            <Lightbulb className="mt-0.5 size-5 shrink-0 text-saffron-700" aria-hidden="true" />
            <p className="text-[14px] leading-snug text-ink-800">
              <span className="font-bold text-saffron-700">Fun fact: </span>
              {q.fact}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
