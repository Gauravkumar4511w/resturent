// The phone's own camera, laid over the phone screen until the link is opened.
// Viewfinder shows the table tent (turned like the real one), scan brackets,
// a sweeping scan line, then the detected link to tap.

import { ArrowRight, Camera, Check, Globe } from 'lucide-react'
import { TentFace } from './TableTent3D.jsx'
import { menuHost, menuPath } from './qrFlow.js'

const BRACKETS = [
  'top-0 left-0 border-t-[3px] border-l-[3px] rounded-tl-xl',
  'top-0 right-0 border-t-[3px] border-r-[3px] rounded-tr-xl',
  'bottom-0 left-0 border-b-[3px] border-l-[3px] rounded-bl-xl',
  'bottom-0 right-0 border-b-[3px] border-r-[3px] rounded-br-xl',
]

/** stage: 'idle' | 'scanning' | 'found' (hidden once the browser opens). */
export default function CameraView({ table, stage, visible, onOpenLink }) {
  const scanning = stage === 'scanning'
  const found = stage === 'found'
  const square = scanning || found

  return (
    <div
      role="group"
      aria-label="Phone camera"
      aria-hidden={!visible || undefined}
      inert={!visible}
      className={`absolute inset-[9px] flex flex-col overflow-hidden rounded-[2.2rem] bg-canvas-2 transition-opacity duration-500 ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      style={{ transform: 'translateZ(1px)' }}
    >
      {/* status bar */}
      <div aria-hidden="true" className="relative flex items-center justify-between px-6 pt-3 pb-1 text-[11px] font-bold text-ink-900">
        <span className="gmono">9:41</span>
        <span className="absolute top-2 left-1/2 h-[22px] w-24 -translate-x-1/2 rounded-full bg-ink-900" />
        <span className="flex items-center gap-1">
          <span className="h-2 w-3 rounded-[2px] bg-ink-900/70" />
          <span className="h-2 w-4 rounded-[2px] bg-ink-900" />
        </span>
      </div>

      <div className="mt-2 flex justify-center">
        <span className="pill bg-white text-ink-700 shadow-clay ring-1 ring-line">
          <Camera className="size-3.5" aria-hidden="true" />
          Camera
        </span>
      </div>

      {/* viewfinder: the table as the camera sees it */}
      <div
        className="relative mx-3 mt-3 flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-[1.6rem] bg-linear-to-b from-[#fbf4ea] via-[#f6e9d6] to-[#e8cfaa] ring-1 ring-line"
        style={{ perspective: '700px' }}
      >
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[30%] bg-linear-to-b from-[#ecd4b1] to-[#dcbb8f]" />
        <div
          aria-hidden="true"
          className="relative scale-[0.82] transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)]"
          style={{ transform: square ? 'rotateY(0deg)' : 'rotateY(-24deg) rotateX(6deg)' }}
        >
          <TentFace table={table} scanning={scanning} found={found} className="shadow-[0_24px_40px_-18px_rgb(29_25_21/0.45)]" />
          <div className="absolute -inset-3">
            {BRACKETS.map((b) => (
              <span key={b} className={`absolute size-7 transition-colors duration-300 ${b} ${found ? 'border-basil-500' : 'border-tomato-500'}`} />
            ))}
          </div>
        </div>

        {found && (
          <span className="pill absolute top-3 left-1/2 -translate-x-1/2 animate-pop-in bg-basil-600 font-bold text-white shadow-clay">
            <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
            QR code found
          </span>
        )}
      </div>

      {/* detected link */}
      <div className="mx-3 mt-3 flex min-h-[64px] items-center justify-center">
        {found ? (
          <button
            type="button"
            onClick={onOpenLink}
            className="flex w-full animate-pop-in cursor-pointer items-center gap-3 rounded-2xl bg-white px-3 py-2.5 text-left shadow-clay ring-1 ring-line transition hover:-translate-y-0.5 hover:ring-line-strong"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-saffron-300 text-ink-900">
              <Globe className="size-4" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-extrabold text-ink-900">Open in browser</span>
              <span className="gmono flex min-w-0 text-[10px] text-ink-500">
                <span className="truncate">
                  {menuHost}
                  {menuPath}
                </span>
                <span className="shrink-0 font-bold text-tomato-700">{table.id}</span>
              </span>
            </span>
            <ArrowRight className="size-4 shrink-0 text-ink-700" aria-hidden="true" />
          </button>
        ) : (
          <p className="text-center text-xs font-semibold text-ink-700">{scanning ? 'Reading the code…' : `Point at the ${table.label} code`}</p>
        )}
      </div>

      {/* camera controls (decorative) */}
      <div aria-hidden="true" className="flex flex-col items-center gap-3 pt-2 pb-5">
        <div className="gmono flex gap-5 text-[10px] font-bold tracking-widest uppercase">
          <span className="text-ink-500">Photo</span>
          <span className="text-tomato-700">QR</span>
          <span className="text-ink-500">Video</span>
        </div>
        <span className="grid size-14 place-items-center rounded-full ring-4 ring-ink-900/15">
          <span className="size-11 rounded-full bg-white shadow-clay ring-1 ring-line" />
        </span>
      </div>
    </div>
  )
}
