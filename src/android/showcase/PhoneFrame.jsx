// A Pixel-style Android phone that runs one independent copy of the app in an iframe.
// The frame draws the Android status bar and gesture bar; the app fills the screen between them.
import { useEffect, useState } from 'react'

export const PHONE_W = 400
export const PHONE_H = 860

function Clock() {
  const [t, setT] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setT(new Date()), 15_000)
    return () => clearInterval(id)
  }, [])
  return <>{t.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: false })}</>
}

function StatusIcons() {
  return (
    <span className="flex items-center gap-1.5" aria-hidden="true">
      <svg viewBox="0 0 16 12" className="h-3 w-4 fill-current">
        <path d="M1 11h2V8H1zM5 11h2V6H5zM9 11h2V3H9zM13 11h2V0h-2z" />
      </svg>
      <svg viewBox="0 0 16 12" className="h-3 w-4 fill-current">
        <path d="M8 11.5 0.6 3.6a10.5 10.5 0 0 1 14.8 0z" />
      </svg>
      <svg viewBox="0 0 24 12" className="h-3 w-6">
        <rect x="0.5" y="0.5" width="20" height="11" rx="3" className="fill-none stroke-current" />
        <rect x="2" y="2" width="15" height="8" rx="1.6" className="fill-current" />
        <rect x="21.5" y="4" width="2" height="4" rx="1" className="fill-current" />
      </svg>
    </span>
  )
}

/** src: the app URL for this phone. scale: CSS scale. label/sub: caption under the phone. */
export default function PhoneFrame({ src, title, scale = 1, label, sub, tint = 'bg-tomato-600', reloadKey }) {
  return (
    <figure className="flex flex-col items-center">
      <div style={{ width: PHONE_W * scale, height: PHONE_H * scale }}>
        <div className="relative origin-top-left" style={{ width: PHONE_W, height: PHONE_H, transform: `scale(${scale})` }}>
          {/* side buttons */}
          <span className="absolute top-40 -right-[3px] h-16 w-[4px] rounded-r bg-[#2a2622]" aria-hidden="true" />
          <span className="absolute top-64 -right-[3px] h-24 w-[4px] rounded-r bg-[#2a2622]" aria-hidden="true" />
          <div className="h-full rounded-[54px] bg-linear-to-b from-[#2b2724] to-[#151210] p-[11px] shadow-[0_2px_8px_rgb(29_25_21/0.12),0_60px_110px_-40px_rgb(29_25_21/0.55),inset_0_1px_0_rgb(255_255_255/0.12)]">
            <div className="relative flex h-full flex-col overflow-hidden rounded-[44px] bg-canvas">
              <div className="relative z-10 flex h-8 shrink-0 items-center justify-between bg-canvas px-7 text-[12.5px] font-semibold text-ink-900">
                <span className="gmono">
                  <Clock />
                </span>
                <span className="absolute top-2 left-1/2 size-[18px] -translate-x-1/2 rounded-full bg-[#151210] ring-[3px] ring-[#24201d]" aria-hidden="true" />
                <StatusIcons />
              </div>
              <iframe key={reloadKey} src={src} title={title} className="block min-h-0 w-full flex-1 border-0 bg-canvas" allow="camera; clipboard-write; vibrate" />
              <div className="flex h-6 shrink-0 items-center justify-center bg-canvas" aria-hidden="true">
                <span className="h-[5px] w-28 rounded-full bg-ink-900/80" />
              </div>
            </div>
          </div>
        </div>
      </div>
      {label && (
        <figcaption className="mt-4 flex items-center gap-2 text-center">
          <span className={`size-2.5 rounded-full ${tint}`} aria-hidden="true" />
          <span className="text-[15px] font-bold text-ink-900">{label}</span>
          {sub && <span className="text-[13px] text-ink-500">· {sub}</span>}
        </figcaption>
      )}
    </figure>
  )
}
