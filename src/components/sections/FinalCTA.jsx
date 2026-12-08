import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, ChevronDown, CircleAlert, Info } from 'lucide-react'
import { Reveal } from '../ui.jsx'
import { QR_PATH, QR_VIEWBOX } from './frame/qr.js'
import { DEMO_STEPS, EMPTY_FORM, FIELD_ORDER, TABLE_OPTIONS, validateDemo } from './frame/demoForm.js'

const CONTROL = 'block w-full rounded-xl bg-white px-4 py-3 text-[15px] transition placeholder:text-ink-500'
const CONTROL_OK = 'ring-1 ring-line-strong hover:ring-ink-300 focus:ring-2 focus:ring-tomato-500'
const CONTROL_BAD = 'ring-2 ring-tomato-600'

export default function FinalCTA() {
  return (
    <section id="demo" aria-labelledby="demo-title" className="section bg-white">
      <div className="container-x">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-tomato-50 px-5 py-12 ring-1 ring-tomato-100 sm:px-10 sm:py-14 lg:px-14 lg:py-16">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <div className="dot-grid absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
            <div className="absolute -top-28 -left-28 size-96 rounded-full bg-saffron-100/80 blur-3xl" />
            <div className="absolute -right-24 -bottom-40 size-[28rem] rounded-full bg-tomato-200/45 blur-3xl" />
          </div>

          <div className="grid gap-12 lg:grid-cols-[1fr_minmax(0,30rem)] lg:items-center lg:gap-16">
            <Reveal>
              <p className="eyebrow">Book a demo</p>
              <h2 id="demo-title" className="h-display mt-4">
                Put EmberTable on your tables.
              </h2>
              <p className="lead mt-5 text-ink-700">
                Tell us about your restaurant. We&apos;ll set up a demo on your own menu, with QR codes for your tables
                and the staff screens ready to try.
              </p>

              <ol className="mt-8 grid gap-5">
                {DEMO_STEPS.map((s, i) => (
                  <li key={s.title} className="flex gap-4">
                    <span className="mono grid size-8 shrink-0 place-items-center rounded-full bg-white text-sm font-bold text-tomato-700 shadow-soft ring-1 ring-tomato-200">
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-bold text-ink-900">{s.title}</p>
                      <p className="mt-0.5 text-sm leading-relaxed text-ink-700">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-10 flex items-center gap-4">
                <span
                  aria-hidden="true"
                  className="grid size-16 shrink-0 -rotate-6 place-items-center rounded-xl bg-white p-1.5 shadow-soft ring-1 ring-tomato-100"
                >
                  <svg viewBox={QR_VIEWBOX} className="size-full text-ink-900" shapeRendering="crispEdges">
                    <path d={QR_PATH} fill="currentColor" />
                  </svg>
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink-700">Want to see the guest side first?</p>
                  <a
                    href="#qr"
                    className="group mt-0.5 inline-flex items-center gap-1.5 text-sm font-bold text-tomato-700 underline decoration-tomato-300 decoration-2 underline-offset-4 hover:decoration-tomato-600"
                  >
                    Try the table QR again
                    <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <DemoForm />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}

function DemoForm() {
  const [values, setValues] = useState(EMPTY_FORM)
  const [touched, setTouched] = useState({})
  const [attempted, setAttempted] = useState(false)
  const [sent, setSent] = useState(null)
  const fieldRefs = useRef({})
  const doneRef = useRef(null)
  const focusNext = useRef(null) // 'done' | a field key — focused after the next commit

  useEffect(() => {
    const target = focusNext.current
    if (!target) return
    focusNext.current = null
    const el = target === 'done' ? doneRef.current : fieldRefs.current[target]
    el?.focus()
  })

  const errors = validateDemo(values)
  // Show a field's error after a submit attempt, or once the guest has typed and left the field.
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
    }
  }

  const onSubmit = (e) => {
    e.preventDefault()
    const first = FIELD_ORDER.find((k) => errors[k])
    if (first) {
      setAttempted(true)
      fieldRefs.current[first]?.focus()
      return
    }
    focusNext.current = 'done'
    setSent({
      name: values.name.trim(),
      restaurant: values.restaurant.trim(),
      email: values.email.trim(),
      tables: TABLE_OPTIONS.find((o) => o.value === values.tables)?.label ?? values.tables,
    })
  }

  const reset = () => {
    focusNext.current = 'name'
    setValues(EMPTY_FORM)
    setTouched({})
    setAttempted(false)
    setSent(null)
  }

  return (
    <div className="rounded-3xl bg-white p-6 shadow-lift ring-1 ring-line sm:p-8">
      <p role="status" aria-live="polite" className="sr-only">
        {sent ? `Demo request ready for ${sent.restaurant}. This is a demo form, so nothing was sent.` : ''}
      </p>

      {sent ? (
        <div className="animate-pop-in py-4 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-basil-100 text-basil-700">
            <Check className="size-7" strokeWidth={3} aria-hidden="true" />
          </span>
          <h3 ref={doneRef} tabIndex={-1} className="h-card mt-5 text-2xl">
            Thanks, {sent.name.split(/\s+/)[0]}. You&apos;re on the list.
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-ink-700">
            On a live site we&apos;d write to <strong className="font-bold break-all text-ink-900">{sent.email}</strong>{' '}
            within one working day to plan a demo for {sent.restaurant} ({sent.tables.toLowerCase()}).
          </p>
          <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-paper-2 px-3 py-1 text-xs font-semibold text-ink-700 ring-1 ring-line">
            <Info className="size-3.5" aria-hidden="true" />
            Demo form — nothing was sent.
          </p>
          <div className="mt-7">
            <button type="button" onClick={reset} className="btn-secondary">
              Send another request
            </button>
          </div>
        </div>
      ) : (
        <>
          <h3 id="demo-form-title" className="h-card text-2xl">
            Request a demo
          </h3>
          <p className="mt-1 text-sm text-ink-500">Four fields. Takes under a minute.</p>

          <form noValidate onSubmit={onSubmit} aria-labelledby="demo-form-title" className="mt-6 grid gap-5 sm:grid-cols-2">
            <TextField label="Your name" autoComplete="name" {...controlProps('name')} error={errors.name} />
            <TextField
              label="Restaurant name"
              autoComplete="organization"
              {...controlProps('restaurant')}
              error={errors.restaurant}
            />
            <TextField
              label="Work email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="name@restaurant.com"
              className="sm:col-span-2"
              {...controlProps('email')}
              error={errors.email}
            />
            <SelectField label="Number of tables" className="sm:col-span-2" {...controlProps('tables')} error={errors.tables} />

            <div className="grid gap-3 sm:col-span-2">
              <button type="submit" className="btn-primary w-full py-3.5 text-base">
                Request a demo
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
              <p className="flex items-center justify-center gap-1.5 text-xs font-semibold text-ink-500">
                <Info className="size-3.5" aria-hidden="true" />
                Demo form — nothing is sent.
              </p>
            </div>
          </form>
        </>
      )}
    </div>
  )
}

function FieldError({ id, children }) {
  return (
    <p id={id} className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-tomato-700">
      <CircleAlert className="size-3.5 shrink-0" aria-hidden="true" />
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
      <input type="text" {...input} className={`mt-2 text-ink-900 ${CONTROL} ${bad ? CONTROL_BAD : CONTROL_OK}`} />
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
      <div className="relative mt-2">
        <select
          {...select}
          className={`cursor-pointer appearance-none pr-11 ${select.value ? 'text-ink-900' : 'text-ink-500'} ${CONTROL} ${
            bad ? CONTROL_BAD : CONTROL_OK
          }`}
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
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-ink-500"
          aria-hidden="true"
        />
      </div>
      {bad && <FieldError id={`${select.id}-error`}>{error}</FieldError>}
    </div>
  )
}
