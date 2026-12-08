import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { Star, Swords, Users } from 'lucide-react'
import { GuestAppBar, PhoneFrame } from '../../ui.jsx'
import { GUESTS, TABLE } from '../../../data/table.js'
import { prefersReducedMotion, useCountUp, usePop } from '../../../lib/motion.js'
import { useInView } from './hooks.js'
import {
  CHALLENGE,
  GAMES,
  GUEST_TICK_MS,
  SIM_EVENTS,
  SIM_GUESTS,
  START_ACTIVITY,
  START_SCORES,
  START_TABLES,
  TABLE_TICK_MS,
  TABLE_WEIGHTS,
  YOU_TEXT,
  ordinal,
  pick,
  pickWeighted,
  rankOf,
  rankTables,
  tableLabel,
} from './gameData.js'
import WaitBar from './WaitBar.jsx'
import GamePicker from './GamePicker.jsx'
import SpiceTrivia from './SpiceTrivia.jsx'
import MemoryMatch from './MemoryMatch.jsx'
import RotiFlip from './RotiFlip.jsx'
import ModeToggle from './ModeToggle.jsx'
import TableScoreboard from './TableScoreboard.jsx'
import ChallengeBanner from './ChallengeBanner.jsx'
import TablesLeaderboard from './TablesLeaderboard.jsx'

const MODES = [
  { id: 'table', label: 'With my table', icon: Users },
  { id: 'tables', label: 'Table vs table', icon: Swords },
]

/**
 * The while-you-wait game room: a phone with the countdown to your food and
 * three games, beside a panel that shows either your table's scoreboard or the
 * room's table-vs-table leaderboard. Your game score feeds both.
 *
 * Other players and tables are simulated: on a timer while the hub is on
 * screen, or (with reduced motion) only when you score.
 */
export default function GameHub() {
  const rootRef = useRef(null)
  const inView = useInView(rootRef)
  const uid = useId()
  const modeLabelId = `${uid}-mode`

  const [mode, setMode] = useState('table')
  const [game, setGame] = useState('trivia')
  const [scores, setScores] = useState(START_SCORES)
  const [tables, setTables] = useState(START_TABLES)
  const [activity, setActivity] = useState(START_ACTIVITY) // last thing each player/table did
  const [announce, setAnnounce] = useState('')
  const [challenge, setChallenge] = useState({ status: 'open', points: 0 })
  const [triviaRound, setTriviaRound] = useState(0) // remounts Spice Trivia for a challenge round
  const guestGame = useRef({ priya: 'memory', arjun: 'trivia', sam: 'roti' })
  const modeRef = useRef(null)
  const focusModeAfter = useRef(false)

  const t5 = GUESTS.reduce((s, g) => s + scores[g.id], 0)
  const board = useMemo(() => rankTables(t5, tables), [t5, tables])
  const t5Rank = rankOf(TABLE.id, board)
  const t5Bumps = GUESTS.reduce((s, g) => s + activity[g.id].n, 0)
  // Flag the open challenge on the "Table vs table" switch so it's found from either mode.
  const modes =
    challenge.status === 'open'
      ? MODES.map((m) => (m.id === 'tables' ? { ...m, badge: { count: 1, label: '1 new challenge' } } : m))
      : MODES

  const bump = useCallback((key, pts, gameId, text) => {
    setActivity((a) => ({ ...a, [key]: { n: a[key].n + 1, pts, game: gameId, text } }))
  }, [])

  // Priya, Arjun or Sam does something on their own phone.
  const simulateGuest = useCallback(() => {
    const id = pick(SIM_GUESTS)
    if (Math.random() < 0.2) guestGame.current[id] = pick(GAMES).id
    const gameId = guestGame.current[id]
    const evt = pick(SIM_EVENTS[gameId])
    if (evt.pts) setScores((s) => ({ ...s, [id]: s[id] + evt.pts }))
    bump(id, evt.pts, gameId, evt.text)
  }, [bump])

  // Another table in the room scores.
  const simulateTable = useCallback(() => {
    const id = pickWeighted(TABLE_WEIGHTS)
    const pts = pick([5, 5, 10])
    setTables((t) => ({ ...t, [id]: t[id] + pts }))
    bump(id, pts, pick(GAMES).id, '')
  }, [bump])

  useEffect(() => {
    if (!inView || prefersReducedMotion()) return
    const a = setInterval(simulateGuest, GUEST_TICK_MS)
    const b = setInterval(simulateTable, TABLE_TICK_MS)
    return () => {
      clearInterval(a)
      clearInterval(b)
    }
  }, [inView, simulateGuest, simulateTable])

  // "See the room" unmounts the scoreboard it lives in, so hand focus to the now-checked mode switch.
  useEffect(() => {
    if (!focusModeAfter.current) return
    focusModeAfter.current = false
    modeRef.current?.querySelector('[role="radio"][aria-checked="true"]')?.focus()
  }, [mode])

  function seeRoom() {
    focusModeAfter.current = true
    setMode('tables')
  }

  /** Your game score: to you, to Table 5's total, and to the room board. */
  function award(pts, source = game, text = YOU_TEXT[source]) {
    if (pts <= 0) return
    const nextRank = rankOf(TABLE.id, rankTables(t5 + pts, tables))
    setScores((s) => ({ ...s, you: s.you + pts }))
    bump('you', pts, source, text)
    if (nextRank < t5Rank) setAnnounce(`${TABLE.label} moved up to ${ordinal(nextRank)} place.`)
    // Reduced motion: no background timers, so the others move when you do.
    if (prefersReducedMotion()) {
      simulateGuest()
      simulateTable()
    }
  }

  function acceptChallenge() {
    setChallenge({ status: 'accepted', points: 0 })
    setGame('trivia')
    setTriviaRound((r) => r + 1)
  }

  function finishTrivia(points) {
    if (challenge.status !== 'accepted') return
    const won = points > CHALLENGE.target
    setChallenge({ status: won ? 'won' : 'lost', points })
    if (won) award(CHALLENGE.bonus, 'trivia', `beat ${tableLabel(CHALLENGE.from)}`)
    setAnnounce(
      won
        ? `You beat ${tableLabel(CHALLENGE.from)}, ${points} to ${CHALLENGE.target}. ${TABLE.label} gets +${CHALLENGE.bonus} on the leaderboard.`
        : `${tableLabel(CHALLENGE.from)} holds on, ${CHALLENGE.target} to ${points}.`,
    )
  }

  return (
    <div
      ref={rootRef}
      className="relative mx-auto max-w-6xl sm:rounded-[2.5rem] sm:bg-paper sm:p-8 sm:ring-1 sm:ring-line lg:p-12"
    >
      <div className="dot-grid pointer-events-none absolute inset-0 hidden rounded-[2.5rem] sm:block" aria-hidden="true" />

      <div className="relative grid gap-8 lg:grid-cols-[330px_minmax(0,1fr)] lg:items-center lg:gap-12">
        <PhoneFrame path="/play" label="Game room on your phone" screenClassName="h-[690px]">
          <div className="flex h-full flex-col">
            <GuestAppBar
              title="Game room"
              subtitle={`${TABLE.label} · ${GUESTS.length} players`}
              right={<MyPoints pts={scores.you} n={activity.you.n} />}
            />
            <WaitBar running={inView} />
            <GamePicker value={game} onChange={setGame} idBase={uid} />
            <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-4 pt-3 pb-5">
              {GAMES.map((g) => (
                <div
                  key={g.id}
                  role="tabpanel"
                  id={`${uid}-panel-${g.id}`}
                  aria-labelledby={`${uid}-tab-${g.id}`}
                  hidden={game !== g.id}
                >
                  {g.id === 'trivia' && (
                    <SpiceTrivia
                      key={triviaRound}
                      onScore={award}
                      onFinish={finishTrivia}
                      challenge={challenge}
                      seed={triviaRound}
                      focusOnMount={triviaRound > 0}
                    />
                  )}
                  {g.id === 'memory' && <MemoryMatch onScore={award} />}
                  {g.id === 'roti' && <RotiFlip onScore={award} active={game === 'roti'} />}
                </div>
              ))}
            </div>
          </div>
        </PhoneFrame>

        <div className="card min-w-0 p-4 sm:p-7">
          <p id={modeLabelId} className="mono text-[11px] font-bold tracking-widest text-ink-500 uppercase">
            Play mode
          </p>
          <ModeToggle ref={modeRef} value={mode} onChange={setMode} options={modes} labelledBy={modeLabelId} className="mt-3" />
          <div className="mt-6">
            {mode === 'table' ? (
              <TableScoreboard
                scores={scores}
                activity={activity}
                game={game}
                t5={t5}
                t5Rank={t5Rank}
                onSeeRoom={seeRoom}
              />
            ) : (
              <>
                <ChallengeBanner
                  challenge={challenge}
                  onAccept={acceptChallenge}
                  onDismiss={() => setChallenge({ status: 'dismissed', points: 0 })}
                  onRestore={() => setChallenge({ status: 'open', points: 0 })}
                />
                <TablesLeaderboard board={board} activity={activity} t5Bumps={t5Bumps} />
              </>
            )}
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </div>
  )
}

/** Your running game score in the phone's app bar (not loyalty points). */
function MyPoints({ pts, n }) {
  const ref = usePop(n)
  const shown = useCountUp(pts)
  return (
    <span className="flex shrink-0 flex-col items-end gap-0.5">
      <span className="text-[9px] leading-none font-bold tracking-wider text-ink-500 uppercase">Game score</span>
      <span
        ref={ref}
        className="mono inline-flex items-center gap-1 rounded-full bg-tomato-50 px-2.5 py-0.5 text-[11px] font-bold text-tomato-700 ring-1 ring-tomato-100"
      >
        <Star className="size-3 fill-current" aria-hidden="true" />
        {shown}
      </span>
    </span>
  )
}
