// Chili Tap board — rules in ./logic.js, contract in ../README.md.
// Phases: ready (3-2-1) → wait (green chili, hidden cue) → go (red chili: TAP!) → reveal (reaction times, ranks) … → done.
// The cue time is in the state but is never shown: the chili only turns red once the clock passes it.
import { useEffect, useRef, useState } from 'react'
import { Ban, Check, Zap } from 'lucide-react'
import { Avatar } from '../../ui/kit.jsx'
import { haptic } from '../../ui/hooks.js'
import { cx } from '../../ui/tints.js'
import { ROUNDS } from './logic.js'
import { Announce, Finished, GetReady, NextIn, PlayerStatus, RoundPips, TeamPill } from '../quiz/parts.jsx'
import { nameOf, ordinal, playerTint, signed } from '../quiz/people.js'

/** true once the wall clock reaches `at` — flips the chili without waiting for the next `now` tick. */
function useReached(at) {
  const [hit, setHit] = useState(null)
  useEffect(() => {
    if (at == null) return undefined
    const t = setTimeout(() => setHit(at), Math.max(0, at - Date.now()))
    return () => clearTimeout(t)
  }, [at])
  return at != null && hit === at
}

const CIRCLE = {
  wait: 'cursor-pointer bg-linear-to-b from-white to-canvas-2 text-ink-900 shadow-[inset_0_2px_0_#fff,0_0_0_1px_var(--color-line-strong),0_10px_0_var(--color-line-strong),0_30px_40px_-20px_rgb(29_25_21/0.35)] active:translate-y-1.5 active:shadow-[inset_0_2px_0_#fff,0_0_0_1px_var(--color-line-strong),0_4px_0_var(--color-line-strong),0_20px_30px_-20px_rgb(29_25_21/0.35)]',
  go: 'cursor-pointer bg-linear-to-b from-tomato-500 to-tomato-700 text-white shadow-[inset_0_2px_0_rgb(255_255_255/0.35),0_10px_0_var(--color-tomato-800),0_30px_44px_-14px_rgb(211_64_26/0.65)] active:translate-y-1.5 active:shadow-[inset_0_2px_0_rgb(255_255_255/0.35),0_4px_0_var(--color-tomato-800),0_20px_30px_-14px_rgb(211_64_26/0.65)]',
  tapped: 'translate-y-1.5 bg-linear-to-b from-basil-500 to-basil-700 text-white shadow-[inset_0_2px_0_rgb(255_255_255/0.3),0_4px_0_#134a2a,0_20px_30px_-16px_rgb(35_130_74/0.6)]',
  false: 'translate-y-1.5 bg-linear-to-b from-canvas-2 to-canvas-3 text-ink-700 shadow-[inset_0_3px_8px_rgb(29_25_21/0.14),0_0_0_1px_var(--color-line-strong),0_4px_0_var(--color-line-strong)]',
  over: 'bg-white text-ink-900 shadow-clay ring-1 ring-line',
  watch: 'bg-white text-ink-500 shadow-clay ring-1 ring-line',
}

/** One row per player for the round results: fastest first, then false starts, then no tap. */
function roundRows(room, taps) {
  return room.players
    .map((p) => ({ player: p, tap: taps[p.id] ?? null }))
    .sort((a, b) => {
      const k = (x) => (!x.tap ? 2 : x.tap.falseStart ? 1 : 0)
      return k(a) - k(b) || (a.tap?.rank ?? 0) - (b.tap?.rank ?? 0)
    })
}

export default function Board({ room, state, me, move, now }) {
  const cueHit = useReached(state?.phase === 'wait' ? state.cueAt : null)
  const tappedRound = useRef(null)
  if (!state) return null
  if (state.phase === 'ready') {
    return <GetReady endsAt={state.phaseEndsAt} now={now} emoji="🌶️" title="Chili Tap" tint="saffron" tips={['Wait for the green chili to turn red', 'Then tap it as fast as you can', 'Tap too early and you lose 3 points']} />
  }
  if (state.phase === 'done') return <Finished title="That’s all five rounds!" />

  const round = state.round
  const taps = state.taps[round] ?? {}
  const mine = me ? taps[me.id] : null
  const live = state.phase === 'wait' || state.phase === 'go'
  const go = live && (state.phase === 'go' || now >= state.cueAt || cueHit)
  const inGame = !!me && Object.hasOwn(state.scores, me.id)
  const view = !inGame ? (live ? 'watch' : 'over') : !live ? 'over' : mine ? (mine.falseStart ? 'false' : 'tapped') : go ? 'go' : 'wait'
  const key = `${room.id}:${round}`

  function tap() {
    if (!inGame || !live || mine || tappedRound.current === key) return
    tappedRound.current = key
    haptic(go ? 25 : 120)
    if (!move({ type: 'tap' })) tappedRound.current = null // not accepted (e.g. the round just closed)
  }

  const results = Array.from({ length: ROUNDS }, (_, i) => {
    if (i > round || (i === round && live)) return null
    const t = me && state.taps[i]?.[me.id]
    return t ? (t.falseStart ? 'wrong' : 'right') : 'missed'
  })

  const rows = roundRows(room, taps)
  const fastest = rows.find((r) => r.tap && !r.tap.falseStart)

  const label = {
    wait: 'Wait for the chili to turn red, then tap',
    go: 'Tap now!',
    tapped: `Tapped in ${mine?.ms} milliseconds`,
    false: 'False start. You are out this round.',
    over: 'Round over',
    watch: 'You are watching this match',
  }[view]

  let said = view === 'go' ? 'Tap now!' : view === 'wait' ? `Round ${round + 1}. Wait for it…` : view === 'tapped' ? `${mine.ms} milliseconds, ${ordinal(mine.rank)} so far.` : view === 'false' ? 'False start! Minus 3 points.' : ''
  if (state.phase === 'reveal') said = fastest ? `Round ${round + 1}: ${nameOf(fastest.player, me)} ${me && fastest.player.id === me.id ? 'were' : 'was'} fastest at ${fastest.tap.ms} milliseconds.` : `Round ${round + 1}: nobody tapped in time.`

  return (
    <div className="flex flex-col gap-4">
      <Announce assertive>{said}</Announce>

      <div className="flex items-center justify-between gap-3">
        <RoundPips label={`Round ${round + 1} of ${ROUNDS}`} current={round} results={results} />
        {state.phase === 'reveal' ? (
          <NextIn endsAt={state.phaseEndsAt} now={now} last={round + 1 >= ROUNDS} />
        ) : (
          <span className={cx('inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-[12.5px] font-bold ring-1', go ? 'bg-tomato-50 text-tomato-700 ring-tomato-200' : 'bg-white text-ink-700 ring-line shadow-clay')}>
            <span className={cx('size-2 rounded-full', go ? 'bg-tomato-500' : 'bg-basil-500')} aria-hidden="true" />
            {go ? 'Chili is red!' : 'Chili is green'}
          </span>
        )}
      </div>

      {/* The tap target */}
      <div className="flex justify-center pt-1 pb-2">
        <div className="relative">
          {view === 'go' && <span className="pointer-events-none absolute inset-0 animate-ping rounded-full bg-tomato-400/40" aria-hidden="true" />}
          <button
            type="button"
            aria-label={label}
            aria-disabled={view !== 'wait' && view !== 'go'}
            onPointerDown={(e) => {
              if (e.pointerType === 'mouse' && e.button !== 0) return
              tap()
            }}
            onClick={(e) => {
              if (e.detail === 0) tap() // keyboard (Enter / Space); pointers already fired on press
            }}
            onContextMenu={(e) => e.preventDefault()}
            className={cx('relative grid size-60 touch-manipulation place-items-center rounded-full transition-[transform,box-shadow,background-color] duration-100 select-none', CIRCLE[view])}
          >
            <span className="flex flex-col items-center px-6 text-center" aria-hidden="true">
              {view === 'wait' && (
                <>
                  <span className="text-[76px] leading-none hue-rotate-[100deg] saturate-150 animate-float">🌶️</span>
                  <span className="mt-2 text-[21px] font-extrabold tracking-[-0.02em]">Wait for it…</span>
                  <span className="mt-0.5 text-[13px] font-semibold text-ink-500">Tap when it turns red</span>
                </>
              )}
              {view === 'go' && (
                <>
                  <span className="text-[84px] leading-none animate-wiggle">🌶️</span>
                  <span className="mt-1 text-[44px] leading-none font-extrabold tracking-[-0.04em]">TAP!</span>
                </>
              )}
              {view === 'tapped' && (
                <>
                  <Check className="size-10" strokeWidth={3} />
                  <span className="mt-1 font-gmono text-[40px] leading-none font-extrabold tabular-nums">{mine.ms}</span>
                  <span className="text-[13px] font-bold tracking-[0.08em] uppercase opacity-90">milliseconds</span>
                  <span className="mt-2 rounded-full bg-white/20 px-3 py-1 text-[13px] font-extrabold">
                    {ordinal(mine.rank)} so far · {signed(mine.points)}
                  </span>
                </>
              )}
              {view === 'false' && (
                <>
                  <Ban className="size-12 text-tomato-700" strokeWidth={2.4} />
                  <span className="mt-2 text-[24px] font-extrabold tracking-[-0.02em] text-ink-900">Too soon!</span>
                  <span className="mt-0.5 text-[13.5px] font-bold text-tomato-700">False start · {signed(mine.points)}</span>
                </>
              )}
              {view === 'over' && <RoundSummary tap={mine} inGame={inGame} />}
              {view === 'watch' && (
                <>
                  <span className={cx('text-[64px] leading-none', !go && 'hue-rotate-[100deg] saturate-150')}>🌶️</span>
                  <span className="mt-2 text-[15px] font-bold">Watching</span>
                </>
              )}
            </span>
          </button>
        </div>
      </div>

      <p className="-mt-1 text-center text-[13.5px] leading-snug font-semibold text-ink-700">
        {view === 'wait' && 'Don’t tap yet — an early tap costs 3 points.'}
        {view === 'go' && 'Go go go!'}
        {view === 'tapped' && 'Nice! Waiting for the others…'}
        {view === 'false' && 'You’re out this round. Get ready for the next one.'}
        {view === 'over' && (fastest ? `Fastest: ${nameOf(fastest.player, me)} in ${fastest.tap.ms} ms` : 'Nobody tapped in time!')}
        {view === 'watch' && 'You’re not playing this match.'}
      </p>

      {live ? (
        <div className="rounded-3xl bg-white p-3.5 shadow-clay ring-1 ring-line/70">
          <p className="mb-3 text-center text-[13px] font-bold text-ink-700">
            {Object.keys(taps).length} of {room.players.length} tapped
          </p>
          <PlayerStatus
            room={room}
            me={me}
            label="Who has tapped"
            items={room.players.map((p) => ({ player: p, status: !taps[p.id] ? 'waiting' : taps[p.id].falseStart ? 'out' : 'done' }))}
          />
        </div>
      ) : (
        <ol key={`r${round}`} className="overflow-hidden rounded-3xl bg-white shadow-clay ring-1 ring-line/70 animate-pop-in" aria-label={`Round ${round + 1} results`}>
          {rows.map(({ player, tap: t }) => {
            const isMe = me && player.id === me.id
            const pts = t ? t.points : 0
            return (
              <li key={player.id} className={cx('flex items-center gap-2.5 border-b border-line/70 px-3.5 py-2.5 last:border-b-0', isMe && 'bg-saffron-50')}>
                <span className={cx('grid h-7 w-10 shrink-0 place-items-center rounded-full font-gmono text-[12.5px] font-extrabold', t && !t.falseStart && t.rank === 1 ? 'bg-saffron-300 text-ink-900' : 'bg-canvas-2 text-ink-700')}>
                  {t && !t.falseStart ? ordinal(t.rank) : '—'}
                </span>
                <Avatar name={player.name} tint={playerTint(room, player)} size="sm" bot={player.bot} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={cx('truncate text-[14.5px]', isMe ? 'font-extrabold text-ink-900' : 'font-semibold text-ink-900')}>{nameOf(player, me)}</span>
                  <TeamPillRow room={room} player={player} />
                </span>
                <span className={cx('shrink-0 font-gmono text-[12.5px] font-semibold tabular-nums', t?.falseStart ? 'text-tomato-700' : 'text-ink-500')}>
                  {!t ? 'No tap' : t.falseStart ? 'Too soon' : `${t.ms} ms`}
                </span>
                <span className={cx('w-9 shrink-0 text-right font-gmono text-[14px] font-extrabold tabular-nums', pts > 0 ? 'text-basil-700' : pts < 0 ? 'text-tomato-700' : 'text-ink-500')}>{signed(pts)}</span>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}

function TeamPillRow({ room, player }) {
  if (room?.mode !== 'versus') return null
  return (
    <span className="mt-0.5">
      <TeamPill room={room} player={player} />
    </span>
  )
}

/** Inside the circle during the reveal: how this round went for you. */
function RoundSummary({ tap, inGame }) {
  if (!inGame) return <span className="text-[16px] font-bold">Round over</span>
  if (!tap) {
    return (
      <>
        <span className="text-[54px] leading-none">😴</span>
        <span className="mt-2 text-[20px] font-extrabold tracking-[-0.02em]">No tap</span>
        <span className="text-[13px] font-semibold text-ink-500">0 points this round</span>
      </>
    )
  }
  if (tap.falseStart) {
    return (
      <>
        <Ban className="size-11 text-tomato-700" strokeWidth={2.4} />
        <span className="mt-2 text-[20px] font-extrabold tracking-[-0.02em]">False start</span>
        <span className="text-[13px] font-bold text-tomato-700">{signed(tap.points)} this round</span>
      </>
    )
  }
  return (
    <>
      <span className="inline-flex items-center gap-1 rounded-full bg-saffron-100 px-3 py-1 text-[13px] font-extrabold text-saffron-700 ring-1 ring-saffron-200">
        <Zap className="size-3.5" />
        {ordinal(tap.rank)}
      </span>
      <span className="mt-2 font-gmono text-[38px] leading-none font-extrabold tabular-nums">{tap.ms}</span>
      <span className="text-[12px] font-bold tracking-[0.08em] text-ink-500 uppercase">milliseconds</span>
      <span className="mt-1.5 font-gmono text-[17px] font-extrabold text-basil-700">{signed(tap.points)}</span>
    </>
  )
}
