// Emoji Dish Guess board — rules in ./logic.js, contract in ../README.md.
// Phases: ready (3-2-1) → question (12 s, emoji clue + 4 dishes) → reveal (dish, who got it, who was first) … → done.
import { Check, Lock, X, Zap } from 'lucide-react'
import { haptic } from '../../ui/hooks.js'
import { WASH, cx } from '../../ui/tints.js'
import { ANSWER_MS, FIRST_POINTS, RIGHT_POINTS } from './logic.js'
import { Announce, Finished, GetReady, Minis, NextIn, RoundPips, TeamPill, TimerRing, WhoAnswered } from '../quiz/parts.jsx'
import { listNames, nameOf, signed } from '../quiz/people.js'

const OPTION = {
  idle: 'cursor-pointer bg-white text-ink-900 shadow-[inset_0_1px_0_#fff,0_0_0_1px_var(--color-line-strong),0_4px_0_var(--color-line-strong)] hover:bg-ocean-50 active:translate-y-[3px] active:shadow-[inset_0_1px_0_#fff,0_0_0_1px_var(--color-line-strong),0_1px_0_var(--color-line-strong)]',
  chosen: 'translate-y-[3px] bg-ink-900 text-white shadow-[0_1px_0_#000]',
  dim: 'bg-white/70 text-ink-500 ring-1 ring-line',
  right: 'bg-basil-50 text-basil-700 ring-2 ring-basil-500',
  wrong: 'bg-tomato-50 text-tomato-700 ring-2 ring-tomato-400',
}

export default function Board({ room, state, me, move, now }) {
  if (!state) return null
  if (state.phase === 'ready') {
    return (
      <GetReady
        endsAt={state.phaseEndsAt}
        now={now}
        emoji="🤔"
        title="Emoji Dish Guess"
        tint="ocean"
        tips={['Read the emoji, pick the dish', 'One guess per round — 12 seconds', `First right guess ${FIRST_POINTS}, other right guesses ${RIGHT_POINTS}`]}
      />
    )
  }
  if (state.phase === 'done') return <Finished title="That’s all the dishes!" />

  const players = room.players
  const total = state.rounds.length
  const r = state.rounds[state.round]
  const answers = state.answers[state.round] ?? {}
  const mine = me ? answers[me.id] : null
  const reveal = state.phase === 'reveal'
  const inGame = !!me && Object.hasOwn(state.scores, me.id)
  const canAnswer = inGame && !reveal && !mine
  const dish = r.options[r.answer]

  const results = state.rounds.map((_, i) => {
    if (i > state.round || (i === state.round && !reveal)) return null
    const a = me && state.answers[i]?.[me.id]
    return a ? (a.correct ? 'right' : 'wrong') : 'missed'
  })

  function guess(i) {
    if (!canAnswer) return
    haptic(15)
    move({ type: 'guess', choice: i })
  }

  const firstPlayer = players.find((p) => answers[p.id]?.first)
  const alsoRight = players.filter((p) => answers[p.id]?.correct && !answers[p.id]?.first)

  let said = `Round ${state.round + 1} of ${total}. Which dish is this?`
  if (mine && !reveal) said = `Locked in: ${r.options[mine.choice]}. Waiting for the others.`
  if (reveal) {
    said = `It was ${dish}. ${firstPlayer ? `${nameOf(firstPlayer, me)} got it first.` : 'Nobody got it.'} ${mine?.correct ? `You scored ${mine.points}.` : ''}`
  }

  return (
    <div className="flex flex-col gap-3.5">
      <Announce>{said}</Announce>

      <div className="flex items-center justify-between gap-3">
        <RoundPips label={`Round ${state.round + 1} of ${total}`} current={state.round} results={results} />
        {reveal ? <NextIn endsAt={state.phaseEndsAt} now={now} last={state.round + 1 >= total} /> : <TimerRing endsAt={state.phaseEndsAt} total={ANSWER_MS} now={now} tint="ocean" />}
      </div>

      {/* The clue */}
      <section key={state.round} className={cx('relative overflow-hidden rounded-3xl px-4 pt-5 pb-4 text-center shadow-clay ring-1 ring-ocean-200 animate-pop-in', WASH.ocean)} aria-label="Emoji clue">
        <p role="img" aria-label={`Emoji clue: ${r.emoji}`} className="text-[64px] leading-none tracking-[0.12em] drop-shadow-[0_6px_10px_rgb(27_79_138/0.2)]">
          {r.emoji}
        </p>
        {reveal ? (
          <div className="mt-3">
            <p className="text-[21px] font-extrabold tracking-[-0.02em] text-ink-900">{dish}</p>
            <p className="text-[13px] font-semibold text-ocean-700">{r.read}</p>
          </div>
        ) : (
          <p className="mt-3 text-[16px] font-extrabold tracking-[-0.01em] text-ink-900">
            Which dish is <em className="accent text-ocean-700">this</em>?
          </p>
        )}
      </section>

      <ul className="grid grid-cols-2 gap-2.5" aria-label="Dishes">
        {r.options.map((opt, i) => {
          const isRight = i === r.answer
          const isMine = mine?.choice === i
          if (reveal) {
            const k = isRight ? 'right' : isMine ? 'wrong' : 'dim'
            const who = players.filter((p) => answers[p.id]?.choice === i)
            return (
              <li key={i} className={cx('flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl px-2.5 py-2.5 text-center text-[15px] leading-tight font-bold', OPTION[k])}>
                <span className="flex items-center gap-1">
                  {k === 'right' && <Check className="size-4 shrink-0" strokeWidth={3} aria-hidden="true" />}
                  {k === 'wrong' && <X className="size-4 shrink-0" strokeWidth={3} aria-hidden="true" />}
                  {opt}
                </span>
                {(isRight || isMine) && <span className="text-[10.5px] font-bold tracking-[0.04em] uppercase">{isRight && isMine ? 'Right — you' : isRight ? 'Right' : 'Your pick'}</span>}
                <Minis room={room} players={who} me={me} label={who.length ? `Picked by ${listNames(who.map((p) => nameOf(p, me)))}` : 'Nobody picked this'} />
              </li>
            )
          }
          const k = mine ? (isMine ? 'chosen' : 'dim') : 'idle'
          return (
            <li key={i} className="flex">
              <button
                type="button"
                onClick={() => guess(i)}
                aria-disabled={!canAnswer}
                aria-label={`${opt}${isMine ? ' (your guess, locked in)' : ''}`}
                className={cx('flex min-h-[76px] w-full flex-col items-center justify-center gap-1 rounded-2xl px-2.5 py-2.5 text-center text-[15px] leading-tight font-bold transition', OPTION[k], !inGame && 'cursor-default')}
              >
                {isMine && <Lock className="size-3.5" strokeWidth={2.6} aria-hidden="true" />}
                {opt}
              </button>
            </li>
          )
        })}
      </ul>

      {!reveal && <WhoAnswered room={room} me={me} answered={(p) => !!answers[p.id]} locked={!!mine} verb="guessed" />}

      {reveal && (
        <div key={`r${state.round}`} className="flex flex-col gap-2.5 animate-pop-in">
          <div className="rounded-3xl bg-white p-3.5 shadow-clay ring-1 ring-line/70">
            {firstPlayer ? (
              <p className="flex flex-wrap items-center gap-2 text-[14.5px] font-bold text-ink-900">
                <span className="inline-flex items-center gap-1 rounded-full bg-saffron-100 px-2.5 py-1 text-[12px] font-extrabold text-saffron-700 ring-1 ring-saffron-200">
                  <Zap className="size-3.5" aria-hidden="true" />
                  First
                </span>
                <span>{nameOf(firstPlayer, me)}</span>
                <TeamPill room={room} player={firstPlayer} />
                <span className="ml-auto font-gmono text-basil-700">{signed(FIRST_POINTS)}</span>
              </p>
            ) : (
              <p className="text-center text-[14.5px] font-bold text-ink-900">Nobody guessed it this time!</p>
            )}
            {alsoRight.length > 0 && (
              <p className="mt-2 flex items-start gap-2 text-[13.5px] leading-snug text-ink-700">
                <Check className="mt-0.5 size-4 shrink-0 text-basil-600" aria-hidden="true" />
                <span className="flex-1">
                  <span className="font-bold text-ink-900">Also right: </span>
                  {listNames(alsoRight.map((p) => nameOf(p, me)))}
                </span>
                <span className="font-gmono font-bold text-basil-700">{signed(RIGHT_POINTS)}</span>
              </p>
            )}
          </div>
          {inGame && (
            <p className={cx('rounded-2xl px-3.5 py-2.5 text-center text-[14px] font-bold ring-1', mine?.correct ? 'bg-basil-50 text-basil-700 ring-basil-200' : 'bg-canvas-2 text-ink-700 ring-line')}>
              {mine?.correct ? (mine.first ? `Fastest fork in town! ${signed(mine.points)} for you` : `Nice! ${signed(mine.points)} for you`) : mine ? `So close — it was ${dish}.` : 'Time ran out — no guess this round.'}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
