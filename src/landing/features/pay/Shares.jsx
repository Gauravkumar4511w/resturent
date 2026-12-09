import { formatINR } from '../../../data/menu.js'
import { Avatar } from '../../ui/primitives.jsx'
import { METHOD_LABEL } from './bill.js'

/**
 * Each guest's share: avatar, what it covers, amount, and a status tile that flips over
 * in 3D (like a departures board) from "Unpaid" to "Paid · method" when they pay.
 */
export default function Shares({ shares, paid, label = 'Shares', className = '' }) {
  return (
    <ul aria-label={label} className={`divide-y divide-line ${className}`}>
      {shares.map(({ guest, amount, detail }) => {
        const method = paid[guest.id]
        return (
          <li key={guest.id} className="flex items-center gap-3 py-2">
            <Avatar initials={guest.initials} tint={guest.tint} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] leading-tight font-bold text-ink-900">{guest.name}</p>
              <p className="text-[11px] leading-snug text-ink-500">{detail}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end">
              <p className="gmono text-[13px] font-bold text-ink-900">{formatINR(amount)}</p>
              <StatusFlip method={method} />
            </div>
          </li>
        )
      })}
    </ul>
  )
}

function StatusFlip({ method }) {
  const paid = Boolean(method)
  return (
    <span className="mt-0.5 inline-grid" style={{ perspective: '300px' }}>
      <span className="sr-only">{paid ? `Paid with ${METHOD_LABEL[method]}` : 'Unpaid'}</span>
      <span
        aria-hidden="true"
        className="grid justify-items-end transition-transform duration-700 ease-[cubic-bezier(.3,1.4,.5,1)]"
        style={{ transformStyle: 'preserve-3d', transform: paid ? 'rotateX(180deg)' : 'rotateX(0deg)' }}
      >
        <span className="pill col-start-1 row-start-1 bg-canvas-2 px-2 py-0.5 text-[10px] text-ink-700 ring-1 ring-line backface-hidden">
          Unpaid
        </span>
        <span
          className="pill col-start-1 row-start-1 bg-basil-50 px-2 py-0.5 text-[10px] text-basil-700 ring-1 ring-basil-200 backface-hidden"
          style={{ transform: 'rotateX(180deg)' }}
        >
          {method ? `Paid · ${METHOD_LABEL[method]}` : 'Paid'}
        </span>
      </span>
    </span>
  )
}
