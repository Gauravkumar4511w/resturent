// /android on a desktop: the Android app running on several phones side by side, so you can see
// a diner's order reach the owner, two people at one table play together, and two tables compete.
// Every phone is an independent copy of the app (its own ?device=); they share one restaurant.

import { useEffect, useMemo, useState } from 'react'
import { RotateCcw, BookOpen, Smartphone, ExternalLink } from 'lucide-react'
import PhoneFrame, { PHONE_H, PHONE_W } from './PhoneFrame.jsx'
import { resetState, useStore } from '../store/store.js'
import { setSettings } from '../store/actions.js'
import { clearAllDevices } from '../device.js'

const PHONES = {
  dinerA: { id: 'diner-a', as: 'customer', table: 'T5', name: 'Aarav', label: 'Aarav', sub: 'Diner · Table 5', tint: 'bg-tomato-600' },
  dinerB: { id: 'diner-b', as: 'customer', table: 'T5', name: 'Diya', label: 'Diya', sub: 'Diner · Table 5', tint: 'bg-saffron-400' },
  dinerC: { id: 'diner-c', as: 'customer', table: 'T3', name: 'Kabir', label: 'Kabir', sub: 'Diner · Table 3', tint: 'bg-ocean-500' },
  owner: { id: 'owner', as: 'owner', label: 'Kavya', sub: 'Restaurant owner', tint: 'bg-ink-900' },
}

const LAYOUTS = [
  {
    id: 'full',
    label: 'Full demo',
    phones: ['dinerA', 'dinerB', 'owner'],
    autopilot: false,
    tips: ['Aarav orders from the menu → it pops up on the owner phone. Send it to the kitchen, mark it ready, serve it — Aarav’s tracker moves live.', 'Aarav and Diya open Play and start the same game together.', 'Tap “Call waiter” on a diner phone — the owner sees the alert and taps Acknowledge.', 'Owner → Menu → Scan menu with AI → the new dishes appear on both diner phones.'],
  },
  {
    id: 'owner',
    label: 'Diner + owner',
    phones: ['dinerA', 'owner'],
    autopilot: false,
    tips: ['Place an order as Aarav, then run it from the owner phone: Orders → Send to kitchen → Ready → Served.', 'Owner → Menu: mark a dish sold out and watch it grey out on the diner’s menu.', 'Pay by cash on the diner phone; confirm the cash on the owner phone (Tables → Payments).'],
  },
  {
    id: 'table',
    label: 'Same table',
    phones: ['dinerA', 'dinerB'],
    autopilot: true,
    tips: ['Both phones sit at Table 5. Open Play on one, start a game “With my table” — the other phone gets a Join banner.', 'Split the bill by item: each phone pays only for what it ordered.'],
  },
  {
    id: 'versus',
    label: 'Table vs table',
    phones: ['dinerA', 'dinerC'],
    autopilot: true,
    tips: ['Aarav (Table 5) opens Play → Table vs table → picks Table 3 and a game.', 'Kabir (Table 3) gets the challenge, accepts, and both tables play — teammates’ points add up.', 'Check the tables leaderboard afterwards.'],
  },
]

function appSrc(p) {
  const q = new URLSearchParams({ device: p.id, as: p.as })
  if (p.table) q.set('table', p.table)
  if (p.name) q.set('name', p.name)
  return `/android/app?${q}`
}

function useScale(count) {
  const [size, setSize] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }))
  useEffect(() => {
    const r = () => setSize({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', r)
    return () => window.removeEventListener('resize', r)
  }, [])
  const byH = (size.h - 120) / (PHONE_H + 40)
  const byW = (size.w - 420 - count * 40) / (count * PHONE_W)
  return Math.max(0.55, Math.min(1, byH, byW))
}

export default function Showcase() {
  const [layoutId, setLayoutId] = useState(() => (window.innerWidth >= 1500 ? 'full' : 'owner'))
  const [reloadKey, setReloadKey] = useState(0)
  const layout = LAYOUTS.find((l) => l.id === layoutId)
  const autopilot = useStore((s) => s.settings.autopilot)
  const scale = useScale(layout.phones.length)
  const phones = useMemo(() => layout.phones.map((k) => PHONES[k]), [layout])

  useEffect(() => {
    document.title = 'EmberTable for Android · Live demo'
    setSettings({ autopilot: LAYOUTS.find((l) => l.id === layoutId).autopilot })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, for the starting layout
  }, [])

  const pick = (l) => {
    setLayoutId(l.id)
    setSettings({ autopilot: l.autopilot })
  }

  const reset = () => {
    clearAllDevices()
    resetState()
    setSettings({ autopilot: layout.autopilot })
    setReloadKey((k) => k + 1)
  }

  return (
    <div className="landing flex min-h-dvh">
      <aside className="flex w-[380px] shrink-0 flex-col gap-6 border-r border-line/70 bg-white/60 p-7">
        <div>
          <a href="/" className="text-[13px] font-semibold text-ink-500 hover:text-ink-900">
            ← EmberTable website
          </a>
          <p className="kicker mt-5">
            <Smartphone className="size-3.5" aria-hidden="true" /> Android app · live demo
          </p>
          <h1 className="mt-4 text-[34px] leading-[1] font-extrabold tracking-[-0.04em] text-ink-900">
            EmberTable <em className="accent text-tomato-700">for Android</em>
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-500">Every phone here is a separate copy of the app sharing one restaurant. Tap around — what one phone does shows up on the others instantly.</p>
        </div>

        <div>
          <h2 className="mb-2 text-[12px] font-bold tracking-[0.08em] text-ink-500 uppercase">Phones on screen</h2>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Demo layout">
            {LAYOUTS.map((l) => (
              <button
                key={l.id}
                type="button"
                role="radio"
                aria-checked={l.id === layoutId}
                onClick={() => pick(l)}
                className={`cursor-pointer rounded-2xl px-3 py-2.5 text-left text-[14px] font-bold transition ${l.id === layoutId ? 'bg-ink-900 text-white shadow-[0_3px_0_#000]' : 'bg-white text-ink-800 shadow-clay ring-1 ring-line hover:bg-canvas-2'}`}
              >
                {l.label}
                <span className={`block text-[11.5px] font-semibold ${l.id === layoutId ? 'text-white/70' : 'text-ink-500'}`}>{l.phones.length} phones</span>
              </button>
            ))}
          </div>
        </div>

        <div className="clay p-4">
          <h2 className="text-[14px] font-bold text-ink-900">Try this</h2>
          <ol className="mt-2 list-decimal space-y-2 pl-4 text-[13.5px] leading-snug text-ink-700">
            {layout.tips.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
        </div>

        <div className="clay flex items-center gap-3 p-4">
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-bold text-ink-900">Kitchen autopilot</p>
            <p className="mt-0.5 text-[12.5px] leading-snug text-ink-500">{autopilot ? 'On — simulated staff cook, serve and confirm cash by themselves.' : 'Off — the owner phone runs orders, requests and payments.'}</p>
          </div>
          <button type="button" role="switch" aria-checked={autopilot} aria-label="Kitchen autopilot" onClick={() => setSettings({ autopilot: !autopilot })} className={`relative h-8 w-[52px] shrink-0 cursor-pointer rounded-full transition ${autopilot ? 'bg-tomato-600' : 'bg-canvas-3 ring-2 ring-ink-400/60 ring-inset'}`}>
            <span className={`absolute top-1/2 -translate-y-1/2 rounded-full bg-white shadow transition-all ${autopilot ? 'left-[24px] size-6' : 'left-[6px] size-4 bg-ink-500'}`} />
          </button>
        </div>

        <div className="mt-auto flex flex-wrap gap-2">
          <button type="button" className="btn-clay-light btn-sm" onClick={reset}>
            <RotateCcw className="size-4" aria-hidden="true" /> Reset demo
          </button>
          <a className="btn-clay-light btn-sm" href="/android/app?device=manuals#/help" target="_blank" rel="noreferrer">
            <BookOpen className="size-4" aria-hidden="true" /> Manuals
          </a>
          <a className="btn-clay-ink btn-sm" href="/android/app" target="_blank" rel="noreferrer">
            <ExternalLink className="size-4" aria-hidden="true" /> Open full screen
          </a>
        </div>
      </aside>

      <main className="relative flex min-w-0 flex-1 items-center justify-center gap-10 overflow-hidden px-8 py-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_40%,#ffe4d8_0%,transparent_70%)]" aria-hidden="true" />
        {phones.map((p) => (
          <PhoneFrame key={p.id} src={appSrc(p)} title={`${p.label} — ${p.sub}`} scale={scale} label={p.label} sub={p.sub} tint={p.tint} reloadKey={reloadKey} />
        ))}
      </main>
    </div>
  )
}
