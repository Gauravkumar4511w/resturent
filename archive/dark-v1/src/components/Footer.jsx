import Logo from './Logo.jsx'
import { NAV_LINKS } from '../data/nav.js'

const STACK = ['React / Next.js', 'Tailwind CSS', 'Node.js + Express', 'Socket.IO', 'MongoDB', 'UPI / payment gateway', 'Transactional email']

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-char-950">
      <div className="container-x grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream-200/60">
            The real-time dine-in platform that links a Guest Mobile Web App, a Staff Floor &amp; Order Console and a
            Kitchen Display System — so every table, ticket and payment stays in sync.
          </p>
          <a href="#demo" className="btn-primary mt-6">
            Book a live demo
          </a>
        </div>

        <nav aria-label="Footer">
          <p className="eyebrow">Product</p>
          <ul className="mt-4 grid gap-2.5 text-sm">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="text-cream-200/70 transition hover:text-ember-300">
                  {l.long}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="eyebrow">Built with</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {STACK.map((s) => (
              <li key={s} className="chip bg-white/[0.04] text-cream-200/80 ring-1 ring-white/10">
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/[0.06]">
        <div className="container-x flex flex-col justify-between gap-2 py-6 text-xs text-cream-300/40 sm:flex-row">
          <p>© 2026 EmberTable. “Spice Route Kitchen” and all figures on this page are demo data.</p>
          <p className="mono">embertable.app/spice-route/menu?table=T5</p>
        </div>
      </div>
    </footer>
  )
}
