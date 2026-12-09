// 05 · Guest WiFi access (D5.1 network + password on the order screen,
// D5.2 one-tap copy with confirmation). The order screen sits on a 3D phone;
// copying lifts a glass "Copied" card out of the phone toward the viewer, and
// the password flips over to show itself. If the clipboard is blocked the
// password is revealed with a "press and hold to copy" fallback.

import { useEffect, useRef, useState } from 'react'
import { Check, Copy, EyeOff, MessageCircleOff, RotateCcw, Wifi } from 'lucide-react'
import { RESTAURANT } from '../../../data/menu.js'
import { ORDER_ID, TABLE } from '../../../data/table.js'
import { copyText } from '../../../lib/clipboard.js'
import { prefersReducedMotion } from '../../../lib/motion.js'
import { FeatureBlock, FloatCard, Phone3D, Tilt } from '../../ui/primitives.jsx'
import WifiScreen from './WifiScreen.jsx'

const { ssid, password } = RESTAURANT.wifi

const POINTS = [
  {
    icon: Wifi,
    title: 'On the screen you already have open',
    text: 'The network name and password sit on your order screen, right under your food status.',
  },
  {
    icon: Copy,
    title: 'One tap to copy',
    text: 'Copy the password, paste it in your WiFi settings, and you are online.',
  },
  {
    icon: EyeOff,
    title: 'Hidden until you want it',
    text: 'The password stays masked until you tap Show, so it is not on display for the room.',
  },
  {
    icon: MessageCircleOff,
    title: 'No asking, no hunting',
    text: 'No waving at the waiter, no tent card under the salt shaker. And if copy is blocked, it shows the password to type in.',
  },
]

/** Glass card that pops out of the phone toward you when something is copied. Decorative. */
function CopiedPop({ pop }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!pop.n || !el || typeof el.animate !== 'function') return
    const still = prefersReducedMotion()
    const rest = 'translate3d(0, 0, 0) rotateX(0deg) scale(0.86)'
    const out = 'translate3d(0, -34px, 130px) rotateX(-10deg) scale(1)'
    const anim = el.animate(
      still
        ? [
            { opacity: 0, transform: out },
            { opacity: 1, transform: out, offset: 0.05 },
            { opacity: 1, transform: out, offset: 0.9 },
            { opacity: 0, transform: out },
          ]
        : [
            { opacity: 0, transform: rest },
            { opacity: 1, transform: out, offset: 0.16, easing: 'ease-in-out' },
            { opacity: 1, transform: 'translate3d(0, -40px, 130px) rotateX(-10deg) scale(1)', offset: 0.82, easing: 'ease-in' },
            { opacity: 0, transform: rest },
          ],
      { duration: 2600, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' },
    )
    return () => anim.cancel()
  }, [pop])

  const isPassword = pop.kind === 'password'
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-5 top-[41%] transform-3d">
      <div ref={ref} className="glass flex items-center gap-3 rounded-2xl p-3 pr-4 opacity-0">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-basil-600 text-white shadow-[0_3px_0_#164f2e]">
          <Check className="size-5" strokeWidth={3} />
        </span>
        <span className="min-w-0">
          <span className="block text-[13px] leading-tight font-extrabold text-ink-900">{isPassword ? 'Password copied' : 'Network name copied'}</span>
          <span className="gmono mt-0.5 block truncate text-xs font-bold text-plum-700">{isPassword ? password : ssid}</span>
        </span>
      </div>
    </div>
  )
}

function Demo() {
  const [shown, setShown] = useState(false)
  const [copied, setCopied] = useState(null) // 'ssid' | 'password' | null
  const [failed, setFailed] = useState(false)
  const [connected, setConnected] = useState(false)
  const [message, setMessage] = useState('')
  const [pop, setPop] = useState({ kind: 'password', n: 0 })
  const copiedTimer = useRef(0)
  const connectTimer = useRef(0)

  useEffect(
    () => () => {
      clearTimeout(copiedTimer.current)
      clearTimeout(connectTimer.current)
    },
    [],
  )

  async function copy(kind) {
    const ok = await copyText(kind === 'ssid' ? ssid : password)
    clearTimeout(copiedTimer.current)
    if (!ok) {
      setCopied(null)
      setFailed(true)
      setShown(true)
      setMessage(
        kind === 'ssid'
          ? 'Copy did not work in this browser. Press and hold the network name to copy it.'
          : 'Copy did not work in this browser. The password is shown above: press and hold it to copy.',
      )
      return
    }
    setFailed(false)
    setCopied(kind)
    setPop((p) => ({ kind, n: p.n + 1 }))
    copiedTimer.current = setTimeout(() => setCopied(null), 2400)
    if (kind === 'ssid') {
      setMessage('Network name copied.')
      return
    }
    setMessage('Password copied. Paste it in your WiFi settings.')
    if (!connected) {
      clearTimeout(connectTimer.current)
      connectTimer.current = setTimeout(
        () => {
          setConnected(true)
          setMessage(`Password copied. Connected to ${ssid}.`)
        },
        prefersReducedMotion() ? 600 : 1800,
      )
    }
  }

  function reset() {
    clearTimeout(copiedTimer.current)
    clearTimeout(connectTimer.current)
    setShown(false)
    setCopied(null)
    setFailed(false)
    setConnected(false)
    setPop((p) => ({ ...p, n: 0 }))
    setMessage('Demo reset.')
  }

  return (
    <div className="relative mx-auto w-full max-w-[330px] xl:mr-0">
      <Tilt restX={5} restY={12} max={6}>
        <Phone3D tilt={false} className="transform-3d" path="/order" screenClassName="h-[660px]" label={`Order screen for ${TABLE.label}, order ${ORDER_ID}, with the guest WiFi details`}>
          <WifiScreen
            shown={shown}
            copied={copied}
            failed={failed}
            connected={connected}
            message={message}
            onToggleShown={() => setShown((s) => !s)}
            onCopy={copy}
          />
        </Phone3D>
        <CopiedPop pop={pop} />
        {/* Beside the phone (left), only where the stage has room: single column from 900px, or xl (the phone
            then sits at the right of the stage). Offset so they never cover the screen at rest. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden transform-3d min-[900px]:block lg:hidden xl:block">
          <FloatCard icon={Wifi} tint="plum" title="Free guest WiFi" sub={ssid} z={60} className="absolute top-28 right-[calc(100%+12px)] w-[164px]" />
          <FloatCard
            icon={connected ? Check : MessageCircleOff}
            tint={connected ? 'basil' : 'tomato'}
            title={connected ? 'You’re online' : 'No need to ask'}
            sub={connected ? 'Connected in two taps' : 'It’s on your order screen'}
            z={40}
            delay="-2.8s"
            className="absolute right-[calc(100%+12px)] bottom-40 w-[164px]"
          />
        </div>
      </Tilt>

      <div className="mt-8 flex justify-center">
        <button type="button" onClick={reset} className="btn-clay-light btn-sm">
          <RotateCcw className="size-4" aria-hidden="true" />
          Reset demo
        </button>
      </div>
    </div>
  )
}

export default function GuestWifi() {
  return (
    <FeatureBlock
      featureId="wifi"
      layout="split"
      reverse
      title={
        <>
          The WiFi password, <em className="accent">already on your screen.</em>
        </>
      }
      lead={`${RESTAURANT.name} shows the network name and password on the order screen, so you can get online without asking anyone.`}
      points={POINTS}
      hint="Try it: copy the password, or tap the eye to show it"
    >
      <Demo />
    </FeatureBlock>
  )
}
