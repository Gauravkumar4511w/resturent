// Play home: pick a mode (with my table / table vs table) and a game; how-to sheet; rival picker.
import { useState } from 'react'
import { Info, Play, Swords, Users } from 'lucide-react'
import { rivalTables } from '../../store/games.js'
import { Button, Card, EmptyState, Pill, Segmented, Sheet, Tile } from '../../ui/kit.jsx'
import { GAMES, MODES } from '../registry.js'
import { startGame } from './actions.js'

let rememberedMode = 'table' // survives leaving and coming back to Play

const MODE_ICON = { table: Users, versus: Swords }

function HowToSheet({ game, mode, onClose, onStart }) {
  return (
    <Sheet
      open={!!game}
      onClose={onClose}
      title={game ? `How to play ${game.title}` : ''}
      footer={
        game && (
          <Button block icon={mode === 'versus' ? Swords : Play} onClick={onStart}>
            {mode === 'versus' ? 'Challenge a table' : 'Start a game'}
          </Button>
        )
      }
    >
      {game && (
        <>
          <div className="flex items-center gap-3">
            <Tile emoji={game.emoji} tint={game.tint} size="lg" />
            <p className="text-[14px] leading-snug text-ink-700">{game.tagline}. {game.duration} · {game.minPlayers}–{game.maxPlayers} players.</p>
          </div>
          <ol className="mt-4 flex flex-col gap-2.5">
            {game.howTo.map((step, i) => (
              <li key={i} className="flex gap-3 text-[14.5px] leading-relaxed text-ink-800">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-plum-100 font-gmono text-[12px] font-bold text-plum-700" aria-hidden="true">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </>
      )}
    </Sheet>
  )
}

function RivalSheet({ s, table, game, onClose, player }) {
  const rivals = game ? rivalTables(s, table) : []
  return (
    <Sheet open={!!game} onClose={onClose} title="Pick a table to challenge">
      {game && (
        <>
          <p className="mb-3 text-[14px] leading-relaxed text-ink-700">
            Your table plays as one team at <strong className="text-ink-900">{game.title}</strong>. The winning table gets bonus points.
          </p>
          {rivals.length === 0 ? (
            <EmptyState emoji="🪑" title="No other tables yet" body="Nobody else is seated right now. Play with your table instead." />
          ) : (
            <ul className="flex flex-col gap-2">
              {rivals.map((t) => (
                <li key={t.id}>
                  <Card
                    onClick={() => {
                      onClose()
                      startGame({ gameId: game.id, mode: 'versus', player, opponentTable: t.id })
                    }}
                    className="p-3"
                    aria-label={`Challenge ${t.label}: ${t.guests.length} guests, ${t.points} points${t.hasReal ? ', real players here' : ''}`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-canvas-2 font-gmono text-[15px] font-bold text-ink-800 ring-1 ring-line" aria-hidden="true">
                        {t.id.replace(/^T/, '')}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-bold text-ink-900">{t.label}</span>
                        <span className="block truncate text-[12.5px] text-ink-500">
                          {t.guests.length} {t.guests.length === 1 ? 'guest' : 'guests'} · {t.points} pts tonight
                        </span>
                      </span>
                      {t.hasReal && (
                        <Pill tint="basil" dot>
                          Real players
                        </Pill>
                      )}
                      <Swords className="size-5 shrink-0 text-tomato-700" aria-hidden="true" />
                    </span>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Sheet>
  )
}

function GameCard({ game, mode, onHowTo, onStart }) {
  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <Tile emoji={game.emoji} tint={game.tint} size="lg" />
        <div className="min-w-0 flex-1">
          <h3 className="text-[17px] leading-tight font-extrabold tracking-[-0.02em] text-ink-900">{game.title}</h3>
          <p className="mt-0.5 text-[13.5px] leading-snug text-ink-500">{game.tagline}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Pill>{game.duration}</Pill>
            <Pill>
              {game.minPlayers}–{game.maxPlayers} players
            </Pill>
            <Pill tint={game.kind === 'turns' ? 'plum' : 'saffron'}>{game.kind === 'turns' ? 'Take turns' : 'Real-time'}</Pill>
          </div>
        </div>
      </div>
      <div className="mt-3.5 flex gap-2">
        <Button size="sm" variant="light" icon={Info} onClick={onHowTo} aria-label={`How to play ${game.title}`}>
          How to play
        </Button>
        <Button size="sm" className="flex-1" icon={mode === 'versus' ? Swords : Play} onClick={onStart} aria-label={mode === 'versus' ? `Challenge a table to ${game.title}` : `Start ${game.title}`}>
          {mode === 'versus' ? 'Challenge' : 'Start'}
        </Button>
      </div>
    </Card>
  )
}

export default function GamePicker({ s, table, player }) {
  const [mode, setModeState] = useState(rememberedMode)
  const [howTo, setHowTo] = useState(null)
  const [rivalFor, setRivalFor] = useState(null)
  const setMode = (m) => {
    rememberedMode = m
    setModeState(m)
  }
  const enabled = s.settings.games.enabled ?? {}
  const games = GAMES.filter((g) => !g.stub && enabled[g.id])
  const start = (game) => {
    if (mode === 'versus') setRivalFor(game)
    else startGame({ gameId: game.id, mode: 'table', player })
  }

  return (
    <section aria-label="Pick a game">
      <Segmented label="How to play" value={mode} onChange={setMode} options={Object.values(MODES).map((m) => ({ id: m.id, label: m.label, icon: MODE_ICON[m.id] }))} />
      <p className="mt-2 px-1 text-[13px] text-ink-500" aria-live="polite">
        {MODES[mode].blurb}
      </p>
      {games.length === 0 ? (
        <EmptyState emoji="🎲" title="Games are switched off" body="The restaurant has turned games off for now. Check back soon!" />
      ) : (
        <div className="mt-3 flex flex-col gap-3">
          {games.map((g) => (
            <GameCard key={g.id} game={g} mode={mode} onHowTo={() => setHowTo(g)} onStart={() => start(g)} />
          ))}
        </div>
      )}
      <HowToSheet
        game={howTo}
        mode={mode}
        onClose={() => setHowTo(null)}
        onStart={() => {
          const g = howTo
          setHowTo(null)
          start(g)
        }}
      />
      <RivalSheet s={s} table={table} game={rivalFor} player={player} onClose={() => setRivalFor(null)} />
    </section>
  )
}
