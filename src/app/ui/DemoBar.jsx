import { useEffect, useRef, useState } from 'react'
import { ChefHat, ConciergeBell, LayoutDashboard, LayoutGrid, RotateCcw, Smartphone, SlidersHorizontal, X } from 'lucide-react'
import { useStore } from '../store/store.js'
import { resetDemo, setSettings } from '../store/actions.js'

const VIEWS = [
  { href: '/app/guest?table=T5', path: '/app/guest', label: 'Guest · T5', Icon: Smartphone },
  { href: '/app/staff', path: '/app/staff', label: 'Staff', Icon: ConciergeBell },
  { href: '/app/kitchen', path: '/app/kitchen', label: 'Kitchen', Icon: ChefHat },
  { href: '/app/manager', path: '/app/manager', label: 'Manager', Icon: LayoutDashboard },
  { href: '/app', path: '/app', label: 'All views', Icon: LayoutGrid },
]

/**
 * Floating demo controls on every /app page: jump between role views, toggle the
 * autopilot (simulated staff + kitchen), demo speed, table companions, reset.
 */
export default function DemoBar({ current }) {
  const settings = useStore((s) => s.settings)
  const [open, setOpen] = useState(false)
  const btnRef = useRef(null)
  const guest = current === '/app/guest'

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        btnRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  // Guest: the button covers the decorative logo exactly. The logo is size-8 rounded-xl, 1rem in and
  // 14px down (GuestHeader: pt-3 + centred in the h-9 ServiceButton row; Welcome: pt-3.5) inside the
  // centred 440px guest frame, so track that frame's left edge. From sm up the frame floats in a padded
  // margin, so the button moves out into that margin instead.
  const place = guest ? 'top-3.5 left-[max(1rem,calc(50%_-_220px_+_1rem))] sm:top-4 sm:left-4 items-start' : 'right-4 bottom-4 items-end'

  return (
    <div className={`fixed z-[55] ${place} flex flex-col gap-2`}>
      <button
        ref={btnRef}
        type="button"
        aria-expanded={open}
        aria-controls="demo-panel"
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex items-center gap-2 bg-ink-900 font-bold text-white shadow-lift hover:bg-ink-700 ${
          guest ? 'order-first size-8 justify-center rounded-xl text-[11px]' : 'order-last rounded-full px-4 py-2.5 text-xs'
        }`}
      >
        {open ? <X className="size-3.5" aria-hidden="true" /> : <SlidersHorizontal className="size-3.5" aria-hidden="true" />}
        {/* On the guest phone it's an icon over the header's decorative logo; the name stays for screen readers. */}
        <span className={guest ? 'sr-only' : ''}>Demo</span>
        {settings.autopilot && !guest && <span className="rounded-full bg-basil-600 px-1.5 text-[10px]">auto</span>}
      </button>
      <div id="demo-panel" hidden={!open} className="w-[min(92vw,320px)] rounded-3xl bg-white p-4 text-ink-800 shadow-lift ring-1 ring-line">
        <p className="eyebrow">Switch view</p>
        <ul className="mt-2 grid grid-cols-2 gap-1.5">
          {VIEWS.map(({ href, path, label, Icon }) => (
            <li key={href}>
              <a
                href={href}
                aria-current={current === path ? 'page' : undefined}
                className={`flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-bold ring-1 ${
                  current === path ? 'bg-tomato-50 text-tomato-700 ring-tomato-200' : 'bg-white text-ink-800 ring-line hover:bg-paper-2'
                }`}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                {label}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[11px] leading-snug text-ink-500">Open two views in separate tabs or windows to watch them update each other live.</p>

        <p className="eyebrow mt-4">Simulation</p>
        <div className="mt-2 space-y-2">
          <Toggle
            label="Autopilot"
            hint="Staff and kitchen act on their own after a short delay, even while those screens are open. Turn it off to run them yourself."
            checked={settings.autopilot}
            onChange={(v) => setSettings({ autopilot: v })}
          />
          <Toggle
            label="Table companions"
            hint="New tables start with Priya, Arjun and Sam to play and split with."
            checked={settings.companions}
            onChange={(v) => setSettings({ companions: v })}
          />
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-paper-2 px-3 py-2">
            <span className="text-xs font-bold text-ink-900" id="speed-label">
              Kitchen speed
            </span>
            <div role="group" aria-labelledby="speed-label" className="flex gap-1">
              {[
                { v: 1, label: 'Real time' },
                { v: 15, label: '×15' },
              ].map(({ v, label }) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={settings.speed === v}
                  onClick={() => setSettings({ speed: v })}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${settings.speed === v ? 'bg-ink-900 text-white' : 'bg-white text-ink-700 ring-1 ring-line'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            if (window.confirm('Reset the demo? All orders, payments and scores go back to the start.')) resetDemo()
          }}
          className="btn-secondary mt-4 w-full !py-2 text-xs"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset demo
        </button>
        <a href="/" className="mt-2 block text-center text-[11px] font-bold text-ink-500 hover:text-ink-900">
          ← Back to the landing page
        </a>
      </div>
    </div>
  )
}

function Toggle({ label, hint, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-3 rounded-2xl bg-paper-2 px-3 py-2">
      <span>
        <span className="block text-xs font-bold text-ink-900">{label}</span>
        <span className="block text-[11px] leading-snug text-ink-500">{hint}</span>
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1 size-4 shrink-0 accent-tomato-600" />
    </label>
  )
}
