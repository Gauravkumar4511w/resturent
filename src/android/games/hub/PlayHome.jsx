// #/c/play — "Play while you wait": food countdown, invites, lobbies, game picker, leaderboards.
import { HelpCircle } from 'lucide-react'
import { tableLabel } from '../../store/selectors.js'
import { AppBar, IconButton, Screen, SectionTitle } from '../../ui/kit.jsx'
import { useNow } from '../../ui/hooks.js'
import { navigate } from '../../ui/nav.js'
import { FoodStrip } from './FoodStrip.jsx'
import GamePicker from './GamePicker.jsx'
import HomeLists from './HomeLists.jsx'
import Leaderboards from './Leaderboards.jsx'

export default function PlayHome({ c }) {
  const { s, table, session, player } = c
  const now = useNow(1000)
  const points = s.games.tables[table] ?? 0
  return (
    <>
      <AppBar
        large
        kicker={`Games · ${tableLabel(table)} · ${points} pts`}
        title="Play while you"
        accent="wait"
        actions={<IconButton icon={HelpCircle} label="Help" onClick={() => navigate('/help/customer')} />}
      />
      <Screen>
        <FoodStrip s={s} session={session} now={now} />
        <HomeLists s={s} table={table} player={player} />
        <SectionTitle>Pick a game</SectionTitle>
        <GamePicker s={s} table={table} player={player} />
        <Leaderboards s={s} table={table} session={session} player={player} />
      </Screen>
    </>
  )
}
