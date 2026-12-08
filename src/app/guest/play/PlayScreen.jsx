import { useEffect, useId, useRef, useState } from 'react'
import { Swords, Users } from 'lucide-react'
import { getState, useStore } from '../../store/store.js'
import { addGameScore, setChallenge } from '../../store/actions.js'
import { useNow, useSessionState } from '../../ui/hooks.js'
import { toast } from '../../ui/toast.js'
import GuestHeader from '../GuestHeader.jsx'
import { useGuest } from '../guestContext.js'
import { CHALLENGE_BONUS, CHALLENGE_TARGET, GAMES, GAME_BY_ID, newTriviaRound, ordinal, rankTables, tableLabel } from './playData.js'
import { markPlayedHere, useChallengeAlerts } from './playHooks.js'
import WaitStrip from './WaitStrip.jsx'
import GamePicker from './GamePicker.jsx'
import ModeToggle from './ModeToggle.jsx'
import ChallengeBanner from './ChallengeBanner.jsx'
import SpiceTrivia from './SpiceTrivia.jsx'
import MemoryMatch from './MemoryMatch.jsx'
import RotiFlip from './RotiFlip.jsx'
import TableScoreboard from './TableScoreboard.jsx'
import TablesLeaderboard from './TablesLeaderboard.jsx'
import { LiveDot, MyScore } from './bits.jsx'

/**
 * Guest "Play" tab (G7): the food countdown on top, three games that score
 * live into the shared store, the table's own scoreboard, the room's
 * table-vs-table leaderboard and challenges from other tables.
 */
export default function PlayScreen() {
  const { table, sessionId, me } = useGuest()
  const uid = useId()
  const now = useNow()
  const key = (k) => `et-play-${table}-${k}`

  const [savedGame, setGame] = useSessionState(key('game'), 'trivia')
  const [mode, setMode] = useSessionState(key('mode'), 'table')
  const game = GAME_BY_ID[savedGame] ? savedGame : 'trivia'
  const [trivia, setTrivia] = useSessionState(key('trivia'), () => newTriviaRound())
  const [focusSignal, setFocusSignal] = useState(0)
  const [announce, setAnnounce] = useState('')

  const tabRefs = useRef({})
  const modeRef = useRef(null)
  const focusModeAfter = useRef(false)
  const bannerFocus = useRef(null) // the element inside the banner that last had focus

  const myPoints = useStore((s) => s.games.players[me.guestId]?.points ?? 0)
  const challenges = useStore((s) => s.games.challenges)
  const rank = useStore((s) => rankTables(s, table).findIndex((r) => r.mine) + 1)
  useChallengeAlerts(table)

  const open = challenges.filter((c) => c.to === table && c.status === 'open').sort((a, b) => b.at - a.at)
  const active =
    trivia.challenge && !trivia.done ? challenges.find((c) => c.id === trivia.challenge.id && c.status === 'accepted') : null
  const banner = active ? { kind: 'active', challenge: active } : open[0] ? { kind: 'open', challenge: open[0] } : null
  const bannerKey = banner ? `${banner.kind}:${banner.challenge.id}` : ''

  // Announce when the table climbs the room leaderboard (not on every score).
  const lastRank = useRef(rank)
  useEffect(() => {
    if (rank > 0 && rank < lastRank.current) setAnnounce(`${tableLabel(table)} moved up to ${ordinal(rank)} place.`)
    lastRank.current = rank
  }, [rank, table])

  // The banner can vanish on its own (challenge expired, another phone took it).
  // If it had focus, hand focus to the selected game tab instead of the page.
  useEffect(() => {
    const el = bannerFocus.current
    if (!el || el.isConnected) return
    bannerFocus.current = null
    if (!document.activeElement || document.activeElement === document.body) tabRefs.current[game]?.focus({ preventScroll: true })
  }, [bannerKey, game])

  // "Table vs table" from the scoreboard footer replaces the button that was pressed.
  useEffect(() => {
    if (!focusModeAfter.current) return
    focusModeAfter.current = false
    modeRef.current?.querySelector('[role="radio"][aria-checked="true"]')?.focus()
  }, [mode])

  function award(points, gameId) {
    if (!sessionId || points <= 0) return
    addGameScore({ table, sessionId, guestId: me.guestId, name: me.name || 'Guest', game: gameId, points })
  }

  function accept(c) {
    const live = getState().games.challenges.find((x) => x.id === c.id)
    if (!live || live.status !== 'open') {
      toast('Someone at your table already answered that challenge.')
      return
    }
    if (setChallenge(c.id, 'accepted') === false) return
    markPlayedHere(c.id)
    setTrivia(newTriviaRound({ challenge: { id: c.id, from: c.from }, avoid: trivia.order }))
    setGame('trivia')
  }

  function decline(c) {
    setChallenge(c.id, 'declined')
    toast(`You declined ${tableLabel(c.from)}’s challenge`)
    bannerFocus.current = null
    tabRefs.current[game]?.focus({ preventScroll: true })
  }

  function resume() {
    setGame('trivia')
    setFocusSignal((n) => n + 1)
  }

  /** Called by Spice Trivia when a challenge round ends. Returns 'won' | 'lost' | null. */
  function finishChallenge(ch, right) {
    const won = right >= CHALLENGE_TARGET
    markPlayedHere(ch.id) // this phone shows the result itself; no toast
    if (setChallenge(ch.id, won ? 'won' : 'lost') === false) return null
    setAnnounce(
      won
        ? `You beat ${tableLabel(ch.from)}. ${tableLabel(table)} gets +${CHALLENGE_BONUS} game points.`
        : `${tableLabel(ch.from)} wins the challenge. You needed ${CHALLENGE_TARGET} right.`,
    )
    return won ? 'won' : 'lost'
  }

  function seeTables() {
    focusModeAfter.current = true
    setMode('tables')
  }

  const modes = [
    { id: 'table', label: 'My table', icon: Users },
    { id: 'tables', label: 'Table vs table', icon: Swords, badge: open.length ? { count: open.length, label: `${open.length} open challenge${open.length > 1 ? 's' : ''}` } : null },
  ]

  return (
    <>
      <GuestHeader title="Play while you wait">
        <WaitStrip />
      </GuestHeader>

      <div className="space-y-6 px-4 pt-4">
        {banner && (
          <div
            onFocus={(e) => {
              bannerFocus.current = e.target
            }}
          >
            <ChallengeBanner
              key={bannerKey}
              kind={banner.kind}
              challenge={banner.challenge}
              table={table}
              now={now}
              onTrivia={game === 'trivia'}
              onAccept={accept}
              onDecline={decline}
              onResume={resume}
            />
          </div>
        )}

        <section aria-labelledby={`${uid}-games`}>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id={`${uid}-games`} className="font-display text-lg font-bold tracking-tight text-ink-900">
              Pick a game
            </h2>
            <MyScore points={myPoints} />
          </div>
          <GamePicker value={game} onChange={setGame} idBase={uid} tabRefs={tabRefs} />
          <div className="card mt-3 p-4">
            {GAMES.map((g) => (
              <div key={g.id} role="tabpanel" id={`${uid}-panel-${g.id}`} aria-labelledby={`${uid}-tab-${g.id}`} hidden={game !== g.id}>
                <p className="mb-3 text-xs leading-snug text-ink-500">{GAME_BY_ID[g.id].blurb}</p>
                {g.id === 'trivia' && (
                  <SpiceTrivia
                    round={trivia}
                    setRound={setTrivia}
                    table={table}
                    focusSignal={focusSignal}
                    onScore={(pts) => award(pts, 'trivia')}
                    onFinish={finishChallenge}
                  />
                )}
                {g.id === 'memory' && <MemoryMatch storageKey={key('memory')} onScore={(pts) => award(pts, 'memory')} />}
                {g.id === 'roti' && <RotiFlip storageKey={key('roti')} active={game === 'roti'} onScore={(pts) => award(pts, 'roti')} />}
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby={`${uid}-scores`}>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id={`${uid}-scores`} className="font-display text-lg font-bold tracking-tight text-ink-900">
              Scores
            </h2>
            <LiveDot />
          </div>
          <ModeToggle ref={modeRef} value={mode} onChange={setMode} options={modes} label="Scores to show" />
          <div className="mt-4">{mode === 'tables' ? <TablesLeaderboard /> : <TableScoreboard onSeeTables={seeTables} />}</div>
        </section>
      </div>

      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </>
  )
}
