import { BadgeCheck, Coins, Gift } from 'lucide-react'
import { FeatureSection, TryHint } from '../ui.jsx'
import RewardsCard from './table/RewardsCard.jsx'
import { EARN_RULE } from './table/loyalty.js'

const POINTS = [
  {
    icon: Coins,
    title: EARN_RULE,
    text: 'Points land the moment the bill is paid at the table. No card to carry, no app to download.',
  },
  {
    icon: Gift,
    title: 'See the next reward coming',
    text: 'A progress bar shows how far you are from a free chai, a free dessert or money off.',
  },
  {
    icon: BadgeCheck,
    title: 'Redeem in one tap',
    text: 'Tap Redeem and the reward goes onto your next order. The points come off your balance.',
  },
]

export default function Loyalty() {
  return (
    <FeatureSection
      featureId="rewards"
      band="paper"
      title="Tonight’s dinner counts toward the next one."
      lead="Every meal you pay for at the table earns points. Watch them add up, and spend them on free food the next time you visit."
      points={POINTS}
      visual={<RewardsCard />}
    >
      <TryHint className="mt-8">Try it: add tonight’s meal, then redeem your chai</TryHint>
    </FeatureSection>
  )
}
