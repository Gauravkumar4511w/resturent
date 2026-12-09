// The guest order screen with the WiFi card built in: compact order status on
// top, then the network name and password (flip to show, one-tap copy), and
// the order below. Pure view — state lives in GuestWifi.

import { Check, Copy, Eye, EyeOff, Wifi } from 'lucide-react'
import { RESTAURANT, formatINR } from '../../../data/menu.js'
import { ORDER_ID, ORDER_ITEMS, ORDER_SUBTOTAL, TABLE } from '../../../data/table.js'
import { GuestAppBar } from '../../ui/primitives.jsx'
import { READY_AT, STAGES, clockAt } from '../tracking/tracking.js'

const { ssid, password } = RESTAURANT.wifi
const PREVIEW = ORDER_ITEMS.slice(0, 1)

/** Snapshot of the tracker, mid-cook, so the WiFi card reads as part of the order screen. */
function OrderStatusStrip() {
  return (
    <div className="rounded-2xl bg-ocean-50 p-3 ring-1 ring-ocean-100">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] font-bold tracking-wider text-ocean-700 uppercase">Order {ORDER_ID}</p>
        <p className="gmono text-[11px] font-bold text-ink-900">Ready ~{clockAt(READY_AT)}</p>
      </div>
      <div className="mt-2 flex items-center gap-1.5" aria-hidden="true">
        {STAGES.map((s, i) => (
          <span key={s.id} className={`h-1.5 flex-1 rounded-full ${i === 0 ? 'bg-ocean-500' : i === 1 ? 'bg-ocean-300' : 'bg-white'}`} />
        ))}
      </div>
      <p className="mt-2 text-xs font-bold text-ink-900">
        Cooking <span className="font-semibold text-ink-700">· about 12 min left</span>
      </p>
    </div>
  )
}

function IconButton({ label, pressed, done, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={pressed}
      className={`grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl ring-1 transition active:translate-y-px ${
        done ? 'bg-basil-50 text-basil-700 ring-basil-200' : 'bg-white text-ink-700 shadow-clay ring-line-strong hover:text-ink-900'
      }`}
    >
      {children}
    </button>
  )
}

/** Password that flips over (in 3D) from dots to the real text. */
function FlipPassword({ shown, failed }) {
  return (
    <div className="min-w-0 flex-1">
      <p className="text-[10px] font-bold tracking-wider text-ink-500 uppercase">Password</p>
      <div className="mt-0.5 [perspective:500px]">
        <div
          className={`relative h-5 transform-3d transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${
            shown ? '[transform:rotateX(180deg)]' : ''
          }`}
        >
          <span aria-hidden="true" className="gmono absolute inset-0 truncate text-[13px] leading-5 font-bold tracking-[0.2em] text-ink-900 backface-hidden">
            {'•'.repeat(password.length)}
          </span>
          <span
            aria-hidden={!shown}
            className={`gmono absolute inset-0 truncate text-[13px] leading-5 font-bold backface-hidden select-all [transform:rotateX(180deg)] ${
              failed ? 'text-tomato-700' : 'text-ink-900'
            }`}
          >
            {password}
          </span>
        </div>
      </div>
      {!shown && <span className="sr-only">Hidden</span>}
    </div>
  )
}

export default function WifiScreen({ shown, copied, failed, connected, message, onToggleShown, onCopy }) {
  return (
    <div className="relative flex h-full flex-col">
      <GuestAppBar subtitle={`${TABLE.label} · Order ${ORDER_ID}`} />
      <div className="no-scrollbar min-h-0 flex-1 space-y-3.5 overflow-y-auto px-4 pt-3.5 pb-4">
        <OrderStatusStrip />

        {/* The WiFi card */}
        <section aria-labelledby="wifi-card-title" className="rounded-3xl bg-white p-3.5 shadow-clay ring-1 ring-plum-100">
          <div className="flex items-center gap-3">
            <span
              className={`grid size-10 shrink-0 place-items-center rounded-xl transition-colors duration-500 ${
                connected ? 'bg-basil-600 text-white' : 'bg-plum-100 text-plum-700'
              }`}
            >
              <Wifi className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 id="wifi-card-title" className="text-sm font-extrabold text-ink-900">
                Free guest WiFi
              </h3>
              <p className={`text-[11px] font-semibold ${connected ? 'text-basil-700' : 'text-ink-500'}`}>
                {connected ? 'Connected on this phone' : 'Copy, then paste in WiFi settings'}
              </p>
            </div>
          </div>

          <div className="mt-3.5 space-y-2">
            <div className="flex items-center gap-2 rounded-2xl bg-canvas px-3 py-2 ring-1 ring-line">
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold tracking-wider text-ink-500 uppercase">Network</p>
                <p className="gmono truncate text-[13px] leading-5 font-bold text-ink-900 select-all">{ssid}</p>
              </div>
              <IconButton label="Copy network name" done={copied === 'ssid'} onClick={() => onCopy('ssid')}>
                {copied === 'ssid' ? <Check className="size-4" strokeWidth={3} aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
              </IconButton>
            </div>
            <div
              className={`flex items-center gap-2 rounded-2xl px-3 py-2 ring-1 transition-colors ${
                failed ? 'bg-tomato-50 ring-tomato-200' : 'bg-canvas ring-line'
              }`}
            >
              <FlipPassword shown={shown} failed={failed} />
              <IconButton label="Show password" pressed={shown} onClick={onToggleShown}>
                {shown ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
              </IconButton>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onCopy('password')}
            className={`mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-bold text-white transition active:translate-y-0.5 ${
              copied === 'password'
                ? 'bg-basil-600 shadow-[0_3px_0_#164f2e]'
                : 'bg-linear-to-b from-plum-600 to-plum-700 shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_3px_0_#3b2570] hover:from-plum-500 hover:to-plum-700'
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

          <p
            aria-live="polite"
            className={`mt-2 min-h-[30px] text-center text-[11px] leading-snug font-semibold ${failed ? 'text-tomato-700' : 'text-ink-700'}`}
          >
            {message}
          </p>
        </section>

        {/* The rest of the order screen */}
        <div>
          <div className="flex items-baseline justify-between">
            <h3 className="text-[11px] font-extrabold tracking-wider text-ink-900 uppercase">Your order</h3>
            <p className="gmono text-[11px] font-semibold text-ink-500">{ORDER_ITEMS.length} items</p>
          </div>
          <ul className="mt-1 divide-y divide-line">
            {PREVIEW.map((it) => (
              <li key={it.id} className="flex items-center gap-2.5 py-2 text-[13px]">
                <span aria-hidden="true">{it.emoji}</span>
                <span className="min-w-0 flex-1 truncate font-semibold text-ink-900">{it.name}</span>
                <span className="gmono text-ink-700">{formatINR(it.total)}</span>
              </li>
            ))}
            <li className="flex items-center justify-between py-2 text-[13px]">
              <span className="font-semibold text-ink-500">+{ORDER_ITEMS.length - PREVIEW.length} more items</span>
              <span className="gmono font-bold text-ink-900">{formatINR(ORDER_SUBTOTAL)}</span>
            </li>
          </ul>
        </div>
      </div>

      {connected && (
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex animate-pop-in items-center gap-3 rounded-2xl bg-basil-600 px-4 py-3 text-white shadow-float">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/20">
            <Check className="size-4" strokeWidth={3} aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-bold">You’re online</span>
            <span className="gmono block truncate text-[11px]">{ssid}</span>
          </span>
          <span className="ml-auto flex items-end gap-0.5" aria-hidden="true">
            <span className="h-1.5 w-1 rounded-sm bg-white/80" />
            <span className="h-2.5 w-1 rounded-sm bg-white/80" />
            <span className="h-3.5 w-1 rounded-sm bg-white/80" />
          </span>
        </div>
      )}
    </div>
  )
}
