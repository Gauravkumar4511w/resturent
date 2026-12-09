import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { ChefHat, FastForward, RotateCcw, Star, Swords, Trophy, Users } from 'lucide-react'
import { GUESTS, TABLE } from '../../../data/table.js'
import { prefersReducedMotion, useCountUp, usePop } from '../../../lib/motion.js'
import { Depth, FloatCard, GuestAppBar, Phone3D, Tilt } from '../../ui/primitives.jsx'
import { useInView } from './hooks.js'
import {
  CHALLENGE,
  GAMES,
  GAME_BY_ID,
  GUEST_TICK_MS,
  SIM_EVENTS,
  SIM_GUESTS,
  SKIP_S,
  START_ACTIVITY,
  START_SCORES,
  START_TABLES,
  TABLE_TICK_MS,
  TABLE_WEIGHTS,
  WAIT_START_S,
  YOU_TEXT,
  ALL_TABLES,
  ordinal,
  pick,
  pickWeighted,
  rankOf,
  rankTables,
  spokenLeft,
  tableLabel,
} from './gameData.js'
import WaitBar from './WaitBar.jsx'
import GameTabs from './GameTabs.jsx'
import SpiceTrivia from './SpiceTrivia.jsx'
import MemoryMatch from './MemoryMatch.jsx'
import RotiFlip from './RotiFlip.jsx'
import ModeSwitch from './ModeSwitch.jsx'
import TableTop from './TableTop.jsx'
import TablesBoard from './TablesBoard.jsx'
import Challenge from './Challenge.jsx'

const MODES = [
  { id: 'table', label: 'With my table', short: 'My table', icon: Users },
  { id: 'tables', label: 'Table vs table', short: 'vs tables', icon: Swords },
]
const GUEST_BY_ID = Object.fromEntries(GUESTS.map((g) => [g.id, g]))

/**
 * The while-you-wait game room. Left: the guest web app on a 3D phone, with the
 * countdown to the food on top and three games below. Right: a 3D panel that
 * shows either your table (four guests around a 3D table) or the room
 * (table-vs-table podium, with Table 7's challenge floating at depth).
 * Your game score feeds both.
 *
 * Other players and tables are simulated: on a timer while the room is on
 * screen, or (with reduced motion) only when you score.
 */
export default function GameRoom() {
  const rootRef = useRef(null)
  const inView = useInView(rootRef)
  const uid = useId()
  const modeLabelId = `${uid}-mode`
  const reduce = prefersReducedMotion()

  const [mode, setMode] = useState('table')
  const [game, setGame] = useState('trivia')
  const [scores, setScores] = useState(START_SCORES)
  const [tables, setTables] = useState(START_TABLES)
  const [activity, setActivity] = useState(START_ACTIVITY) // last thing each player/table did
  const [recent, setRecent] = useState({ guest: 'priya', table: 'T7' }) // who moved last (floating cards)
  const [announce, setAnnounce] = useState('')
  const [challenge, setChallenge] = useState({ status: 'open', points: 0 })
  const [triviaRound, setTriviaRound] = useState(0) // remounts Spice Trivia for a challenge round
  const [left, setLeft] = useState(WAIT_START_S) // seconds until the food is ready
  const guestGame = useRef({ priya: 'memory', arjun: 'trivia', sam: 'roti' })
  const modeRef = useRef(null)
  const focusModeAfter = useRef(false)

  const ready = left <= 0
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
    if (SIM_GUESTS.includes(key)) setRecent((r) => ({ ...r, guest: key }))
    else if (key !== 'you') setRecent((r) => ({ ...r, table: key }))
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

  // The countdown to the food: ticks while the room is on screen (once a minute with reduced motion).
  useEffect(() => {
    if (!inView || ready) return
    const step = prefersReducedMotion() ? 60 : 1
    const t = setInterval(() => setLeft((s) => Math.max(0, s - step)), step * 1000)
    return () => clearInterval(t)
  }, [inView, ready])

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

  /** Table round in Spice Trivia: the others at the table who got the question right. */
  function awardTable(ids, pts) {
    setScores((s) => {
      const next = { ...s }
      ids.forEach((id) => {
        next[id] += pts
      })
      return next
    })
    ids.forEach((id) => bump(id, pts, 'trivia', 'answered right'))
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

  function skipAhead() {
    const next = Math.max(0, left - SKIP_S)
    setLeft(next)
    if (next > 0) setAnnounce(`Skipped ahead. Food ready in ${spokenLeft(next)}.`)
  }

  function restartWait() {
    setLeft(WAIT_START_S)
    setAnnounce(`Back to the start of the wait: food ready in ${spokenLeft(WAIT_START_S)}.`)
  }

  // Floating notifications around the phone (decorative; the panels hold the same news).
  const g = GUEST_BY_ID[recent.guest]
  const gAct = activity[recent.guest]
  const guestFloat = {
    icon: Users,
    tint: g.tint,
    title: gAct.pts ? `${g.name} +${gAct.pts}` : g.name,
    sub: `${gAct.text} · ${GAME_BY_ID[gAct.game].label}`,
  }
  const tAct = activity[recent.table]
  const roomFloat = ready
    ? { icon: ChefHat, tint: 'basil', title: 'Your food is ready', sub: `On its way to ${TABLE.label}` }
    : challenge.status === 'open'
      ? { icon: Swords, tint: 'plum', title: `${tableLabel(CHALLENGE.from)} challenged you`, sub: `to ${GAME_BY_ID[CHALLENGE.game].label}` }
      : {
          icon: Trophy,
          tint: 'ocean',
          title: tAct.n ? `${tableLabel(recent.table)} +${tAct.pts}` : `${TABLE.label} is ${ordinal(t5Rank)}`,
          sub: tAct.n ? `in ${GAME_BY_ID[tAct.game].label}` : `of ${ALL_TABLES.length} tables tonight`,
        }

  return (
    <div ref={rootRef} className="relative mx-auto max-w-6xl">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        {/* ---- the game console: guest web app on a 3D phone */}
        <div className="min-w-0">
          <Tilt restX={4} restY={-12} max={6} className="relative mx-auto w-full max-w-[330px] xl:mr-6 xl:ml-auto">
            <Phone3D tilt={false} className="transform-3d" path="/play" label="Game room on your phone" screenClassName="h-[700px]">
              <div className="flex h-full flex-col">
                <GuestAppBar
                  title="Game room"
                  subtitle={`${TABLE.label} · ${GUESTS.length} players`}
                  right={<MyPoints pts={scores.you} n={activity.you.n} />}
                />
                <WaitBar left={left} reduce={reduce} />
                <GameTabs value={game} onChange={setGame} idBase={uid} />
                <div className="scroll-thin min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 pt-3 pb-5">
                  {GAMES.map((gm) => (
                    <div
                      key={gm.id}
                      role="tabpanel"
                      id={`${uid}-panel-${gm.id}`}
                      aria-labelledby={`${uid}-tab-${gm.id}`}
                      hidden={game !== gm.id}
                    >
                      {gm.id === 'trivia' && (
                        <SpiceTrivia
                          key={triviaRound}
                          onScore={award}
                          onTableScore={awardTable}
                          onFinish={finishTrivia}
                          challenge={challenge}
                          seed={triviaRound}
                          focusOnMount={triviaRound > 0}
                        />
                      )}
                      {gm.id === 'memory' && <MemoryMatch onScore={award} />}
                      {gm.id === 'roti' && <RotiFlip onScore={award} active={game === 'roti' && inView} />}
                    </div>
                  ))}
                </div>
              </div>
            </Phone3D>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden transform-3d xl:block">
              <FloatCard {...guestFloat} z={70} className="absolute top-[96px] -left-[150px] w-[168px]" />
              <FloatCard {...roomFloat} z={45} delay="-2.6s" className="absolute top-[420px] -left-[150px] w-[168px]" />
            </div>
          </Tilt>

          {/* Demo control: the real wait is minutes long, so let visitors jump ahead. */}
          <div className="mx-auto mt-10 flex max-w-[330px] flex-col items-center gap-2 text-center xl:mr-6 xl:ml-auto">
            <button type="button" onClick={ready ? restartWait : skipAhead} className="btn-clay-light btn-sm">
              {ready ? <RotateCcw className="size-4" aria-hidden="true" /> : <FastForward className="size-4" aria-hidden="true" />}
              {ready ? 'Start the wait again' : `Skip ahead ${SKIP_S / 60} min`}
            </button>
            <p className="max-w-xs text-xs leading-snug font-semibold text-ink-700">
              Demo control: see what the game room does when the food is ready.
            </p>
          </div>
        </div>

        {/* ---- play mode: your table, or the whole room */}
        <Tilt restX={3} restY={8} max={4} className="min-w-0 lg:mt-4">
          <div className="clay relative p-4 transform-3d sm:p-6 lg:p-7">
            <p id={modeLabelId} className="gmono text-[11px] font-bold tracking-widest text-ink-700 uppercase">
              Play mode
            </p>
            <ModeSwitch ref={modeRef} value={mode} onChange={setMode} options={modes} labelledBy={modeLabelId} className="mt-3" />
            <div className="mt-6 transform-3d">
              {mode === 'table' ? (
                <TableTop scores={scores} activity={activity} game={game} t5={t5} t5Rank={t5Rank} onSeeRoom={seeRoom} />
              ) : (
                <>
                  <Depth z={44} className="lg:-mr-8">
                    <Challenge
                      challenge={challenge}
                      onAccept={acceptChallenge}
                      onDismiss={() => setChallenge({ status: 'dismissed', points: 0 })}
                      onRestore={() => setChallenge({ status: 'open', points: 0 })}
                    />
                  </Depth>
                  <div className="mt-7">
                    <TablesBoard board={board} activity={activity} t5Bumps={t5Bumps} />
                  </div>
                </>
              )}
            </div>
          </div>
        </Tilt>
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
        className="gmono inline-flex items-center gap-1 rounded-full bg-tomato-50 px-2.5 py-0.5 text-[11px] font-bold text-tomato-700 ring-1 ring-tomato-100"
      >
        <Star className="size-3 fill-current" aria-hidden="true" />
        {shown}
        <span className="sr-only"> game points</span>
      </span>
    </span>
  )
}
