import { FeatureSection } from '../ui.jsx'
import { WAITER_COPY } from './service/copy.js'
import WaiterDemo from './service/WaiterDemo.jsx'

// D8 — one-tap waiter call & quick requests: guest phone + staff tablet, sharing one queue.
export default function WaiterCall() {
  return (
    <FeatureSection
      featureId="service"
      band="paper"
      layout="stacked"
      title={WAITER_COPY.title}
      lead={WAITER_COPY.lead}
      points={WAITER_COPY.points}
      visual={<WaiterDemo />}
    />
  )
}
