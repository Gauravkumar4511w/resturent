import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react'
import Logo from './Logo.jsx'
import { TINTS } from '../lib/tints.js'
import { FEATURES, NAV_LINKS } from '../data/features.js'

// Which top-level link to highlight for each section on the page.
const SECTION_TO_LINK = {
  features: '#features',
  qr: '#qr',
  menu: '#qr',
  customize: '#qr',
  tracking: '#tracking',
  wifi: '#tracking',
  rewards: '#tracking',
  games: '#games',
  service: '#games',
  pay: '#pay',
  receipt: '#pay',
  restaurants: '#restaurants',
}

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const toggleRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Highlight the link for the section currently in view.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(SECTION_TO_LINK[e.target.id] ?? '')
        })
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    // Sections mount in the same commit as Nav, so they exist by now.
    ;['top', 'demo', ...Object.keys(SECTION_TO_LINK)].forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      // The menu panel gets hidden, so hand focus back to the toggle instead of dropping it.
      toggleRef.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-300 ${
        scrolled || open ? 'bg-white/85 shadow-[0_1px_0_var(--color-line)] backdrop-blur-xl' : 'bg-transparent'
      }`}
    >
      <nav aria-label="Primary" className="container-x flex h-16 items-center gap-6">
        <a href="#top" aria-label="EmberTable home" className="shrink-0">
          <Logo />
        </a>

        <ul className="ml-auto hidden items-center gap-1 lg:flex">
          <li>
            <FeaturesMenu active={active === '#features'} />
          </li>
          {NAV_LINKS.filter((l) => l.href !== '#features').map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                aria-current={active === l.href ? 'true' : undefined}
                className={`rounded-full px-3.5 py-2 text-sm font-semibold transition ${
                  active === l.href ? 'bg-tomato-50 text-tomato-700' : 'text-ink-700 hover:bg-paper-2 hover:text-ink-900'
                }`}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <a href="/app" className="btn-secondary ml-auto hidden !px-4 !py-2.5 md:inline-flex lg:ml-2">
          Open the app
        </a>
        <a href="#demo" className="btn-primary ml-auto hidden !px-5 !py-2.5 sm:inline-flex md:ml-0">
          Book a demo
        </a>

        <button
          ref={toggleRef}
          type="button"
          className="ml-auto grid size-10 place-items-center rounded-full bg-white text-ink-900 ring-1 ring-line-strong sm:ml-0 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
        </button>
      </nav>

      <div id="mobile-nav" hidden={!open} className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line lg:hidden">
        <div className="container-x py-4">
          <p className="eyebrow px-2">Diner features</p>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2">
            {FEATURES.map((f) => (
              <li key={f.id}>
                <a
                  href={`#${f.id}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-2xl px-2 py-2.5 font-semibold text-ink-800 hover:bg-paper-2"
                >
                  <span className={`mono grid size-8 shrink-0 place-items-center rounded-lg text-[11px] font-bold ${TINTS[f.tint].icon}`}>
                    {f.n}
                  </span>
                  {f.title}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-3 grid gap-2 border-t border-line pt-3 sm:grid-cols-3">
            <a href="#restaurants" onClick={() => setOpen(false)} className="btn-secondary">
              For restaurants
            </a>
            <a href="/app" className="btn-secondary">
              Open the app
            </a>
            <a href="#demo" onClick={() => setOpen(false)} className="btn-primary">
              Book a demo
            </a>
          </div>
        </div>
      </div>
    </header>
  )
}

/** Desktop "Features" disclosure listing all ten diner features. */
function FeaturesMenu({ active }) {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)
  const buttonRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    const onPointer = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPointer)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  return (
    <div
      ref={wrapRef}
      className="relative"
      onBlur={(e) => {
        // Close when keyboard focus leaves the button + panel.
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="features-menu"
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-semibold transition ${
          active || open ? 'bg-tomato-50 text-tomato-700' : 'text-ink-700 hover:bg-paper-2 hover:text-ink-900'
        }`}
      >
        Features
        <ChevronDown className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      <div
        id="features-menu"
        hidden={!open}
        className="absolute top-full left-0 mt-3 w-[34rem] rounded-3xl bg-white p-3 shadow-lift ring-1 ring-line"
      >
        <ul className="grid grid-cols-2 gap-1">
          {FEATURES.map((f) => (
            <li key={f.id}>
              <a
                href={`#${f.id}`}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-2xl px-2.5 py-2 text-sm font-semibold text-ink-800 hover:bg-paper-2"
              >
                <span className={`mono grid size-8 shrink-0 place-items-center rounded-lg text-[11px] font-bold ${TINTS[f.tint].icon}`}>
                  {f.n}
                </span>
                {f.title}
              </a>
            </li>
          ))}
        </ul>
        <a
          href="#features"
          onClick={() => setOpen(false)}
          className="mt-2 flex items-center justify-between rounded-2xl bg-paper-2 px-4 py-3 text-sm font-bold text-ink-900 hover:bg-line"
        >
          See all ten at a glance
          <ArrowRight className="size-4" aria-hidden="true" />
        </a>
      </div>
    </div>
  )
}
