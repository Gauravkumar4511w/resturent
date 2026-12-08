import { FeatureSection, TryHint } from '../ui.jsx'
import BillPhone from './service/BillPhone.jsx'
import { PAY_COPY } from './service/copy.js'

// D9 — bill splitting, tipping and paying at the table, all inside the guest's phone.
export default function BillSplit() {
  return (
    <FeatureSection
      featureId="pay"
      band="white"
      reverse
      title={PAY_COPY.title}
      lead={PAY_COPY.lead}
      points={PAY_COPY.points}
      visual={<BillPhone />}
    >
      <TryHint className="mt-8">Pick a split and a tip, scroll to choose how to pay, then tap Pay</TryHint>
    </FeatureSection>
  )
}
