import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import Logo from './Logo.jsx'
import { NAV_LINKS } from '../data/nav.js'

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Highlight the section currently in view.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const ids = NAV_LINKS.map((l) => l.href.slice(1))
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive('#' + e.target.id)
        })
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open ? 'border-b border-white/[0.06] bg-char-950/85 backdrop-blur-xl' : 'bg-transparent'
      }`}
    >
      <nav aria-label="Primary" className="container-x flex h-16 items-center gap-6">
        <a href="#top" aria-label="EmberTable home" className="shrink-0">
          <Logo />
        </a>

        <ul className="ml-auto hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                title={l.long}
                aria-current={active === l.href ? 'true' : undefined}
                className={`rounded-full px-3 py-1.5 text-sm font-semibold transition ${
                  active === l.href ? 'bg-ember-500/15 text-ember-300' : 'text-cream-200/70 hover:text-cream-50'
                }`}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <a href="#demo" className="btn-primary ml-auto hidden !px-5 !py-2.5 sm:inline-flex lg:ml-2">
          Book a demo
        </a>

        <button
          type="button"
          className="ml-auto grid size-10 place-items-center rounded-full text-cream-50 ring-1 ring-cream-50/15 sm:ml-0 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
        </button>
      </nav>

      <div id="mobile-nav" hidden={!open} className="border-t border-white/[0.06] lg:hidden">
          <ul className="container-x grid gap-1 py-4 sm:grid-cols-2">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between rounded-2xl px-4 py-3 font-semibold text-cream-100 hover:bg-white/5"
                >
                  {l.long}
                  <span className="mono text-xs text-cream-300/40">{l.href}</span>
                </a>
              </li>
            ))}
            <li className="pt-2 sm:col-span-2">
              <a href="#demo" onClick={() => setOpen(false)} className="btn-primary w-full">
                Book a live demo
              </a>
            </li>
          </ul>
      </div>
    </header>
  )
}
