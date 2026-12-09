// AI menu scan — small shared pieces: app bar, bottom action bar, AI status line, focus heading.
import { useEffect, useRef } from 'react'
import { History } from 'lucide-react'
import { AppBar, IconButton, Pill } from '../ui/kit.jsx'
import { goBack, navigate } from '../ui/nav.js'
import { cx } from '../ui/tints.js'
import { describeStatus } from './status.js'

/** App bar for every scan screen: back to the menu manager, shortcut to scan history. */
export function ScanBar({ title = 'Scan', accent = 'menu', history = true }) {
  return (
    <AppBar
      title={title}
      accent={accent}
      onBack={() => goBack('/o/menu')}
      actions={history && <IconButton icon={History} label="Scan history" onClick={() => navigate('/o/menu/scans')} />}
    />
  )
}

/** Action bar pinned under the screen body (this route has no navigation bar). */
export function BottomBar({ children, className = '' }) {
  return (
    <div className={cx('relative z-20 shrink-0 border-t border-line/70 bg-white/92 px-4 pt-3 backdrop-blur-xl', className)} style={{ paddingBottom: 'max(0.875rem, env(safe-area-inset-bottom))' }}>
      {children}
    </div>
  )
}

/** A step heading that takes focus when the step appears (screen readers hear the new step). */
export function StepHeading({ children, className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    ref.current?.focus({ preventScroll: true })
  }, [])
  return (
    <h2 ref={ref} tabIndex={-1} className={cx('text-[24px] leading-tight font-extrabold tracking-[-0.03em] text-ink-900 outline-none', className)}>
      {children}
    </h2>
  )
}

/** One-line AI status: "Demo mode" / "Connected — Claude claude-opus-5-5". */
export function StatusLine({ status, className = '' }) {
  const d = describeStatus(status)
  return (
    <div className={cx('flex flex-wrap items-center gap-2', className)} aria-live="polite">
      <Pill tint={d.tint} dot>
        {d.title}
      </Pill>
      {d.model && <code className="rounded-md bg-canvas-2 px-1.5 py-0.5 font-gmono text-[11.5px] text-ink-700 ring-1 ring-line">{d.model}</code>}
      {d.detail && <p className="w-full text-[12.5px] leading-snug text-ink-500">{d.detail}</p>}
    </div>
  )
}
