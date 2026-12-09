// Shared owner-app pieces built on the Android kit: app bar with Help, compact action buttons,
// order lines, request / payment actions and the table QR code.

import { useMemo } from 'react'
import { CircleHelp } from 'lucide-react'
import { AppBar, Button, Card, IconButton, Pill } from '../ui/kit.jsx'
import { navigate, goBack } from '../ui/nav.js'
import { cx } from '../ui/tints.js'
import { ackRequest, resolveRequest, confirmPayment } from '../store/actions.js'
import { toast } from '../ui/toast.js'
import { haptic } from '../ui/hooks.js'
import { tableQrUrl } from '../store/selectors.js'
import { lineDetails, ITEM_STATUS, requestMeta, methodLabel, tableLabel } from './lib/owner.js'
import { qrSvg } from './lib/qr.js'

export function HelpAction() {
  return <IconButton icon={CircleHelp} label="Help and owner manual" onClick={() => navigate('/help/owner')} />
}

/** Owner app bar: always carries the Help “?” button. `back` = fallback path for the back arrow. */
export function OwnerBar({ title, accent, kicker, large = false, back, actions }) {
  return (
    <AppBar
      title={title}
      accent={accent}
      kicker={kicker}
      large={large}
      onBack={back ? () => goBack(back) : undefined}
      actions={
        <>
          {actions}
          <HelpAction />
        </>
      }
    />
  )
}

/** Compact action button for dense rows (still a 44 px target). */
export function Act({ variant = 'primary', className = '', ...rest }) {
  const clay = variant === 'primary' || variant === 'light' || variant === 'ink'
  return <Button variant={variant} size="sm" className={cx('min-h-11 shrink-0', !clay && 'px-4 py-2.5', className)} {...rest} />
}

/** A white clay card holding a divided list. */
export function ListCard({ children, className = '', label }) {
  return (
    <Card className={cx('overflow-hidden', className)}>
      <ul aria-label={label} className="divide-y divide-line/70">
        {children}
      </ul>
    </Card>
  )
}

/** Title + kicker line used at the top of cards. */
export function CardHead({ title, sub, right }) {
  return (
    <div className="flex items-start gap-3">
      <div className="min-w-0 flex-1">
        <h3 className="text-[16px] font-extrabold tracking-[-0.02em] text-ink-900">{title}</h3>
        {sub && <p className="mt-0.5 text-[12.5px] text-ink-500">{sub}</p>}
      </div>
      {right}
    </div>
  )
}

/**
 * Order items: qty × emoji name, portion / spice / combo / note details, optional status pill.
 * onBump(item) makes not-ready items tappable (kitchen "bump").
 */
export function OrderLines({ items, showStatus = false, showStation = false, onBump, className = '' }) {
  return (
    <ul className={cx('space-y-1', className)}>
      {items.map((it) => {
        const details = lineDetails(it)
        const st = ITEM_STATUS[it.status] ?? ITEM_STATUS.queued
        const body = (
          <>
            <span className="w-7 shrink-0 font-gmono text-[14px] font-bold text-ink-900">{it.qty}×</span>
            <span className="shrink-0 text-lg leading-none" aria-hidden="true">
              {it.emoji}
            </span>
            <span className="min-w-0 flex-1">
              <span className={cx('block text-[14.5px] leading-snug font-semibold', it.status === 'ready' && showStatus ? 'text-ink-500 line-through decoration-basil-500 decoration-2' : 'text-ink-900')}>{it.name}</span>
              {(details.length > 0 || showStation) && (
                <span className="mt-0.5 flex flex-wrap gap-1">
                  {showStation && <span className="rounded-md bg-canvas-2 px-1.5 py-0.5 text-[11px] font-bold text-ink-700">{it.station}</span>}
                  {details.map((d) => (
                    <span key={d} className={cx('rounded-md px-1.5 py-0.5 text-[11px] font-bold', d === 'Half' ? 'bg-ocean-50 text-ocean-700' : d.startsWith('Combo') ? 'bg-plum-50 text-plum-700' : d.startsWith('Note') ? 'bg-saffron-50 text-saffron-700' : 'bg-tomato-50 text-tomato-700')}>
                      {d}
                    </span>
                  ))}
                </span>
              )}
            </span>
            {showStatus && (
              <Pill tint={st.tint} dot className="shrink-0">
                {st.label}
              </Pill>
            )}
          </>
        )
        const canBump = onBump && it.status !== 'ready'
        return (
          <li key={it.lineId}>
            {canBump ? (
              <button
                type="button"
                onClick={() => {
                  haptic(10)
                  onBump(it)
                }}
                className="-mx-2 flex min-h-11 w-[calc(100%+1rem)] cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-left transition hover:bg-canvas-2 active:bg-canvas-3"
                aria-label={`${it.qty} ${it.name}, ${st.label}. Tap to mark ready`}
              >
                {body}
              </button>
            ) : (
              <div className="flex min-h-9 items-center gap-2 py-1">{body}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

/** Acknowledge → Done for one guest request. */
export function RequestAction({ q, by }) {
  if (q.status === 'open')
    return (
      <Act
        onClick={() => {
          ackRequest(q.id, by)
          toast(`On the way to ${tableLabel(q.table)}`)
        }}
      >
        Acknowledge
      </Act>
    )
  return (
    <Act
      variant="light"
      onClick={() => {
        resolveRequest(q.id, by)
        toast(`${requestMeta(q.type).label} done at ${tableLabel(q.table)}`, { tone: 'success' })
      }}
    >
      Done
    </Act>
  )
}

/** Confirm a pending cash / bank-transfer payment. */
export function ConfirmPayment({ p, by }) {
  return (
    <Act
      onClick={() => {
        confirmPayment(p.id, by)
        toast(`${methodLabel(p.method)} from ${tableLabel(p.table)} confirmed`, { tone: 'success' })
      }}
    >
      Confirm
    </Act>
  )
}

/** A real, scannable QR code for a table (dark modules on white, with a quiet zone). */
export function TableQr({ slug, table, className = 'size-40' }) {
  const { size, path } = useMemo(() => qrSvg(tableQrUrl(slug, table)), [slug, table])
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={cx('block rounded-xl bg-white', className)} role="img" aria-label={`QR code for ${tableLabel(table)}`} shapeRendering="crispEdges">
      <rect width={size} height={size} fill="#ffffff" />
      <path d={path} fill="#1d1915" />
    </svg>
  )
}

/** One label / amount row in a bill. */
export function BillRow({ label, value, strong = false, tone = '' }) {
  return (
    <div className={cx('flex items-center justify-between gap-3 py-1', strong ? 'text-[16px] font-extrabold text-ink-900' : 'text-[14px] text-ink-700', tone)}>
      <span>{label}</span>
      <span className="font-gmono font-bold">{value}</span>
    </div>
  )
}
