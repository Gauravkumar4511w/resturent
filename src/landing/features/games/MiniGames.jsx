import { Gamepad2, Timer, Trophy, Users } from 'lucide-react'
import { FeatureBlock } from '../../ui/primitives.jsx'
import GameRoom from './GameRoom.jsx'

const POINTS = [
  {
    icon: Timer,
    title: 'Timed to your food',
    text: 'A live countdown sits above every game, and the room tells you the moment your food is on its way.',
  },
  {
    icon: Gamepad2,
    title: 'Three quick games',
    text: 'Spice Trivia, Memory Match and Roti Flip. A round takes a minute or two.',
  },
  {
    icon: Users,
    title: 'Play with your table',
    text: 'Everyone joins from their own phone with the same table QR. Scores add up for the table.',
  },
  {
    icon: Trophy,
    title: 'Take on other tables',
    text: 'Accept a challenge from the next table and climb the live leaderboard of the room.',
  },
]

/** 07 — While-you-wait mini-games (D7.1–D7.4). */
export default function MiniGames() {
  return (
    <FeatureBlock
      featureId="games"
      layout="stacked"
      title={
        <>
          Play a round <em className="accent">while it cooks.</em>
        </>
      }
      lead="The game room opens from the same table QR. Play with the people at your table, or take on the tables around you, until the food lands."
      points={POINTS}
      hint="Pick a game and play. Your score counts for Table 5."
    >
      <GameRoom />
    </FeatureBlock>
  )
}
