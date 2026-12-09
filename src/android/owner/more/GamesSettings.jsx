// Games settings: switch each table game on/off, set the prize and win bonus, see tonight's
// table leaderboard and recent matches.
import { useState } from 'react'
import { Trophy, Save } from 'lucide-react'
import { Screen, Card, Switch, SectionTitle, TextField, Button, Pill, EmptyState } from '../../ui/kit.jsx'
import { useNow } from '../../ui/hooks.js'
import { toast } from '../../ui/toast.js'
import { TILE, cx } from '../../ui/tints.js'
import { useStore, getState } from '../../store/store.js'
import { setGameSettings } from '../../store/actions.js'
import { tableLeaderboard, ago } from '../../store/selectors.js'
import { GAMES, MODES, gameTitle } from '../../games/registry.js'
import { OwnerBar } from '../ui.jsx'
import { tableLabel } from '../lib/owner.js'
import { matchWinner } from '../lib/analytics.js'

export default function GamesSettings() {
  const s = useStore()
  const now = useNow(15000)
  const g = s.settings.games
  const [prize, setPrize] = useState(() => getState().settings.games.prize ?? '')
  const [bonus, setBonus] = useState(() => String(getState().settings.games.winBonus ?? 25))
  const [error, setError] = useState('')
  const board = tableLeaderboard(s)
  const history = [...s.games.history].sort((a, b) => b.at - a.at).slice(0, 10)
  const enabledCount = GAMES.filter((x) => g.enabled[x.id] !== false).length

  const save = (e) => {
    e.preventDefault()
    const n = Number(bonus)
    if (!Number.isInteger(n) || n < 0 || n > 500) return setError('Use a whole number from 0 to 500.')
    setError('')
    setGameSettings({ prize: prize.trim(), winBonus: n })
    toast('Games settings saved', { tone: 'success' })
  }

  return (
    <>
      <OwnerBar title="Games" accent="settings" back="/o/more" />
      <Screen>
        <p className="px-1 text-[13.5px] leading-relaxed text-ink-500">
          Guests play these at the table — with their own table, or teamed up against another table. {enabledCount} of {GAMES.length} are on.
        </p>

        <SectionTitle>Games</SectionTitle>
        <Card className="overflow-hidden">
          <ul className="divide-y divide-line/70">
            {GAMES.map((game) => (
              <li key={game.id} className="flex items-center gap-3 px-4 py-3">
                <span className={cx('grid size-11 shrink-0 place-items-center rounded-2xl text-2xl', TILE[game.tint] ?? TILE.plum)} aria-hidden="true">
                  {game.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <Switch
                    checked={g.enabled[game.id] !== false}
                    onChange={(v) => {
                      setGameSettings({ enabled: { [game.id]: v } })
                      toast(`${game.title} ${v ? 'is on' : 'is off'} for guests`)
                    }}
                    label={game.title}
                    description={[game.tagline, game.duration].filter(Boolean).join(' · ')}
                  />
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <SectionTitle>Prize & points</SectionTitle>
        <Card className="p-4">
          <form onSubmit={save} className="space-y-4">
            <TextField label="Tonight’s prize" hint="Shown to every table on the leaderboard." value={prize} maxLength={120} onChange={(e) => setPrize(e.target.value)} />
            <TextField label="Win bonus (table points)" hint={error ? undefined : 'Extra points for the winning table in a table-vs-table match.'} error={error} inputMode="numeric" value={bonus} onChange={(e) => setBonus(e.target.value.replace(/[^\d]/g, '').slice(0, 3))} />
            <Button type="submit" icon={Save} block>
              Save
            </Button>
          </form>
        </Card>

        <SectionTitle>Tonight’s table leaderboard</SectionTitle>
        <Card className="overflow-hidden">
          {board.length ? (
            <ol aria-label="Table leaderboard" className="divide-y divide-line/70">
              {board.map((r, i) => (
                <li key={r.table} className="flex items-center gap-3 px-4 py-2.5">
                  <span className={cx('grid size-8 place-items-center rounded-full font-gmono text-[13px] font-bold', i === 0 ? 'bg-saffron-300 text-ink-900' : 'bg-canvas-2 text-ink-700')}>{i === 0 ? <Trophy className="size-4" aria-label="Leader" /> : i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14.5px] font-bold text-ink-900">{tableLabel(r.table)}</span>
                    <span className="block truncate text-[12.5px] text-ink-500">{r.guests.map((x) => x.name).join(', ') || 'No guests'}</span>
                  </span>
                  <span className="font-gmono text-[14px] font-bold text-plum-700">{r.points} pts</span>
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState emoji="🏆" title="No tables playing" body="Open tables appear here as they earn points." className="py-5" />
          )}
        </Card>

        <SectionTitle>Recent matches</SectionTitle>
        <Card className="overflow-hidden">
          {history.length ? (
            <ul aria-label="Recent matches, newest first" className="divide-y divide-line/70">
              {history.map((h) => (
                <li key={h.roomId} className="flex items-center gap-3 px-4 py-2.5">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14.5px] font-bold text-ink-900">{gameTitle(h.gameId)}</span>
                    <span className="block truncate text-[12.5px] text-ink-500">
                      {(h.teams ?? []).map(tableLabel).join(' vs ')} · {ago(h.at, now)}
                    </span>
                  </span>
                  <span className="flex flex-col items-end gap-1">
                    <Pill tint={h.mode === 'versus' ? 'plum' : 'ocean'}>{MODES[h.mode]?.label ?? h.mode}</Pill>
                    <span className="text-[12px] font-semibold text-ink-700">
                      <span aria-hidden="true">🏆 </span>
                      <span className="sr-only">Winner: </span>
                      {matchWinner(h, s)}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-4 text-[14px] text-ink-500">No games finished yet tonight.</p>
          )}
        </Card>
      </Screen>
    </>
  )
}
