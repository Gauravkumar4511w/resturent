// 01 · Table QR ordering (D1.1–D1.4).
// A double-sided acrylic tent stands on a café table in CSS 3D. Pick a table (the tent
// flips to that table's card), scan it (the tent turns to face the camera, a scan line
// sweeps the code in the phone's viewfinder), tap the link, and the menu opens in the
// phone's browser with ?table=T5 in the address bar.

import { useEffect, useId, useState } from 'react'
import { Camera, Check, Globe, Link2, MapPin, Smartphone } from 'lucide-react'
import { FeatureBlock, FloatCard, IconTile, Phone3D, Tilt } from '../../ui/primitives.jsx'
import { prefersReducedMotion } from '../../../lib/motion.js'
import { MenuScreen, WelcomeScreen } from './BrowserScreens.jsx'
import CameraView from './CameraView.jsx'
import StepTrack from './StepTrack.jsx'
import TableTent3D from './TableTent3D.jsx'
import { QR_STEPS, QR_TABLES, SCAN_MS, isBrowser, mainAction, qrTableById, statusFor, stepIndex } from './qrFlow.js'

const POINTS = [
  {
    icon: Camera,
    title: 'The phone’s own camera',
    text: 'Point the normal camera at the code on the table tent. There’s no scanner app to find first.',
  },
  {
    icon: Globe,
    title: 'Opens in the browser',
    text: 'The menu is a web page, so there’s no app to install and nothing to update.',
  },
  {
    icon: MapPin,
    title: 'Linked to your table',
    text: 'Each table has its own code. The address ends in ?table=T5, so orders from that phone go to Table 5.',
  },
]

const NO_APP = ['No app store', 'No download', 'Any phone browser']

// Floating callouts sit beside the phone (never over its screen; only where the stage has room)
// and step aside while the visitor uses it.
const FLOAT_FADE = 'transition-opacity duration-300 group-hover/phone:opacity-0 group-focus-within/phone:opacity-0'

const FOCUS_WITHIN = 'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-tomato-500'

function QrDemo() {
  const uid = useId()
  // Double-sided tent: picking a table writes it onto the hidden side, then flips.
  const [tent, setTent] = useState({ faces: ['T5', 'T5'], turn: 0 })
  // idle → scanning → found → open (welcome) ⇄ menu
  const [stage, setStage] = useState('idle')
  // Which phone screen should take focus when it mounts (only when the visitor acted inside the phone).
  const [focusScreen, setFocusScreen] = useState(false)

  const tableId = tent.faces[tent.turn % 2]
  const table = qrTableById[tableId]
  const scanning = stage === 'scanning'
  const found = stage === 'found'
  const browserOpen = isBrowser(stage)

  useEffect(() => {
    if (stage !== 'scanning') return
    const t = setTimeout(() => setStage('found'), SCAN_MS)
    return () => clearTimeout(t)
  }, [stage])

  const pickTable = (id) => {
    if (id === tableId) return
    setTent((t) => {
      const turn = t.turn + 1
      const faces = [...t.faces]
      faces[turn % 2] = id
      return { faces, turn }
    })
    setFocusScreen(false)
    setStage('idle')
  }
  const scan = () => {
    setFocusScreen(false)
    // Reduced motion: no camera sweep, the code is found at once.
    setStage(prefersReducedMotion() ? 'found' : 'scanning')
  }
  const openLink = (fromPhone) => {
    setFocusScreen(fromPhone)
    setStage('open')
  }
  const onMain = () => {
    if (scanning) return
    if (found) openLink(false)
    else scan()
  }
  const goTo = (next) => {
    setFocusScreen(true)
    setStage(next)
  }

  const { label: mainLabel, icon: MainIcon } = mainAction(stage, table)

  return (
    <div className="@container">
      <div className="grid items-center gap-10 @min-[46rem]:grid-cols-[minmax(0,1fr)_minmax(0,330px)] @min-[46rem]:gap-8 @min-[60rem]:gap-16 @min-[64rem]:grid-cols-[minmax(0,1fr)_minmax(0,560px)]">
        {/* the table */}
        <div className="mx-auto w-full max-w-[460px] min-w-0">
          <figure>
            <TableTent3D faces={tent.faces} turn={tent.turn} facing={stage !== 'idle'} scanning={scanning} found={found} />
            <figcaption className="sr-only">{`A table tent for ${table.label} with its own QR code stands on the table.`}</figcaption>
          </figure>

          <div className="clay relative z-10 mx-auto -mt-4 w-full max-w-[380px] p-4 sm:p-5">
            <fieldset>
              <legend className="text-sm font-bold text-ink-900">Choose a table</legend>
              <p className="mt-0.5 text-xs text-ink-500">Every table has its own code.</p>
              <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-2xl bg-canvas-2 p-1.5 ring-1 ring-line">
                {QR_TABLES.map((t) => (
                  <label
                    key={t.id}
                    className={`flex cursor-pointer flex-col items-center rounded-xl py-2 text-ink-700 transition hover:bg-white/70 has-[:checked]:bg-white has-[:checked]:text-ink-900 has-[:checked]:shadow-clay has-[:checked]:ring-1 has-[:checked]:ring-line-strong ${FOCUS_WITHIN}`}
                  >
                    <input
                      type="radio"
                      name={`${uid}-table`}
                      value={t.id}
                      checked={t.id === tableId}
                      onChange={() => pickTable(t.id)}
                      className="sr-only"
                    />
                    <span className="gmono text-sm font-bold">{t.id}</span>
                    <span className="text-[11px] font-semibold text-ink-500">{t.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="relative mt-4">
              {found && (
                <span aria-hidden="true" className="absolute inset-0 animate-pulse-ring rounded-full motion-reduce:hidden" />
              )}
              <button
                type="button"
                onClick={onMain}
                aria-disabled={scanning || undefined}
                className={`btn-clay w-full ${scanning ? 'cursor-wait' : ''}`}
              >
                <MainIcon className={`size-4 ${scanning ? 'animate-pulse' : ''}`} aria-hidden="true" />
                {mainLabel}
              </button>
            </div>
          </div>
        </div>

        {/* the phone: camera on top, browser underneath */}
        <div className="relative mx-auto w-full max-w-[330px] @min-[64rem]:ml-0">
          <Tilt restX={4} restY={-14} max={6} className="group/phone relative">
            <div className="transform-3d" aria-hidden={!browserOpen || undefined} inert={!browserOpen}>
              <Phone3D
                tilt={false}
                className="transform-3d"
                table={table.id}
                label={browserOpen ? `Phone browser showing the ${table.label} menu` : 'Phone browser'}
                screenClassName="h-[580px]"
              >
                {stage === 'menu' ? (
                  <MenuScreen table={table} focus={focusScreen} onBack={() => goTo('open')} />
                ) : stage === 'open' ? (
                  <WelcomeScreen table={table} focus={focusScreen} onViewMenu={() => goTo('menu')} />
                ) : (
                  <div className="size-full bg-white" />
                )}
              </Phone3D>
            </div>
            <CameraView table={table} stage={stage} visible={!browserOpen} onOpenLink={() => openLink(true)} />

            <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden transform-3d @min-[64rem]:block">
              {browserOpen && (
                <FloatCard
                  icon={Link2}
                  tint="tomato"
                  title={`Linked to ${table.label}`}
                  sub={`?table=${table.id} in the address`}
                  z={70}
                  className={`absolute top-[18%] left-[calc(100%+6px)] w-[205px] ${FLOAT_FADE}`}
                />
              )}
              <FloatCard
                icon={Smartphone}
                tint="basil"
                title="No app install"
                sub="It’s a web page"
                z={45}
                delay="-2.4s"
                className={`absolute bottom-[16%] left-[calc(100%+6px)] w-[190px] ${FLOAT_FADE}`}
              />
            </div>
          </Tilt>
        </div>
      </div>

      {/* progress + status */}
      <div className="glass mx-auto mt-12 max-w-2xl rounded-3xl px-3 py-5 sm:px-6">
        <StepTrack steps={QR_STEPS} current={stepIndex(stage)} complete={browserOpen} label="Scan progress" />
        <p aria-live="polite" className="mt-4 text-center text-sm leading-relaxed font-semibold break-words text-ink-700">
          {statusFor(stage, table)}
        </p>
      </div>

      {/* D1.4 — stated plainly */}
      <div className="clay mx-auto mt-6 flex max-w-4xl flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-5 sm:p-6">
        <IconTile icon={Smartphone} tint="basil" size="lg" />
        <div className="min-w-0 flex-1">
          <p className="t-title">No app install.</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-500">
            The menu is a web page. Any phone with a camera and a browser can open it, so guests skip the app store and the download.
          </p>
        </div>
        <ul aria-label="What guests skip" className="flex flex-wrap gap-2 sm:max-w-[16rem] sm:justify-end">
          {NO_APP.map((t) => (
            <li key={t} className="pill bg-basil-50 font-bold text-basil-700 ring-1 ring-basil-200">
              <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
              {t}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default function QrOrdering() {
  return (
    <FeatureBlock
      featureId="qr"
      title={
        <>
          Scan the table. <em className="accent">The menu opens.</em>
        </>
      }
      lead="Every table at Spice Route Kitchen has its own QR code. Point a phone camera at it and the menu opens in the browser, already linked to that table. No app install."
      points={POINTS}
      hint="Pick a table, then scan its code"
    >
      <QrDemo />
    </FeatureBlock>
  )
}
