// The order screen with the guest WiFi card built in: compact order status
// on top, then network + password with show/hide and one-tap copy.

import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Eye, EyeOff, RotateCcw, Wifi } from 'lucide-react'
import { GuestAppBar, PhoneFrame } from '../../ui.jsx'
import { copyText } from '../../../lib/clipboard.js'
import { prefersReducedMotion } from '../../../lib/motion.js'
import { RESTAURANT, formatINR } from '../../../data/menu.js'
import { ORDER_ID, ORDER_ITEMS, ORDER_SUBTOTAL, TABLE } from '../../../data/table.js'
import { READY_AT, STAGES, clockAt } from './tracking.js'

const { ssid, password } = RESTAURANT.wifi
const PREVIEW = ORDER_ITEMS.slice(0, 3)

/** Static snapshot of the tracker, mid-cook, so the WiFi card reads as part of the order screen. */
function OrderStatusStrip() {
  return (
    <div className="rounded-2xl bg-ocean-50 p-3.5 ring-1 ring-ocean-100">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] font-bold tracking-wider text-ocean-700 uppercase">Order {ORDER_ID}</p>
        <p className="mono text-[11px] font-bold text-ink-900">Ready ~{clockAt(READY_AT)}</p>
      </div>
      <div className="mt-2.5 flex items-center gap-1.5" aria-hidden="true">
        {STAGES.map((s, i) => (
          <span key={s.id} className={`h-1.5 flex-1 rounded-full ${i === 0 ? 'bg-ocean-500' : i === 1 ? 'bg-ocean-300' : 'bg-white'}`} />
        ))}
      </div>
      <p className="mt-2 text-xs font-bold text-ink-900">
        Cooking <span className="font-semibold text-ink-500">· about 15 min left</span>
      </p>
    </div>
  )
}

function CopyButton({ label, done, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg ring-1 transition ${
        done ? 'bg-basil-50 text-basil-700 ring-basil-200' : 'bg-white text-ink-700 ring-line-strong hover:bg-paper-2'
      }`}
    >
      {done ? <Check className="size-4" strokeWidth={3} aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
    </button>
  )
}

export default function WifiPhone() {
  const [shown, setShown] = useState(false)
  const [copied, setCopied] = useState(null) // 'ssid' | 'password' | null
  const [failed, setFailed] = useState(false)
  const [connected, setConnected] = useState(false)
  const [message, setMessage] = useState('')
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
      setMessage('Copy did not work on this browser. Press and hold the text above to copy it.')
      return
    }
    setFailed(false)
    setCopied(kind)
    copiedTimer.current = setTimeout(() => setCopied(null), 2200)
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
          setMessage(`Connected to ${ssid}.`)
        },
        prefersReducedMotion() ? 0 : 1400,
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
    setMessage('Demo reset.')
  }

  return (
    <div className="flex flex-col items-center gap-5">
      <PhoneFrame path="/order" label={`Order screen for ${TABLE.label} with guest WiFi details`}>
        <div className="scroll-thin h-full overflow-y-auto">
          <GuestAppBar subtitle={`${TABLE.label} · Order ${ORDER_ID}`} />
          <div className="space-y-4 px-4 pt-4 pb-24">
            <OrderStatusStrip />

            {/* WiFi card */}
            <section aria-label="Guest WiFi" className="rounded-3xl bg-white p-4 shadow-soft ring-1 ring-plum-100">
              <div className="flex items-center gap-3">
                <span
                  className={`grid size-10 shrink-0 place-items-center rounded-xl transition-colors duration-500 ${
                    connected ? 'bg-basil-600 text-white' : 'bg-plum-100 text-plum-700'
                  }`}
                >
                  <Wifi className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-ink-900">Free guest WiFi</p>
                  <p className={`text-[11px] font-semibold ${connected ? 'text-basil-700' : 'text-ink-500'}`}>
                    {connected ? 'Connected on this phone' : 'Copy, then paste in WiFi settings'}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                <div className="well flex items-center gap-2 px-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold tracking-wider text-ink-500 uppercase">Network</p>
                    <p className="mono truncate text-[13px] font-bold text-ink-900 select-all">{ssid}</p>
                  </div>
                  <CopyButton label="Copy network name" done={copied === 'ssid'} onClick={() => copy('ssid')} />
                </div>
                <div className="well flex items-center gap-2 px-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold tracking-wider text-ink-500 uppercase">Password</p>
                    <p className="mono truncate text-[13px] font-bold text-ink-900">
                      {shown ? (
                        <span className="select-all">{password}</span>
                      ) : (
                        <>
                          <span aria-hidden="true" className="tracking-[0.2em]">
                            {'•'.repeat(password.length)}
                          </span>
                          <span className="sr-only">Hidden</span>
                        </>
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShown((s) => !s)}
                    aria-pressed={shown}
                    aria-label="Show password"
                    className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg bg-white text-ink-700 ring-1 ring-line-strong transition hover:bg-paper-2"
                  >
                    {shown ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => copy('password')}
                className={`mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-bold transition active:scale-[0.98] ${
                  copied === 'password' ? 'bg-basil-600 text-white' : 'bg-plum-600 text-white hover:bg-plum-700'
                }`}
              >
                {copied === 'password' ? (
                  <>
                    <Check className="size-4" strokeWidth={3} aria-hidden="true" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="size-4" aria-hidden="true" /> Copy password
                  </>
                )}
              </button>

              <p aria-live="polite" className={`mt-2 min-h-4 text-center text-[11px] font-semibold ${failed ? 'text-tomato-700' : 'text-ink-500'}`}>
                {message}
              </p>
            </section>

            {/* The rest of the order screen */}
            <div>
              <div className="flex items-baseline justify-between">
                <p className="text-xs font-extrabold tracking-wider text-ink-900 uppercase">Your order</p>
                <p className="mono text-[11px] font-semibold text-ink-500">{ORDER_ITEMS.length} items</p>
              </div>
              <ul className="mt-1 divide-y divide-line">
                {PREVIEW.map((it) => (
                  <li key={it.id} className="flex items-center gap-2.5 py-2 text-[13px]">
                    <span aria-hidden="true">{it.emoji}</span>
                    <span className="min-w-0 flex-1 truncate font-semibold text-ink-900">{it.name}</span>
                    <span className="mono text-ink-700">{formatINR(it.total)}</span>
                  </li>
                ))}
                <li className="flex items-center justify-between py-2 text-[13px]">
                  <span className="font-semibold text-ink-500">+{ORDER_ITEMS.length - PREVIEW.length} more items</span>
                  <span className="mono font-bold text-ink-900">{formatINR(ORDER_SUBTOTAL)}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {connected && (
          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex animate-pop-in items-center gap-3 rounded-2xl bg-ink-900 px-4 py-3 text-white shadow-lift">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-basil-600">
              <Check className="size-4" strokeWidth={3} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold">You’re online</span>
              <span className="mono block truncate text-[11px]">{ssid}</span>
            </span>
            <span className="ml-auto flex items-end gap-0.5" aria-hidden="true">
              <span className="h-1.5 w-1 rounded-sm bg-basil-300" />
              <span className="h-2.5 w-1 rounded-sm bg-basil-300" />
              <span className="h-3.5 w-1 rounded-sm bg-basil-300" />
            </span>
          </div>
        )}
      </PhoneFrame>

      <button
        type="button"
        onClick={reset}
        className="btn-secondary px-4 py-2 text-xs"
      >
        <RotateCcw className="size-3.5" aria-hidden="true" />
        Reset demo
      </button>
    </div>
  )
}
