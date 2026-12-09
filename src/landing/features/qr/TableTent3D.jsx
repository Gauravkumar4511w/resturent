// The table tent in CSS 3D: an acrylic stand with a printed QR card, slotted into a
// clay base, standing on a round café table. Double-sided, so switching tables flips
// it 180° to reveal the next table's card; it turns to face the camera while scanning.
// Decorative (aria-hidden) — the controls and status text carry the meaning.

import QrCode from '../../../components/sections/ordering/QrCode.jsx'
import { RESTAURANT } from '../../../data/menu.js'
import { TENT_REST_DEG, qrTableById } from './qrFlow.js'
import { useSweep } from './useSweep.js'

// Panel (printed card) and base block, in px.
const PW = 168
const PH = 220
const BW = 196
const BD = 52
const BH = 18
const ACRYLIC = [-3, -1, 1, 3]
const TABLE_EDGE = [3, 6, 9, 12]

const BASE_FACES = [
  {
    key: 'top',
    cls: 'bg-linear-to-b from-tomato-400 to-tomato-500',
    style: { width: BW, height: BD, left: -BW / 2, top: -BD / 2, transform: `translateY(-${BH}px) rotateX(90deg)` },
  },
  {
    key: 'front',
    cls: 'bg-linear-to-b from-tomato-600 to-tomato-700',
    style: { width: BW, height: BH, left: -BW / 2, top: -BH, transform: `translateZ(${BD / 2}px)` },
  },
  {
    key: 'back',
    cls: 'bg-linear-to-b from-tomato-600 to-tomato-700',
    style: { width: BW, height: BH, left: -BW / 2, top: -BH, transform: `rotateY(180deg) translateZ(${BD / 2}px)` },
  },
  {
    key: 'left',
    cls: 'bg-tomato-800',
    style: { width: BD, height: BH, left: -BD / 2, top: -BH, transform: `rotateY(-90deg) translateZ(${BW / 2}px)` },
  },
  {
    key: 'right',
    cls: 'bg-tomato-800',
    style: { width: BD, height: BH, left: -BD / 2, top: -BH, transform: `rotateY(90deg) translateZ(${BW / 2}px)` },
  },
]

/** The printed card inside the stand. Also shown in the phone's camera viewfinder. */
export function TentFace({ table, scanning = false, found = false, className = '' }) {
  const lineRef = useSweep(scanning)
  return (
    <div className={`relative flex h-[220px] w-[168px] flex-col overflow-hidden rounded-[18px] bg-white ring-1 ring-black/5 ${className}`}>
      <div className="flex items-center justify-between gap-1 bg-linear-to-b from-tomato-600 to-tomato-700 px-3 py-1.5 text-white">
        <span className="truncate text-[9px] font-extrabold tracking-[0.12em] uppercase">{RESTAURANT.name}</span>
        <span className="text-[11px]">🍛</span>
      </div>
      <div className="relative mx-auto mt-3 w-[104px]">
        <QrCode seed={table.seed} label={table.id} />
        {scanning && (
          <div className="absolute inset-0 overflow-hidden">
            <span
              ref={lineRef}
              className="absolute inset-x-0 top-0 h-[3px] rounded-full bg-tomato-500 shadow-[0_0_14px_3px_rgb(238_82_40/0.55)]"
            />
          </div>
        )}
        <span
          className={`absolute -inset-1.5 rounded-lg ring-[3px] transition duration-300 ${found ? 'ring-basil-500 opacity-100' : 'opacity-0 ring-transparent'}`}
        />
      </div>
      <p className="mt-2.5 text-center text-[19px] leading-none font-extrabold tracking-tight text-ink-900">{table.label}</p>
      <p className="mt-1 text-center text-[10px] font-bold tracking-wide text-tomato-700 uppercase">Scan to order</p>
      <p className="mt-auto border-t border-line py-2 text-center text-[9px] font-semibold text-ink-500">Opens in your browser · No app</p>
      <span className="pointer-events-none absolute inset-0 bg-linear-to-br from-white/55 via-white/0 to-white/0" />
    </div>
  )
}

/**
 * faces   – [frontTableId, backTableId]
 * turn    – number of half turns so far (odd → the back card faces forward)
 * facing  – turn square to the camera (scan in progress / done)
 */
export default function TableTent3D({ faces, turn, facing, scanning, found }) {
  const ry = turn * 180 + (facing ? 0 : TENT_REST_DEG)
  const frontOn = turn % 2 === 0
  const front = qrTableById[faces[0]]
  const back = qrTableById[faces[1]]
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto h-[330px] w-full max-w-[460px] select-none @max-[22rem]:scale-[0.88]"
      style={{ perspective: '1000px' }}
    >
      <div className="absolute inset-0 transform-3d" style={{ transform: 'rotateX(-17deg)', transformOrigin: '50% 80%' }}>
        {/* the round table top, lying flat */}
        <div className="absolute top-[80%] left-1/2 transform-3d" style={{ transform: 'rotateX(90deg)' }}>
          {TABLE_EDGE.map((z, i) => (
            <span
              key={z}
              className={`absolute top-[-140px] left-[-140px] size-[280px] rounded-full @min-[26rem]:top-[-190px] @min-[26rem]:left-[-190px] @min-[26rem]:size-[380px] ${
                i === TABLE_EDGE.length - 1 ? 'bg-[#c99d6c]' : 'bg-[#d9b68a]'
              }`}
              style={{ transform: `translateZ(-${z}px)` }}
            />
          ))}
          <div className="absolute top-[-140px] left-[-140px] size-[280px] overflow-hidden rounded-full bg-[radial-gradient(circle_at_40%_35%,#fbf1e3,#f1dfc5_55%,#e6caa4)] ring-1 ring-[#d8ba92] @min-[26rem]:top-[-190px] @min-[26rem]:left-[-190px] @min-[26rem]:size-[380px]">
            {/* plate, cutlery and a cup of chai (seen from above) */}
            <span className="absolute top-[56%] left-[9%] grid size-[30%] place-items-center rounded-full bg-white shadow-[0_6px_14px_-6px_rgb(29_25_21/0.35)] ring-1 ring-line">
              <span className="size-[68%] rounded-full bg-canvas ring-1 ring-line" />
            </span>
            <span className="absolute top-[58%] left-[41%] h-[22%] w-[2.2%] rounded-full bg-ink-300" />
            <span className="absolute top-[58%] left-[4%] h-[22%] w-[2.2%] rounded-full bg-ink-300" />
            <span className="absolute top-[62%] right-[12%] grid size-[14%] place-items-center rounded-full bg-white shadow-[0_5px_10px_-5px_rgb(29_25_21/0.35)] ring-1 ring-line">
              <span className="size-[72%] rounded-full bg-[#c98a4b]" />
            </span>
            {/* soft contact shadow under the stand */}
            <span className="absolute top-1/2 left-1/2 h-[20%] w-[60%] -translate-1/2 rounded-full bg-ink-900/18 blur-md" />
          </div>
        </div>

        {/* the stand */}
        <div
          className="absolute top-[80%] left-1/2 transform-3d transition-transform duration-[900ms] ease-[cubic-bezier(.2,.8,.2,1)]"
          style={{ transform: `rotateY(${ry}deg)` }}
        >
          {BASE_FACES.map((f) => (
            <div key={f.key} className={`absolute ${f.cls}`} style={f.style}>
              {f.key === 'top' && <span className="absolute inset-x-[10%] top-1/2 h-2.5 -translate-y-1/2 rounded-full bg-tomato-800/50" />}
              {(f.key === 'front' || f.key === 'back') && (
                <span className="grid size-full place-items-center text-[7.5px] font-extrabold tracking-[0.3em] text-white/90 uppercase">
                  {RESTAURANT.name}
                </span>
              )}
            </div>
          ))}

          <div
            className="absolute transform-3d"
            style={{ width: PW, height: PH, left: -PW / 2, top: -(BH - 4) - PH, transformOrigin: '50% 100%', transform: 'rotateX(5deg)' }}
          >
            {ACRYLIC.map((z) => (
              <span
                key={z}
                className="absolute inset-[-5px] rounded-[22px] bg-white/45 ring-1 ring-white/80"
                style={{ transform: `translateZ(${z}px)` }}
              />
            ))}
            <div className="absolute inset-0 backface-hidden" style={{ transform: 'translateZ(4.5px)' }}>
              <TentFace table={front} scanning={frontOn && scanning} found={frontOn && found} />
            </div>
            <div className="absolute inset-0 backface-hidden" style={{ transform: 'rotateY(180deg) translateZ(4.5px)' }}>
              <TentFace table={back} scanning={!frontOn && scanning} found={!frontOn && found} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
