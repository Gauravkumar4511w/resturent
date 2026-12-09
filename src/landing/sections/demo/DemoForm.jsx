// Demo-request form (P4). Inline validation with messages tied to their fields,
// focus to the first problem on submit, and a success state that says plainly
// that this is a demo and nothing was sent. The card flips in 3D between the
// form and the confirmation.

import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronDown, CircleAlert, Info, PartyPopper, RotateCcw } from 'lucide-react'
import { prefersReducedMotion } from '../../../lib/motion.js'
import { Depth, Tilt } from '../../ui/primitives.jsx'
import { fireCheer } from './cheer.js'
import { EMPTY_FORM, FIELD_ORDER, TABLE_OPTIONS, validateDemo } from './demoForm.js'

const CONTROL =
  'mt-2 block w-full rounded-2xl px-4 py-3 text-base shadow-[inset_0_2px_4px_rgb(29_25_21/0.06)] transition placeholder:text-ink-500'
// ink-400 rings keep the field edges at 3:1 against the white card (non-text contrast).
const CONTROL_OK = 'bg-canvas ring-1 ring-ink-400 hover:ring-ink-500 focus:bg-white focus:ring-2 focus:ring-tomato-500'
const CONTROL_BAD = 'bg-tomato-50/60 ring-2 ring-tomato-600 focus:bg-white'

/** Flips the card in 3D whenever `key` changes (form ⇄ confirmation). */
function useCardFlip(key) {
  const ref = useRef(null)
  const prev = useRef(key)
  useEffect(() => {
    if (prev.current === key) return
    prev.current = key
    const el = ref.current
    if (!el || typeof el.animate !== 'function' || prefersReducedMotion()) return
    const anim = el.animate(
      [
        { transform: 'perspective(1400px) rotateY(-75deg) scale(0.96)', opacity: 0 },
        { transform: 'perspective(1400px) rotateY(0deg) scale(1)', opacity: 1 },
      ],
      { duration: 700, easing: 'cubic-bezier(.2,.9,.3,1.1)' },
    )
    return () => anim.cancel()
  }, [key])
  return ref
}

export default function DemoForm() {
  const [values, setValues] = useState(EMPTY_FORM)
  const [touched, setTouched] = useState({})
  const [attempted, setAttempted] = useState(false)
  const [sent, setSent] = useState(null)
  const fieldRefs = useRef({})
  const doneRef = useRef(null)
  const focusNext = useRef(null) // 'done' | a field key — focused after the next commit
  const cardRef = useCardFlip(sent ? 'done' : 'form')

  useEffect(() => {
    const target = focusNext.current
    if (!target) return
    focusNext.current = null
    const el = target === 'done' ? doneRef.current : fieldRefs.current[target]
    el?.focus()
  })

  const errors = validateDemo(values)
  // A field's error shows after a submit attempt, or once something was typed and the field was left.
  const showError = (k) => Boolean(errors[k]) && (attempted || (touched[k] && values[k].trim() !== ''))

  const controlProps = (k) => {
    const bad = showError(k)
    return {
      id: `demo-${k}`,
      name: k,
      value: values[k],
      required: true,
      onChange: (e) => setValues((v) => ({ ...v, [k]: e.target.value })),
      onBlur: () => setTouched((t) => (t[k] ? t : { ...t, [k]: true })),
      'aria-invalid': bad || undefined,
      'aria-describedby': bad ? `demo-${k}-error` : undefined,
      ref: (el) => {
        fieldRefs.current[k] = el
      },
      bad,
      error: errors[k],
    }
  }

  const onSubmit = (e) => {
    e.preventDefault()
    const first = FIELD_ORDER.find((k) => errors[k])
    if (first) {
      if (attempted) {
        // Errors are already rendered (aria-invalid + aria-describedby), so focus now.
        fieldRefs.current[first]?.focus()
      } else {
        // Focus after the commit that renders the errors, so screen readers announce them.
        focusNext.current = first
        setAttempted(true)
      }
      return
    }
    focusNext.current = 'done'
    setSent({
      name: values.name.trim(),
      restaurant: values.restaurant.trim(),
      email: values.email.trim(),
      tables: TABLE_OPTIONS.find((o) => o.value === values.tables)?.label ?? values.tables,
    })
    fireCheer()
  }

  const reset = () => {
    focusNext.current = 'name'
    setValues(EMPTY_FORM)
    setTouched({})
    setAttempted(false)
    setSent(null)
  }

  return (
    <div className="relative">
      <p role="status" aria-live="polite" className="sr-only">
        {sent ? `Demo request for ${sent.restaurant} complete. This is a demo form, so nothing was sent.` : ''}
      </p>

      <Tilt restX={3} restY={-7} max={3}>
        <div ref={cardRef} className="clay relative p-6 shadow-clay-lg sm:p-8">
          {sent ? (
            <div className="py-2 text-center">
              <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-linear-to-b from-basil-500 to-basil-700 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_4px_0_#134a2a,0_14px_24px_-10px_rgb(35_130_74/0.6)]">
                <PartyPopper className="size-7" aria-hidden="true" />
              </span>
              <h3 ref={doneRef} tabIndex={-1} className="t-title mt-6 text-2xl">
                All set, {sent.name.split(/\s+/)[0]}. This was a demo.
              </h3>
              <p className="mx-auto mt-4 inline-flex items-center gap-2 rounded-2xl bg-saffron-50 px-4 py-2.5 text-left text-sm font-bold text-saffron-700 ring-1 ring-saffron-200">
                <Info className="size-4 shrink-0" aria-hidden="true" />
                Nothing was sent or saved. This page has no server behind it.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-ink-700">
                On a live site we&apos;d write to <strong className="font-bold break-all text-ink-900">{sent.email}</strong>{' '}
                within one working day to plan a demo for {sent.restaurant} ({sent.tables.toLowerCase()}).
              </p>
              <button type="button" onClick={reset} className="btn-clay-light btn-sm mt-7">
                <RotateCcw className="size-4" aria-hidden="true" />
                Start over
              </button>
            </div>
          ) : (
            <>
              <h3 id="demo-form-title" className="t-title text-2xl">
                Request a demo
              </h3>
              <p className="mt-1 text-sm text-ink-500">Four fields, all required. Takes under a minute.</p>

              <form noValidate onSubmit={onSubmit} aria-labelledby="demo-form-title" className="mt-6 grid gap-5 sm:grid-cols-2">
                <TextField label="Your name" autoComplete="name" {...controlProps('name')} />
                <TextField label="Restaurant name" autoComplete="organization" {...controlProps('restaurant')} />
                <TextField
                  label="Work email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="name@restaurant.com"
                  className="sm:col-span-2"
                  {...controlProps('email')}
                />
                <SelectField label="Number of tables" className="sm:col-span-2" {...controlProps('tables')} />

                <div className="grid gap-4 pt-1 sm:col-span-2">
                  <button type="submit" className="btn-clay w-full text-base">
                    Request a demo
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </button>
                  <p className="flex items-center justify-center gap-1.5 text-xs font-semibold text-ink-500">
                    <Info className="size-3.5" aria-hidden="true" />
                    Demo form: nothing is sent.
                  </p>
                </div>
              </form>
            </>
          )}
        </div>
        {/* Glass badge floating in front of the card's corner */}
        <Depth z={50} aria-hidden="true" className="pointer-events-none absolute -top-4 -right-2 sm:-right-5">
          <span className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-gmono text-[11px] font-semibold tracking-wide text-ink-700 uppercase">
            <span className="size-2 rounded-full bg-saffron-400" />
            Demo only
          </span>
        </Depth>
      </Tilt>
    </div>
  )
}

function FieldError({ id, children }) {
  return (
    <p id={id} className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-tomato-700">
      <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
      {children}
    </p>
  )
}

function TextField({ label, className = '', bad, error, ...input }) {
  return (
    <div className={className}>
      <label htmlFor={input.id} className="text-sm font-bold text-ink-900">
        {label}
      </label>
      <input type="text" {...input} className={`text-ink-900 ${CONTROL} ${bad ? CONTROL_BAD : CONTROL_OK}`} />
      {bad && <FieldError id={`${input.id}-error`}>{error}</FieldError>}
    </div>
  )
}

function SelectField({ label, className = '', bad, error, ...select }) {
  return (
    <div className={className}>
      <label htmlFor={select.id} className="text-sm font-bold text-ink-900">
        {label}
      </label>
      <div className="relative">
        <select
          {...select}
          className={`cursor-pointer appearance-none pr-11 ${CONTROL} ${select.value ? 'text-ink-900' : 'text-ink-500'} ${bad ? CONTROL_BAD : CONTROL_OK}`}
        >
          <option value="" disabled>
            Choose a range
          </option>
          {TABLE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value} className="text-ink-900">
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-4 mt-1 size-4 -translate-y-1/2 text-ink-500" aria-hidden="true" />
      </div>
      {bad && <FieldError id={`${select.id}-error`}>{error}</FieldError>}
    </div>
  )
}
