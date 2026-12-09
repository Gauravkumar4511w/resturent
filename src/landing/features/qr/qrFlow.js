// State machine + copy for the table-QR demo (QrOrdering).
//   idle → scanning → found → open (welcome) ⇄ menu
// The QR pattern itself comes from the shared /app module (read-only).

import { MousePointerClick, RotateCcw, ScanLine } from 'lucide-react'
import { menuUrl } from '../../../components/sections/ordering/qr.js'

export { QR_TABLES, SCAN_MS, menuHost, menuPath, menuUrl, qrTableById } from '../../../components/sections/ordering/qr.js'

/** The three steps shown under the demo. */
export const QR_STEPS = ['Point the camera', 'Tap the link', 'The menu opens']

/** Resting angle of the table tent (deg). It turns to 0 to face the camera while scanning. */
export const TENT_REST_DEG = -28

export const isBrowser = (stage) => stage === 'open' || stage === 'menu'

/** Index of the active step (the menu-open step is reported as "complete"). */
export const stepIndex = (stage) => (stage === 'found' ? 1 : 0)

/** Main button below the tent, per stage. */
export function mainAction(stage, table) {
  switch (stage) {
    case 'scanning':
      return { label: 'Scanning…', icon: ScanLine }
    case 'found':
      return { label: 'Open the link', icon: MousePointerClick }
    case 'open':
    case 'menu':
      return { label: 'Scan again', icon: RotateCcw }
    default:
      return { label: `Scan the ${table.label} code`, icon: ScanLine }
  }
}

/** Status line under the demo (announced politely). */
export function statusFor(stage, table) {
  switch (stage) {
    case 'scanning':
      return `Scanning the ${table.label} code…`
    case 'found':
      return `Link found: ${menuUrl(table.id)}. Open it to continue.`
    case 'open':
      return `Opened ${menuUrl(table.id)} in the phone's browser. You're at ${table.label}.`
    case 'menu':
      return `Showing the menu for ${table.label}. Orders from this phone go to ${table.label}.`
    default:
      return `Camera ready. The ${table.label} tent is on the table.`
  }
}
