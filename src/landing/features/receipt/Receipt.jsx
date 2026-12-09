import { Mail, ReceiptText, Star } from 'lucide-react'
import { FeatureBlock } from '../../ui/primitives.jsx'
import ReceiptDemo from './ReceiptDemo.jsx'

// D10 — itemized receipt by email + one-tap star rating after the meal.
const POINTS = [
  {
    icon: ReceiptText,
    title: 'Itemized, not just a total',
    text: 'Every dish with quantity and price, plus GST, tip, how each guest paid, the table and the order number.',
  },
  {
    icon: Mail,
    title: 'Sent by email',
    text: 'Type an address and it’s there. Easy to find later, handy for expenses.',
  },
  {
    icon: Star,
    title: 'One-tap rating',
    text: 'Tap a star and it’s saved. Add a quick tag if you like, or change your mind.',
  },
]

export default function Receipt() {
  return (
    <FeatureBlock
      featureId="receipt"
      layout="stacked"
      title={
        <>
          Receipt in your inbox, <em className="accent text-plum-700">rating in one tap.</em>
        </>
      }
      lead="Once the table is paid, an itemized receipt goes to any email you give. Then one tap tells the kitchen how the meal was."
      points={POINTS}
      hint="Tap a star, or email yourself the receipt"
    >
      <ReceiptDemo />
    </FeatureBlock>
  )
}
