// Owner sign-in: an Android-style 4-digit PIN pad. Demo PIN is shown as a hint (s.owner.pin).
import { useCallback, useEffect, useRef, useState } from 'react'
import { Delete, Lock } from 'lucide-react'
import { Screen, Pill } from '../ui/kit.jsx'
import { setDevice, resetDevice } from '../device.js'
import { navigate } from '../ui/nav.js'
import { haptic } from '../ui/hooks.js'
import { toast } from '../ui/toast.js'
import { cx } from '../ui/tints.js'
import { useStore } from '../store/store.js'
import { firstName } from './lib/owner.js'
import { HelpAction } from './ui.jsx'

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del']
const LETTERS = { 2: 'ABC', 3: 'DEF', 4: 'GHI', 5: 'JKL', 6: 'MNO', 7: 'PQRS', 8: 'TUV', 9: 'WXYZ' }

export default function Login() {
  const s = useStore()
  const [pin, setPin] = useState('')
  const [error, setError] = useState(false)
  const dotsRef = useRef(null)
  const busy = useRef(false)

  const check = useCallback(
    (code) => {
      if (code === String(s.owner.pin)) {
        haptic(20)
        setDevice({ ownerAuthed: true })
        navigate('/o/home', { replace: true })
        toast(`Welcome back, ${firstName(s.owner.name)}`, { tone: 'success' })
        return
      }
      haptic(80)
      setError(true)
      dotsRef.current?.animate?.([{ transform: 'translateX(0)' }, { transform: 'translateX(-12px)' }, { transform: 'translateX(10px)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 420, easing: 'ease-out' })
      setTimeout(() => {
        setPin('')
        busy.current = false
      }, 450)
    },
    [s.owner.pin, s.owner.name],
  )

  const press = useCallback(
    (k) => {
      if (busy.current) return
      if (k === 'del') {
        setPin(pin.slice(0, -1))
        return
      }
      if (pin.length >= 4) return
      setError(false)
      const next = pin + k
      setPin(next)
      if (next.length === 4) {
        busy.current = true
        setTimeout(() => check(next), 120)
      }
    },
    [pin, check],
  )

  useEffect(() => {
    const onKey = (e) => {
      if (/^[0-9]$/.test(e.key)) press(e.key)
      else if (e.key === 'Backspace') press('del')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [press])

  return (
    <Screen padded={false} className="flex flex-col">
      <div className="relative overflow-hidden px-6 pt-6 pb-4">
        <div className="absolute -top-24 -right-20 size-64 rounded-full bg-tomato-200/50 blur-3xl" aria-hidden="true" />
        <div className="absolute top-20 -left-24 size-56 rounded-full bg-saffron-200/60 blur-3xl" aria-hidden="true" />
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-2xl bg-linear-to-b from-tomato-500 to-tomato-700 text-xl text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_3px_0_var(--color-tomato-800)]" aria-hidden="true">
              {s.restaurant.emoji || '🔥'}
            </span>
            <div className="leading-tight">
              <p className="text-[15px] font-extrabold tracking-[-0.02em] text-ink-900">{s.restaurant.name}</p>
              <p className="text-[12px] font-semibold text-ink-500">EmberTable for restaurants</p>
            </div>
          </div>
          <HelpAction />
        </div>
        <h1 className="relative mt-8 text-[32px] leading-[1] font-extrabold tracking-[-0.04em] text-ink-900">
          Enter your <em className="accent text-tomato-700">PIN</em>
        </h1>
        <p className="relative mt-2 text-[14.5px] text-ink-500">Hi {firstName(s.owner.name)} — unlock the owner app.</p>
      </div>

      <div className="flex flex-1 flex-col items-center px-6">
        <div ref={dotsRef} className="mt-2 flex gap-4" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={cx('size-4 rounded-full transition-all duration-150', error ? 'bg-tomato-600' : i < pin.length ? 'scale-110 bg-ink-900' : 'bg-white ring-2 ring-ink-300')} />
          ))}
        </div>
        <p className="mt-3 h-5 text-[13.5px] font-semibold" aria-live="assertive" role="status">
          {error ? <span className="text-tomato-700">Wrong PIN — try again</span> : <span className="sr-only">{pin.length} of 4 digits entered</span>}
        </p>

        <div className="mt-3 grid w-full max-w-[300px] grid-cols-3 gap-x-5 gap-y-3" role="group" aria-label="PIN keypad">
          {KEYS.map((k, i) =>
            k === '' ? (
              <span key={i} />
            ) : (
              <button
                key={k}
                type="button"
                onClick={() => {
                  haptic(8)
                  press(k)
                }}
                aria-label={k === 'del' ? 'Delete last digit' : k}
                className={cx(
                  'mx-auto grid size-[72px] cursor-pointer place-items-center rounded-full transition active:scale-95',
                  k === 'del' ? 'text-ink-700 hover:bg-ink-900/[0.06]' : 'bg-white text-ink-900 shadow-clay ring-1 ring-line hover:bg-canvas-2 active:bg-canvas-3',
                )}
              >
                {k === 'del' ? (
                  <Delete className="size-6" aria-hidden="true" />
                ) : (
                  <span className="flex flex-col items-center leading-none">
                    <span className="font-gmono text-[26px] font-semibold">{k}</span>
                    <span className="mt-0.5 h-2.5 text-[9px] font-bold tracking-[0.12em] text-ink-400" aria-hidden="true">
                      {LETTERS[k] ?? ''}
                    </span>
                  </span>
                )}
              </button>
            ),
          )}
        </div>

        <div className="mt-6 flex items-center gap-2 rounded-2xl bg-saffron-50 px-4 py-2.5 ring-1 ring-saffron-200">
          <Lock className="size-4 text-saffron-700" aria-hidden="true" />
          <p className="text-[13.5px] font-semibold text-ink-800">
            Demo PIN: <span className="font-gmono font-bold tracking-[0.2em] text-ink-900">{s.owner.pin}</span>
          </p>
          <Pill tint="saffron" className="ml-1">
            Demo
          </Pill>
        </div>

        <div className="h-6 shrink-0" aria-hidden="true" />
        <button
          type="button"
          onClick={() => {
            resetDevice()
            navigate('/welcome', { replace: true })
          }}
          className="mt-auto mb-5 min-h-11 cursor-pointer rounded-full px-4 py-2 text-[14px] font-bold text-tomato-700 hover:bg-tomato-50"
        >
          I’m a diner — not the owner
        </button>
      </div>
    </Screen>
  )
}
