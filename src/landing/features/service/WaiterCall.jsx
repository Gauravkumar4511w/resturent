import { BellRing, CheckCheck, GlassWater } from 'lucide-react'
import { FeatureBlock } from '../../ui/primitives.jsx'
import WaiterDemo from './WaiterDemo.jsx'

// D8 — one-tap waiter call & quick requests. Guest phone + staff tablet share one queue;
// each request flies across to the tablet, lands on T5 and comes back as "On the way".
const POINTS = [
  {
    icon: BellRing,
    title: 'Call a waiter in one tap',
    text: 'One big button on the table screen. No hand in the air, no trying to catch anyone’s eye.',
  },
  {
    icon: GlassWater,
    title: 'Water, napkins, the bill',
    text: 'Quick requests tell staff what to bring before they walk over. Extra cutlery too.',
  },
  {
    icon: CheckCheck,
    title: 'See that it landed',
    text: 'Sent, seen, on the way. Each step shows on your phone with the time, the moment staff acknowledge it.',
  },
]

export default function WaiterCall() {
  return (
    <FeatureBlock
      featureId="service"
      layout="stacked"
      title={
        <>
          Need something? <em className="accent text-basil-700">One tap, and Ravi knows.</em>
        </>
      }
      lead="No waving across the room. Call the waiter, or ask for water, napkins or the bill, from the menu you already have open. The request lands on the staff tablet straight away."
      points={POINTS}
      hint="Tap a request, then watch it land on the staff tablet"
    >
      <WaiterDemo />
    </FeatureBlock>
  )
}
