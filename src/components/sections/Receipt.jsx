import { FeatureSection } from '../ui.jsx'
import { RECEIPT_COPY } from './service/copy.js'
import ReceiptDemo from './service/ReceiptDemo.jsx'

// D10 — itemized receipt by email + one-tap star rating after the meal.
export default function Receipt() {
  return (
    <FeatureSection
      featureId="receipt"
      band="paper"
      layout="stacked"
      title={RECEIPT_COPY.title}
      lead={RECEIPT_COPY.lead}
      points={RECEIPT_COPY.points}
      visual={<ReceiptDemo />}
    />
  )
}
