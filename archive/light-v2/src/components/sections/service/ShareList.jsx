import { Avatar } from '../../ui.jsx'
import { formatINR } from '../../../data/menu.js'
import { METHOD_LABEL } from './bill.js'
import { CHIP_PAID, CHIP_UNPAID } from './styles.js'

/** Each guest's share with avatar, amount and paid / unpaid status. */
export default function ShareList({ shares, paid, className = '' }) {
  return (
    <ul className={`divide-y divide-line ${className}`}>
      {shares.map(({ guest, amount, detail }) => {
        const method = paid[guest.id]
        return (
          <li key={guest.id} className="flex items-center gap-3 py-2">
            <Avatar initials={guest.initials} tint={guest.tint} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] leading-tight font-bold text-ink-900">{guest.name}</p>
              <p className="text-[11px] leading-snug text-ink-500">{detail}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="mono text-[13px] font-bold text-ink-900">{formatINR(amount)}</p>
              {method ? (
                <span className={`${CHIP_PAID} mt-0.5`}>Paid · {METHOD_LABEL[method]}</span>
              ) : (
                <span className={`${CHIP_UNPAID} mt-0.5`}>Unpaid</span>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
