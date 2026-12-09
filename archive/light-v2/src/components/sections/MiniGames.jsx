import { Gamepad2, Timer, Trophy, Users } from 'lucide-react'
import { FeatureSection, TryHint } from '../ui.jsx'
import GameHub from './games/GameHub.jsx'

const POINTS = [
  {
    icon: Timer,
    title: 'Timed to your order',
    text: 'A countdown to your food sits above every game, so you know if there’s time for one more round.',
  },
  {
    icon: Gamepad2,
    title: 'Three quick games',
    text: 'Spice Trivia, Memory Match and Roti Flip. A round takes a minute or two.',
  },
  {
    icon: Users,
    title: 'Play with your table',
    text: 'Everyone joins from their own phone with the same table QR. No app.',
  },
  {
    icon: Trophy,
    title: 'Take on other tables',
    text: 'Your game score counts for your table on a live room leaderboard. Other tables can challenge you.',
  },
]

/** 07 — While-you-wait mini-games (D7.1–D7.4). */
export default function MiniGames() {
  return (
    <FeatureSection
      featureId="games"
      layout="stacked"
      band="white"
      title="Play a round while the kitchen cooks."
      lead="The game room opens from the same table QR. Play with the people at your table, or take on the tables around you, until your food arrives."
      points={POINTS}
      visual={<GameHub />}
    >
      <TryHint className="mt-8 justify-center">Pick a game and play. Your score counts for Table 5.</TryHint>
    </FeatureSection>
  )
}
