// Games hub — rendered by the customer app for #/c/play and every route under it.
//   /c/play               Play while you wait: food countdown, invites, game picker, leaderboards
//   /c/play/room/:id      one game room (lobby → playing → finished)
// Renders its own AppBar + Screen. Pieces live in ./hub/.
import { HelpCircle } from 'lucide-react'
import { useCustomerSession } from '../customer/session.js'
import { AppBar, Button, EmptyState, IconButton, Screen } from '../ui/kit.jsx'
import { navigate, useRoute } from '../ui/nav.js'
import PlayHome from './hub/PlayHome.jsx'
import RoomScreen from './hub/RoomScreen.jsx'

export default function PlayHub() {
  const c = useCustomerSession()
  const { parts } = useRoute()
  // parts: ['c', 'play', 'room', 'R3']
  const roomId = parts[2] === 'room' ? parts[3] : null

  if (!c.session) {
    return (
      <>
        <AppBar large title="Play while you" accent="wait" actions={<IconButton icon={HelpCircle} label="Help" onClick={() => navigate('/help/customer')} />} />
        <Screen>
          <EmptyState
            emoji="🎲"
            title={c.closed ? 'Your table was closed' : 'Join a table to play'}
            body="Scan the QR code on your table (or type its number) to play games with your table and challenge other tables."
            action={<Button onClick={() => navigate('/c/join')}>Find my table</Button>}
          />
        </Screen>
      </>
    )
  }

  if (roomId) return <RoomScreen key={roomId} id={roomId} c={c} />
  return <PlayHome c={c} />
}
