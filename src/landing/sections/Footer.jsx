import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { FEATURES } from '../../data/features.js'
import { ACTS } from '../data/acts.js'
import Logo3 from '../ui/Logo3.jsx'

const RESTAURANT_LINKS = [
  { href: '#restaurants', label: 'Staff, kitchen & manager screens' },
  { href: '/app', label: 'Open the live app', external: true },
  { href: '/android', label: 'EmberTable for Android', external: true },
  { href: '#demo', label: 'Book a demo' },
]

const COMPANY_LINKS = [
  { href: '#demo', label: 'Talk to us' },
  { href: '#demo', label: 'Partner with us' },
  { href: '#demo', label: 'Press inquiries' },
]

const LINK = 'inline-flex items-center gap-1 rounded-md text-sm font-semibold text-ink-700 transition hover:text-tomato-700'

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-canvas-2/60">
      <div className="wrap pt-16 pb-10">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <a href="#top" aria-label="EmberTable, back to top" className="inline-block rounded-xl">
              <Logo3 />
            </a>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-700">
              Order, play and pay from the table. The diner side of dine-in, in any phone browser.
            </p>
            <a href="#demo" className="btn-clay-ink btn-sm mt-6">
              Book a demo
            </a>
          </div>

          <nav aria-label="Footer" className="grid gap-10 sm:grid-cols-[2fr_1fr_1fr] lg:col-span-8">
            <div>
              <h2 className="text-sm font-bold text-ink-900">For diners</h2>
              <ul className="mt-4 grid gap-x-6 gap-y-2.5 lg:grid-cols-2">
                {FEATURES.map((f) => (
                  <li key={f.id}>
                    <a href={`#${f.id}`} className={LINK}>
                      <span className="gmono mr-1 text-xs text-ink-500">{f.n}</span>
                      {f.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-sm font-bold text-ink-900">For restaurants</h2>
              <ul className="mt-4 grid gap-2.5">
                {RESTAURANT_LINKS.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} className={LINK}>
                      {l.label}
                      {l.external && <ArrowUpRight className="size-3.5" aria-hidden="true" />}
                    </a>
                  </li>
                ))}
              </ul>
              <h2 className="mt-8 text-sm font-bold text-ink-900">The dinner</h2>
              <ul className="mt-4 grid gap-2.5">
                {ACTS.map((a) => (
                  <li key={a.id}>
                    <a href={`#${a.id}`} className={LINK}>
                      Act {a.numeral} · {a.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-sm font-bold text-ink-900">Company</h2>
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

        {/* Giant extruded wordmark */}
        <p
          aria-hidden="true"
          className="text-3d mt-16 text-center font-geist text-[clamp(3.25rem,15.5vw,13.5rem)] leading-[0.8] font-black tracking-[-0.06em] text-tomato-100 select-none"
          style={{ '--d1': '#ffd2c2', '--d2': '#ffc0aa', '--d3': '#f8a98d' }}
        >
          EmberTable
        </p>

        <div className="mt-10 flex flex-col gap-4 border-t border-line pt-6 text-xs text-ink-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 EmberTable. Restaurant names, menus and figures on this page are fictional demo data.</p>
          <a href="#top" className="inline-flex items-center gap-1.5 self-start rounded-full font-semibold text-ink-700 hover:text-tomato-700 sm:self-auto">
            Back to top
            <ArrowUp className="size-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  )
}
