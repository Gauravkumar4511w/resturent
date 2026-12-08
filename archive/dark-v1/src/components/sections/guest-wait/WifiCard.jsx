import { useEffect, useState } from 'react'
import { Check, Copy, Wifi } from 'lucide-react'
import { RESTAURANT } from '../../../data/menu.js'
import { copyText } from './clipboard.js'

const MESSAGES = {
  password: 'Password copied — paste it into your WiFi settings.',
  ssid: 'Network name copied.',
  error: 'Couldn’t reach the clipboard — long-press the password to copy it.',
}

/** Guest WiFi details with one-tap copy. */
export default function WifiCard({ className = '' }) {
  const { ssid, password } = RESTAURANT.wifi
  // { what, n } — `n` restarts the feedback timer on repeated taps.
  const [copied, setCopied] = useState(null)

  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(null), 2200)
    return () => clearTimeout(t)
  }, [copied])

  async function copy(what) {
    const ok = await copyText(what === 'ssid' ? ssid : password)
    setCopied({ what: ok ? what : 'error', n: Date.now() })
  }

  const passwordCopied = copied?.what === 'password'
  const ssidCopied = copied?.what === 'ssid'

  return (
    <article className={`card-cream flex h-full flex-col p-6 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-ember-500 text-char-950">
          <Wifi className="size-5" aria-hidden="true" />
        </span>
        <span className="chip chip-cream">Free for diners</span>
      </div>
      <h3 className="h-card mt-5">Guest WiFi, one tap</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-char-600">No more asking a server to spell out the password.</p>

      <dl className="mt-5 divide-y divide-char-900/10 rounded-2xl bg-white ring-1 ring-char-900/10">
        <div className="py-2.5 pr-2 pl-4">
          <dt className="font-mono text-[10px] font-semibold tracking-widest text-char-600 uppercase">Network</dt>
          <dd className="mt-0.5 flex items-center justify-between gap-2">
            <span className="mono min-w-0 text-sm font-semibold break-all">{ssid}</span>
            <button
              type="button"
              onClick={() => copy('ssid')}
              aria-label="Copy network name"
              className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-char-600 transition hover:bg-char-900/5 hover:text-char-900"
            >
              {ssidCopied ? (
                <Check className="size-4 text-herb-500" aria-hidden="true" />
              ) : (
                <Copy className="size-4" aria-hidden="true" />
              )}
            </button>
          </dd>
        </div>
        <div className="px-4 py-3">
          <dt className="font-mono text-[10px] font-semibold tracking-widest text-char-600 uppercase">Password</dt>
          <dd className="mono mt-0.5 text-sm font-semibold break-all select-all">{password}</dd>
        </div>
      </dl>

      <button
        type="button"
        onClick={() => copy('password')}
        className={`btn-dark mt-4 w-full py-3 ${passwordCopied ? 'bg-herb-500 text-char-950 hover:bg-herb-500' : ''}`}
      >
        {passwordCopied ? (
          <>
            <Check className="size-4" aria-hidden="true" /> Copied!
          </>
        ) : (
          <>
            <Copy className="size-4" aria-hidden="true" /> Copy password
          </>
        )}
      </button>
      <p aria-live="polite" className="mt-2 min-h-4 text-center text-xs text-char-600">
        {copied ? MESSAGES[copied.what] : ''}
      </p>
    </article>
  )
}
