import { GlassWater, Layers2, ReceiptText } from 'lucide-react'

/** Quick-request chips on the guest phone → HELP_REQUEST { type } on the staff map. */
export const REQUESTS = [
  { type: 'Water', icon: GlassWater },
  { type: 'Napkins', icon: Layers2 },
  { type: 'Bill', icon: ReceiptText },
]

export const REQUEST_TYPES = REQUESTS.map((r) => r.type)
export const REQUEST_ICON = Object.fromEntries(REQUESTS.map((r) => [r.type, r.icon]))
