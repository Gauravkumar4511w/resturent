import { ArrowUp } from 'lucide-react'
import Logo from './Logo.jsx'
import { TINTS } from '../lib/tints.js'
import { FEATURES } from '../data/features.js'

const RESTAURANT_LINKS = [
  { href: '#restaurants', label: 'Staff, kitchen & manager screens' },
  { href: '#demo', label: 'Book a demo' },
]

const COMPANY_LINKS = [
  { href: '#demo', label: 'Talk to us' },
  { href: '#demo', label: 'Partner with us' },
  { href: '#demo', label: 'Press inquiries' },
]

const LINK = 'rounded-md text-sm font-semibold text-ink-700 transition hover:text-tomato-700'

export default function Footer() {
  return (
    <footer className="border-t border-line bg-paper">
      <div className="container-x py-14 md:py-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <a href="#top" aria-label="EmberTable, back to top" className="inline-block">
              <Logo />
            </a>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-700">
              Order, play and pay from the table. The diner side of dine-in, in any phone browser.
            </p>
            <a href="#demo" className="btn-ink mt-6">
              Book a demo
            </a>
          </div>

          <nav aria-label="Footer" className="grid gap-10 sm:grid-cols-[2fr_1fr_1fr] lg:col-span-8">
            <div>
              <h2 className="font-display text-sm font-bold text-ink-900">For diners</h2>
              <ul className="mt-4 grid gap-x-6 gap-y-2.5 lg:grid-cols-2">
                {FEATURES.map((f) => (
                  <li key={f.id}>
                    <a href={`#${f.id}`} className={`group inline-flex items-start gap-2 ${LINK}`}>
                      <span
                        className={`mono mt-px grid h-5 min-w-7 shrink-0 place-items-center rounded-md px-1 text-[10px] font-bold ${TINTS[f.tint].icon}`}
                      >
                        {f.n}
                      </span>
                      {f.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-display text-sm font-bold text-ink-900">For restaurants</h2>
              <ul className="mt-4 grid gap-2.5">
                {RESTAURANT_LINKS.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} className={LINK}>
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-display text-sm font-bold text-ink-900">Company</h2>
              <ul className="mt-4 grid gap-2.5">
                {COMPANY_LINKS.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} className={LINK}>
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-line pt-6 text-sm text-ink-500 md:flex-row md:items-center md:justify-between">
          <p>
            <span className="font-semibold text-ink-700">© 2026 EmberTable.</span> Demo site — restaurant, menu and
            figures are fictional.
          </p>
          <a href="#top" className={`inline-flex items-center gap-1.5 self-start md:self-auto ${LINK}`}>
            <ArrowUp className="size-4" aria-hidden="true" />
            Back to top
          </a>
        </div>
      </div>
    </footer>
  )
}
