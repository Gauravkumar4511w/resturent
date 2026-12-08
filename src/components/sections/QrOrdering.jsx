import { useEffect, useState } from 'react'
import { Camera, Check, MousePointerClick, RotateCcw, ScanLine, Smartphone, UtensilsCrossed } from 'lucide-react'
import { FeatureSection, PhoneFrame, TryHint } from '../ui.jsx'
import { prefersReducedMotion } from '../../lib/motion.js'
import Steps from './ordering/Steps.jsx'
import { CameraScreen, TableMenuScreen, TableTent, WelcomeScreen } from './ordering/QrScreens.jsx'
import { QR_STEPS, QR_TABLES, SCAN_MS, menuUrl, qrTableById } from './ordering/qr.js'

const POINTS = [
  {
    icon: Camera,
    title: '1. Point your camera',
    text: 'Use the phone’s normal camera on the code printed on the table tent. No scanner app.',
  },
  {
    icon: MousePointerClick,
    title: '2. Tap the link',
    text: 'The camera shows a link to the restaurant’s menu. One tap opens it in the browser.',
  },
  {
    icon: UtensilsCrossed,
    title: '3. The menu opens, linked to your table',
    text: 'The address ends in ?table=T5, so every order from that phone goes to Table 5.',
  },
]

const MAIN_ACTION = {
  idle: { label: 'Scan the code', icon: ScanLine },
  scanning: { label: 'Scanning…', icon: ScanLine },
  found: { label: 'Tap the link', icon: MousePointerClick },
  open: { label: 'Scan again', icon: RotateCcw },
  menu: { label: 'Scan again', icon: RotateCcw },
}

function statusFor(stage, table) {
  switch (stage) {
    case 'scanning':
      return `Scanning the ${table.label} code…`
    case 'found':
      return `Link found: ${menuUrl(table.id)}. Tap it to open.`
    case 'open':
      return `Opened ${menuUrl(table.id)} in the browser. You’re at ${table.label}.`
    case 'menu':
      return `Showing the menu for ${table.label}.`
    default:
      return `Camera ready. Scan the ${table.label} code.`
  }
}

function QrDemo() {
  const [tableId, setTableId] = useState('T5')
  // idle → scanning → found → open (welcome) ⇄ menu
  const [stage, setStage] = useState('idle')
  // Move focus into the phone only when the visitor acted inside it.
  const [focusScreen, setFocusScreen] = useState(false)
  const table = qrTableById[tableId]
  const scanning = stage === 'scanning'
  const browserOpen = stage === 'open' || stage === 'menu'

  useEffect(() => {
    if (stage !== 'scanning') return
    const t = setTimeout(() => setStage('found'), SCAN_MS)
    return () => clearTimeout(t)
  }, [stage, tableId])

  const scan = (id) => {
    setTableId(id)
    setFocusScreen(false)
    // Reduced motion: skip the camera animation and go straight to the result.
    setStage(prefersReducedMotion() ? 'open' : 'scanning')
  }
  const openLink = (fromPhone) => {
    setFocusScreen(fromPhone)
    setStage('open')
  }
  const onMain = () => {
    if (scanning) return
    if (stage === 'found') openLink(false)
    else scan(tableId)
  }
  const goTo = (next) => {
    setFocusScreen(true)
    setStage(next)
  }

  const { label: mainLabel, icon: MainIcon } = MAIN_ACTION[stage]
  const step = stage === 'found' ? 1 : 0

  return (
    <div className="@container">
      <div className="grid items-center gap-8 @min-[34rem]:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] @min-[34rem]:gap-5">
        {/* the table side */}
        <div className="mx-auto flex w-full max-w-[22rem] flex-col gap-5 @min-[34rem]:max-w-none">
          <TableTent table={table} />
          <button
            type="button"
            onClick={onMain}
            aria-disabled={scanning || undefined}
            className={`btn-primary w-full ${stage === 'found' ? 'animate-pulse-ring' : ''} ${scanning ? 'cursor-wait opacity-80' : ''}`}
          >
            <MainIcon className={`size-4 ${scanning ? 'animate-pulse' : ''}`} aria-hidden="true" />
            {mainLabel}
          </button>
          <div>
            <TryHint className="justify-center">One code per table</TryHint>
            <div role="group" aria-label="Choose a table tent to scan" className="mt-3 flex justify-center gap-2">
              {QR_TABLES.map((t) => {
                const on = t.id === tableId
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => scan(t.id)}
                    className={`mono cursor-pointer rounded-full px-4 py-2 text-sm font-bold transition ${
                      on ? 'bg-ink-900 text-white' : 'bg-white text-ink-700 ring-1 ring-line-strong hover:bg-paper-2'
                    }`}
                  >
                    {t.id}
                    <span className="sr-only">, {t.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* the phone: camera on top, browser underneath */}
        <div className="relative mx-auto w-full max-w-[330px]">
          <div aria-hidden={!browserOpen} inert={!browserOpen}>
            <PhoneFrame
              table={table.id}
              label={browserOpen ? `Phone browser showing the ${table.label} menu` : 'Phone browser'}
              screenClassName="h-[560px]"
            >
              {stage === 'menu' ? (
                <TableMenuScreen table={table} focus={focusScreen} onBack={() => goTo('open')} />
              ) : stage === 'open' ? (
                <WelcomeScreen table={table} focus={focusScreen} onViewMenu={() => goTo('menu')} />
              ) : (
                <div className="size-full bg-white" />
              )}
            </PhoneFrame>
          </div>
          <CameraScreen table={table} stage={stage} visible={!browserOpen} onOpenLink={() => openLink(true)} />
        </div>
      </div>

      <div className="mt-8 rounded-3xl bg-paper p-5 ring-1 ring-line @md:px-6">
        <Steps steps={QR_STEPS} current={step} complete={browserOpen} label="Scan progress" className="mx-auto max-w-md" />
        <p aria-live="polite" className="mt-4 text-center text-sm leading-relaxed break-words text-ink-700">
          {statusFor(stage, table)}
        </p>
      </div>
    </div>
  )
}

function NoAppNote() {
  return (
    <div className="mt-9 flex gap-4 rounded-3xl bg-basil-50 p-5 ring-1 ring-basil-100 sm:p-6">
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-basil-600 text-white">
        <Smartphone className="size-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="font-display text-xl font-bold text-ink-900">No app to install</p>
        <p className="mt-1 text-sm leading-relaxed text-ink-700">
          The menu is a web page. Any phone with a camera and a browser can use it, and guests skip the app store entirely.
        </p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {['No app store', 'No download', 'Works on any phone'].map((t) => (
            <li key={t} className="chip bg-white text-basil-700 ring-1 ring-basil-100">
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
    <FeatureSection
      featureId="qr"
      band="white"
      title="Scan the table. The menu opens."
      lead="Every table at Spice Route Kitchen has its own QR code. Point a phone camera at it and the menu opens in the browser, already linked to that table."
      points={POINTS}
      visual={<QrDemo />}
    >
      <NoAppNote />
    </FeatureSection>
  )
}
