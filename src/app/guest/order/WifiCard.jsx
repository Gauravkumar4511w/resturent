import { useEffect, useId, useRef, useState } from 'react'
import { Check, Copy, Eye, EyeOff, Wifi } from 'lucide-react'
import { useStore } from '../../store/store.js'
import { copyText } from '../../../lib/clipboard.js'
import { toast } from '../../ui/toast.js'

function CopyButton({ label, done, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl ring-1 transition ${
        done ? 'bg-basil-50 text-basil-700 ring-basil-200' : 'bg-white text-ink-700 ring-line-strong hover:bg-paper-2'
      }`}
    >
      {done ? <Check className="size-4" strokeWidth={3} aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
    </button>
  )
}

/** Guest WiFi inside the order screen: network + password, show/hide, one-tap copy. */
export default function WifiCard() {
  const wifi = useStore((s) => s.restaurant.wifi)
  const headingId = useId()
  const [shown, setShown] = useState(false)
  const [copied, setCopied] = useState(null) // 'ssid' | 'password' | null
  const [failed, setFailed] = useState(false)
  const [message, setMessage] = useState('')
  const timer = useRef(0)
  const passwordRef = useRef(null)
  const ssidRef = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  if (!wifi) return null

  async function copy(kind) {
    const ok = await copyText(kind === 'ssid' ? wifi.ssid : wifi.password)
    clearTimeout(timer.current)
    if (!ok) {
      // Fallback: reveal and select the text so the guest can copy it by hand.
      setCopied(null)
      setFailed(true)
      setShown(true)
      setMessage(`Copy did not work in this browser. The ${kind === 'ssid' ? 'network name' : 'password'} is selected — press and hold it to copy.`)
      requestAnimationFrame(() => {
        const el = kind === 'ssid' ? ssidRef.current : passwordRef.current
        const sel = window.getSelection?.()
        if (el && sel) sel.selectAllChildren(el)
      })
      return
    }
    setFailed(false)
    setCopied(kind)
    timer.current = setTimeout(() => setCopied(null), 2400)
    if (kind === 'ssid') {
      setMessage('Network name copied.')
      toast('WiFi network name copied', { tone: 'success' })
    } else {
      setMessage('Password copied. Paste it in your WiFi settings.')
      toast('WiFi password copied', { tone: 'success' })
    }
  }

  return (
    <section aria-labelledby={headingId} className="card p-4">
      <div className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-plum-100 text-plum-700">
          <Wifi className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id={headingId} className="text-base font-extrabold text-ink-900">
            Free guest WiFi
          </h2>
          <p className="text-xs font-semibold text-ink-500">Copy the password, then pick the network in your WiFi settings.</p>
        </div>
      </div>

      <div className="mt-4 space-y-2.5">
        <div className="well flex items-center gap-2 px-3 py-2.5">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold tracking-wider text-ink-500 uppercase">Network</p>
            <p ref={ssidRef} className="mono truncate text-sm font-bold text-ink-900 select-all">
              {wifi.ssid}
            </p>
          </div>
          <CopyButton label="Copy network name" done={copied === 'ssid'} onClick={() => copy('ssid')} />
        </div>
        <div className="well flex items-center gap-2 px-3 py-2.5">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold tracking-wider text-ink-500 uppercase">Password</p>
            <p className="mono truncate text-sm font-bold text-ink-900">
              {shown ? (
                <span ref={passwordRef} className="select-all">
                  {wifi.password}
                </span>
              ) : (
                <>
                  <span aria-hidden="true" className="tracking-[0.2em]">
                    {'•'.repeat(wifi.password.length)}
                  </span>
                  <span className="sr-only">Hidden</span>
                </>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShown((v) => !v)}
            aria-pressed={shown}
            aria-label="Show password"
            className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl bg-white text-ink-700 ring-1 ring-line-strong transition hover:bg-paper-2"
          >
            {shown ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => copy('password')}
        className={`mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-bold text-white transition active:scale-[0.98] ${
          copied === 'password' ? 'bg-basil-600' : 'bg-plum-600 hover:bg-plum-700'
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

      <p aria-live="polite" className={`mt-2 min-h-4 text-center text-xs font-semibold ${failed ? 'text-tomato-700' : 'text-basil-700'}`}>
        {message}
      </p>
    </section>
  )
}
