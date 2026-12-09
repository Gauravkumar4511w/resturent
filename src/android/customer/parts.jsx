// Small pieces shared by the diner screens: app-bar actions and the guest WiFi card.
import { useEffect, useRef, useState } from 'react'
import { Check, CircleHelp, Copy, Wifi } from 'lucide-react'
import { navigate } from '../ui/nav.js'
import { haptic } from '../ui/hooks.js'
import { toast } from '../ui/toast.js'
import { Avatar, Card, IconButton, Tile } from '../ui/kit.jsx'
import { tintFor, cx } from '../ui/tints.js'
import { copyText } from './clipboard.js'

/** "?" → the diner's help manual. */
export function HelpAction() {
  return <IconButton icon={CircleHelp} label="Help" onClick={() => navigate('/help/customer')} />
}

/** Avatar → My table & profile. */
export function MeAction({ name, guestId }) {
  return (
    <button type="button" onClick={() => navigate('/c/table')} aria-label="My table and profile" title="My table" className="grid size-11 cursor-pointer place-items-center rounded-full transition hover:bg-ink-900/[0.06] active:scale-95">
      <Avatar name={name || 'Guest'} tint={tintFor(guestId)} size="sm" />
    </button>
  )
}

/** Help + avatar, for every top-level diner app bar. */
export function TopActions({ c }) {
  return (
    <>
      <HelpAction />
      <MeAction name={c.guest?.name || c.me.name} guestId={c.me.guestId} />
    </>
  )
}

function CopyRow({ label, value, mono = false }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = async () => {
    const ok = await copyText(value)
    haptic(10)
    if (!ok) {
      toast(`Couldn’t copy — the ${label.toLowerCase()} is ${value}`, { tone: 'error' })
      return
    }
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 2200)
  }
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white/80 px-3.5 py-2.5 ring-1 ring-ocean-200">
      <div className="min-w-0 flex-1">
        <p className="text-[11.5px] font-bold tracking-[0.06em] text-ocean-700 uppercase">{label}</p>
        <p className={cx('truncate text-[16px] font-bold text-ink-900', mono && 'font-gmono')}>{value}</p>
      </div>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? `${label} copied` : `Copy ${label.toLowerCase()}`}
        className={cx('inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 text-[13.5px] font-bold transition active:scale-95', copied ? 'bg-basil-600 text-white' : 'bg-ocean-600 text-white hover:bg-ocean-700')}
      >
        {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
        {copied ? 'Copied' : 'Copy'}
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? `${label} copied to the clipboard` : ''}
      </span>
    </div>
  )
}

/** Guest WiFi: network name + password, each with one-tap copy. */
export function WifiCard({ wifi, className = '' }) {
  if (!wifi?.ssid) return null
  return (
    <Card tint="ocean" className={cx('p-4', className)}>
      <div className="flex items-center gap-3">
        <Tile tint="ocean" icon={Wifi} />
        <div className="min-w-0">
          <h2 className="text-[16px] font-extrabold tracking-[-0.02em] text-ink-900">Free guest WiFi</h2>
          <p className="text-[13px] text-ink-700">Tap copy, then paste it in your WiFi settings.</p>
        </div>
      </div>
      <div className="mt-3 space-y-2">
        <CopyRow label="Network" value={wifi.ssid} />
        {wifi.password && <CopyRow label="Password" value={wifi.password} mono />}
      </div>
    </Card>
  )
}
