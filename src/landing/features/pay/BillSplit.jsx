import { Percent, Split, Wallet } from 'lucide-react'
import { FeatureBlock } from '../../ui/primitives.jsx'
import PayDemo from './PayDemo.jsx'

// D9 — bill splitting, tipping and paying at the table, all on the guest's phone.
const POINTS = [
  {
    icon: Split,
    title: 'Split it your way',
    text: 'Pay the whole bill, split it equally, or pay for what you ordered. Shared plates are divided evenly.',
  },
  {
    icon: Percent,
    title: 'Tip in one tap',
    text: 'Pick 0 to 20%. The total and every share update as you tap.',
  },
  {
    icon: Wallet,
    title: 'Five ways to pay',
    text: 'Cash, Bank Transfer, Card, Apple Pay or Google Pay. No waiting for the bill folder or the card machine.',
  },
]

export default function BillSplit() {
  return (
    <FeatureBlock
      featureId="pay"
      layout="split"
      reverse
      title={
        <>
          Split it, tip it, <em className="accent text-ocean-700">pay at the table.</em>
        </>
      }
      lead="Nobody waits for the bill folder. Each guest pays their share from their own phone, and the table settles itself."
      points={POINTS}
      stageInner="px-3 py-10 sm:px-8 sm:py-12"
    >
      <PayDemo />
    </FeatureBlock>
  )
}
