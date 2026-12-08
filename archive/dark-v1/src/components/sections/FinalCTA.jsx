import { useEffect, useId, useRef, useState } from 'react'
import {
  ArrowRight,
  CalendarCheck,
  Check,
  ChefHat,
  CircleAlert,
  CircleCheckBig,
  CircleHelp,
  CreditCard,
  Flame,
  Lock,
  Plus,
  QrCode,
  RotateCcw,
  UtensilsCrossed,
} from 'lucide-react'
import { LiveDot, Reveal, SectionHeader } from '../ui.jsx'

/* ------------------------------------------------------------------
   Content
------------------------------------------------------------------- */

const STEPS = [
  { Icon: QrCode, label: 'Scan', note: 'QR → ?table=T5' },
  { Icon: UtensilsCrossed, label: 'Order', note: 'Browser menu' },
  { Icon: ChefHat, label: 'Cook', note: 'KDS by station' },
  { Icon: CreditCard, label: 'Pay', note: 'UPI · card · cash' },
]

const PROMISES = ['No app download', 'Runs on any browser, tablet or TV', 'Email receipts & live revenue built in']

const Code = ({ children }) => (
  <code className="rounded bg-char-950/70 px-1.5 py-0.5 font-mono text-[0.9em] text-ember-300 ring-1 ring-white/[0.06] [overflow-wrap:anywhere]">
    {children}
  </code>
)

const FAQS = [
  {
    q: 'Do guests need to download an app?',
    a: (
      <>
        No. Scanning the table QR opens EmberTable as a regular website in the phone’s browser — menu, ordering, table
        games, help requests and checkout all happen there. Nothing to install from an app store.
      </>
    ),
  },
  {
    q: 'How does a QR code know which table I’m at?',
    a: (
      <>
        Each table’s QR encodes its own URL, like <Code>embertable.app/spice-route/menu?table=T5</Code>. The guest app
        reads the{' '}
        <Code>table</Code> parameter and joins that table’s live room, so every order and request is tagged T5
        automatically — no table number to type.
      </>
    ),
  },
  {
    q: 'Which payment methods are supported?',
    a: (
      <>
        Cash, Card, Bank Transfer, Apple Pay and Google Pay/UPI. Card, Apple Pay, Google Pay/UPI and Bank Transfer go
        through one payment gateway, and cash is confirmed by staff at the table. Guests can split the itemized bill and
        pick a tip preset before paying.
      </>
    ),
  },
  {
    q: 'What happens if the Wi-Fi drops?',
    a: (
      <>
        Socket.IO reconnects automatically as soon as the connection is back, and each screen re-syncs its orders,
        stages and alerts from the server, with MongoDB as the source of truth. Orders already placed are safe — the
        screen simply catches up.
      </>
    ),
  },
  {
    q: 'What hardware does the kitchen need?',
    a: (
      <>
        Just a device with a modern browser. A tablet or a wall-mounted TV works well for the Kitchen Display System,
        and staff can run the floor console on any tablet, laptop or phone. No proprietary terminals.
      </>
    ),
  },
  {
    q: 'Do guests get receipts?',
    a: (
      <>
        Yes. When the bill is paid, an itemized digital receipt is emailed to the guest automatically through a
        transactional email service.
      </>
    ),
  },
  {
    q: 'Can managers see revenue live?',
    a: (
      <>
        Yes. The manager ops view shows live table occupancy, total order counts and today’s revenue. Order counts tick
        up with every <Code>order:placed</Code> and revenue with every <Code>payment:done</Code> — no waiting for an
        end-of-day report.
      </>
    ),
  },
]

/* ------------------------------------------------------------------
   Section
------------------------------------------------------------------- */

/** Bottom call to action (L2): headline, CTAs, demo-request form and FAQ. */
export default function FinalCTA() {
  const formCardRef = useRef(null)

  // "Book a live demo" scrolls to the form and puts focus in its first field.
  const goToForm = (e) => {
    const card = formCardRef.current
    if (!card) return
    e.preventDefault()
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
    card.querySelector('input, [data-focus-target]')?.focus({ preventScroll: true })
  }

  return (
    <section id="demo" aria-labelledby="demo-title" className="section overflow-clip bg-char-950">
      {/* backdrop */}
      <div aria-hidden="true" className="ember-glow pointer-events-none absolute inset-0" />
      <div
        aria-hidden="true"
        className="grid-lines pointer-events-none absolute inset-0 [mask-image:radial-gradient(75%_60%_at_50%_25%,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-ember-500/50 to-transparent"
      />

      <div className="container-x relative">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* ---------- Pitch ---------- */}
          <div className="lg:col-span-7">
            <SectionHeader
              eyebrow="Ready when you are"
              icon={Flame}
              className="[&_h2]:xl:text-7xl"
              title={
                <span id="demo-title">
                  Scan. Order. Cook. Pay. <span className="text-ember-400">All in sync.</span>
                </span>
              }
              lead="Give every table a QR that opens your menu in the browser — no app download — and keep guests, floor staff, kitchen and managers on the same live screen from the first order to the emailed receipt."
            />

            <Reveal delay={100} className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href="#demo-form" onClick={goToForm} className="btn-primary px-7 py-3.5 text-[15px]">
                <CalendarCheck className="size-4" aria-hidden="true" />
                Book a live demo
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
              <a href="#guest" className="btn-ghost px-7 py-3.5 text-[15px]">
                <RotateCcw className="size-4" aria-hidden="true" />
                Replay the T5 demo
              </a>
            </Reveal>

            <Reveal as="ul" delay={160} className="mt-6 flex flex-wrap gap-x-5 gap-y-2" aria-label="What you get">
              {PROMISES.map((p) => (
                <li key={p} className="flex items-center gap-2 text-sm text-cream-200/80">
                  <Check className="size-4 shrink-0 text-herb-400" aria-hidden="true" />
                  {p}
                </li>
              ))}
            </Reveal>

            {/* Scan → Order → Cook → Pay recap */}
            <Reveal delay={220} className="mt-10">
              <div className="relative rounded-3xl bg-char-850/70 p-4 ring-1 ring-white/[0.06] backdrop-blur-sm sm:p-5">
                <span
                  aria-hidden="true"
                  className="absolute top-12 right-[14%] left-[14%] hidden h-px bg-linear-to-r from-ember-500/0 via-ember-500/60 to-ember-500/0 sm:block"
                />
                <ol className="relative grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-4" aria-label="One dinner, end to end">
                  {STEPS.map(({ Icon, label, note }, i) => (
                    <li key={label} className="flex flex-col items-center text-center">
                      <span className="relative grid size-14 place-items-center rounded-2xl bg-char-900 text-ember-400 shadow-[0_10px_30px_-12px_rgb(226_105_30/0.6)] ring-1 ring-ember-500/30">
                        <Icon className="size-6" aria-hidden="true" />
                        <span
                          aria-hidden="true"
                          className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-ember-500 font-mono text-[10px] font-bold text-char-950"
                        >
                          {i + 1}
                        </span>
                      </span>
                      <span className="mt-3 font-display text-lg font-semibold text-cream-50">{label}</span>
                      <span className="mt-0.5 font-mono text-[11px] text-cream-300/70">{note}</span>
                    </li>
                  ))}
                </ol>
                <div className="mt-5 flex justify-center border-t border-white/[0.06] pt-4 text-center">
                  <LiveDot label="Every screen, one live state" />
                </div>
              </div>
            </Reveal>
          </div>

          {/* ---------- Form ---------- */}
          <Reveal delay={120} className="lg:col-span-5">
            <div id="demo-form" ref={formCardRef} className="scroll-mt-24">
              <DemoForm />
            </div>
          </Reveal>
        </div>

        <FAQ onAsk={goToForm} />
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------
   Demo-request form — demo only: validates locally, never sends data.
------------------------------------------------------------------- */

const EMPTY = { name: '', restaurant: '', email: '', tables: '' }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const FIELDS = [
  { key: 'name', label: 'Your name', type: 'text', autoComplete: 'name', placeholder: 'Full name' },
  {
    key: 'restaurant',
    label: 'Restaurant',
    type: 'text',
    autoComplete: 'organization',
    placeholder: 'Spice Route Kitchen',
  },
  {
    key: 'email',
    label: 'Work email',
    type: 'email',
    autoComplete: 'email',
    inputMode: 'email',
    placeholder: 'you@restaurant.com',
  },
  {
    key: 'tables',
    label: 'Number of tables',
    type: 'number',
    inputMode: 'numeric',
    min: 1,
    max: 500,
    step: 1,
    placeholder: 'e.g. 24',
  },
]

function validate(v) {
  const e = {}
  if (!v.name.trim()) e.name = 'Please enter your name.'
  if (!v.restaurant.trim()) e.restaurant = 'Please enter your restaurant’s name.'
  if (!v.email.trim()) e.email = 'Please enter your email.'
  else if (!EMAIL_RE.test(v.email.trim())) e.email = 'That email doesn’t look right — try name@restaurant.com.'
  const n = Number(v.tables)
  if (!String(v.tables).trim()) e.tables = 'How many tables?'
  else if (!Number.isInteger(n) || n < 1 || n > 500) e.tables = 'Enter a whole number, 1–500.'
  return e
}

function DemoForm() {
  const uid = useId()
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [tried, setTried] = useState(false)
  const [sent, setSent] = useState(null)
  const fieldRefs = useRef({})
  const thanksRef = useRef(null)
  const editing = useRef(false)

  // Move focus to the thank-you heading on success, and back to the form on "Edit details".
  useEffect(() => {
    if (sent) thanksRef.current?.focus()
    else if (editing.current) {
      editing.current = false
      fieldRefs.current.name?.focus()
    }
  }, [sent])

  const update = (key) => (e) => {
    const next = { ...values, [key]: e.target.value }
    setValues(next)
    if (tried) setErrors(validate(next))
  }

  const onSubmit = (e) => {
    e.preventDefault() // demo only — nothing leaves the page
    const errs = validate(values)
    setTried(true)
    setErrors(errs)
    const firstInvalid = FIELDS.find((f) => errs[f.key])
    if (firstInvalid) {
      fieldRefs.current[firstInvalid.key]?.focus()
      return
    }
    setSent({
      name: values.name.trim(),
      restaurant: values.restaurant.trim(),
      email: values.email.trim(),
      tables: Number(values.tables),
    })
  }

  const edit = () => {
    editing.current = true
    setSent(null)
  }

  const errorCount = Object.keys(errors).length

  return (
    <div className="card-cream relative overflow-hidden p-6 sm:p-8">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-ember-500/15 blur-3xl"
      />

      {sent ? (
        <div className="relative">
          <span className="grid size-14 place-items-center rounded-2xl bg-herb-500 text-cream-50 shadow-[0_12px_30px_-12px_var(--color-herb-500)]">
            <CircleCheckBig className="size-7" aria-hidden="true" />
          </span>
          <h3
            ref={thanksRef}
            tabIndex={-1}
            data-focus-target
            className="mt-5 font-display text-2xl leading-tight font-semibold tracking-tight text-char-900 outline-none sm:text-3xl"
          >
            Thanks, {sent.name.split(/\s+/)[0]} — your demo request is ready.
          </h3>
          <p className="mt-3 leading-relaxed text-char-600">
            In the live product, this would book a walkthrough for{' '}
            <strong className="font-semibold text-char-900">{sent.restaurant}</strong> ({sent.tables}{' '}
            {sent.tables === 1 ? 'table' : 'tables'}) and confirm it by email to{' '}
            <strong className="font-semibold break-all text-char-900">{sent.email}</strong>.
          </p>
          <p className="mt-5 flex items-start gap-2 rounded-xl bg-char-900/[0.05] px-3.5 py-3 text-xs leading-relaxed text-char-600 ring-1 ring-char-900/10">
            <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            This landing page is a demo, so nothing was sent or stored — your details never left your browser.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <a href="#guest" className="btn-primary">
              <RotateCcw className="size-4" aria-hidden="true" />
              Replay the T5 demo
            </a>
            <button type="button" onClick={edit} className="btn-dark px-6 py-3">
              Edit details
            </button>
          </div>
        </div>
      ) : (
        <form noValidate onSubmit={onSubmit} aria-labelledby={`${uid}-title`} className="relative">
          <p className="font-mono text-[11px] font-semibold tracking-[0.2em] text-ember-700 uppercase">Book a live demo</p>
          <h3 id={`${uid}-title`} className="mt-2 font-display text-2xl leading-tight font-semibold tracking-tight text-char-900 sm:text-3xl">
            See EmberTable on your floor
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-char-600">
            We’ll run a full service at table T5 — QR scan to emailed receipt — on the screens your team already uses.
          </p>
          <p className="mt-4 text-xs text-char-500">All fields are required.</p>

          {tried && errorCount > 0 && (
            <p className="mt-4 flex items-center gap-2 rounded-xl bg-chili-500/10 px-3.5 py-2.5 text-sm font-semibold text-chili-700 ring-1 ring-chili-500/25">
              <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
              {errorCount === 1 ? 'One field needs a fix.' : `${errorCount} fields need a fix.`}
            </p>
          )}

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {FIELDS.map((f) => {
              const id = `${uid}-${f.key}`
              const errId = `${id}-error`
              const err = errors[f.key]
              return (
                <div key={f.key}>
                  <label htmlFor={id} className="block text-sm font-semibold text-char-800">
                    {f.label}
                    <span aria-hidden="true" className="ml-0.5 text-ember-700">
                      *
                    </span>
                  </label>
                  <input
                    ref={(el) => {
                      fieldRefs.current[f.key] = el
                    }}
                    id={id}
                    name={f.key}
                    type={f.type}
                    inputMode={f.inputMode}
                    autoComplete={f.autoComplete}
                    min={f.min}
                    max={f.max}
                    step={f.step}
                    placeholder={f.placeholder}
                    value={values[f.key]}
                    onChange={update(f.key)}
                    required
                    aria-invalid={err ? true : undefined}
                    aria-describedby={err ? errId : undefined}
                    className={`mt-1.5 block w-full min-w-0 rounded-xl bg-cream-50 px-4 py-3 text-[15px] text-char-900 ring-1 transition outline-none ring-inset placeholder:text-char-500/70 focus:ring-2 focus:ring-ember-500 ${
                      err ? 'ring-2 ring-chili-500' : 'ring-char-900/15 hover:ring-char-900/30'
                    }`}
                  />
                  {err && (
                    <p id={errId} className="mt-1.5 flex items-start gap-1.5 text-xs leading-snug font-semibold text-chili-700">
                      <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden="true" />
                      {err}
                    </p>
                  )}
                </div>
              )
            })}
          </div>

          <button type="submit" className="btn-primary mt-6 w-full py-3.5 text-[15px]">
            Request my demo
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-char-500">
            <Lock className="size-3.5 shrink-0" aria-hidden="true" />
            Demo form — nothing is sent or stored.
          </p>
        </form>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------
   FAQ — native <details>/<summary>, keyboard accessible by default.
------------------------------------------------------------------- */

function FAQ({ onAsk }) {
  return (
    <div className="mt-20 grid gap-10 md:mt-28 lg:grid-cols-12 lg:gap-14">
      <Reveal className="lg:col-span-4">
        <p className="eyebrow">
          <CircleHelp className="size-4" aria-hidden="true" />
          FAQ
        </p>
        <h3 className="mt-4 font-display text-3xl leading-tight font-semibold tracking-tight text-cream-50 sm:text-4xl">
          Questions, answered.
        </h3>
        <p className="mt-4 leading-relaxed text-cream-200/70">
          Short answers for owners, floor managers and whoever sets up the tablets.
        </p>
        <a
          href="#demo-form"
          onClick={onAsk}
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-ember-300 transition hover:text-ember-200"
        >
          Ask the rest in a live demo
          <ArrowRight className="size-4" aria-hidden="true" />
        </a>
      </Reveal>

      <Reveal delay={100} className="space-y-3 lg:col-span-8">
        {FAQS.map(({ q, a }, i) => (
          <details
            key={q}
            open={i === 0}
            className="group rounded-2xl bg-char-850 ring-1 ring-white/[0.06] transition-colors open:bg-char-800 open:ring-ember-500/30"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left text-[15px] font-semibold text-cream-50 transition-colors hover:text-ember-200 sm:px-6 sm:py-5 sm:text-base [&::-webkit-details-marker]:hidden">
              <span>{q}</span>
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-full bg-ember-500/12 text-ember-400 ring-1 ring-ember-500/25 transition duration-300 group-open:rotate-45 group-open:bg-ember-500 group-open:text-char-950"
              >
                <Plus className="size-4" />
              </span>
            </summary>
            <div className="px-5 pb-5 text-[15px] leading-relaxed text-cream-200/75 sm:px-6 sm:pb-6">
              <p>{a}</p>
            </div>
          </details>
        ))}
      </Reveal>
    </div>
  )
}
