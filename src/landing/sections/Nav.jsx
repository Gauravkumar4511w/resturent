import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react'
import { FEATURES, NAV_LINKS } from '../../data/features.js'
import { ACTS } from '../data/acts.js'
import Logo3 from '../ui/Logo3.jsx'
import { IconTile } from '../ui/primitives.jsx'

// Which top-level link to highlight for each section on the page.
const SECTION_TO_LINK = {
  features: '#features',
  'act-order': '#act-order',
  qr: '#act-order',
  menu: '#act-order',
  customize: '#act-order',
  'act-wait': '#act-wait',
  tracking: '#act-wait',
  wifi: '#act-wait',
  rewards: '#act-wait',
  games: '#act-wait',
  'act-settle': '#act-settle',
  service: '#act-settle',
  pay: '#act-settle',
  receipt: '#act-settle',
  restaurants: '#restaurants',
}

/** Floating glass pill nav with a scroll-progress line; full section list on mobile. */
export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const toggleRef = useRef(null)
  const barRef = useRef(null)

  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        setScrolled(window.scrollY > 16)
        const max = document.documentElement.scrollHeight - window.innerHeight
        if (barRef.current) barRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  // Highlight the link for the section currently in the middle of the viewport.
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
      toggleRef.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  // The mobile menu only exists below lg: close it if the window grows past that.
  useEffect(() => {
    const mq = window.matchMedia?.('(min-width: 64rem)')
    if (!mq) return
    const onChange = (e) => e.matches && setOpen(false)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const close = () => setOpen(false)

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5">
      <div
        className={`relative mx-auto max-w-6xl rounded-[1.6rem] transition-[background-color,box-shadow] duration-300 ${
          scrolled || open ? 'glass' : 'bg-white/40 ring-1 ring-white/60 backdrop-blur-md'
        }`}
      >
        <nav aria-label="Primary" className="flex h-[3.75rem] items-center gap-4 pr-2.5 pl-4 sm:pl-5">
          <a href="#top" aria-label="EmberTable, back to top" className="shrink-0 rounded-xl">
            <Logo3 />
          </a>

          <ul className="mx-auto hidden items-center gap-0.5 lg:flex">
            <li>
              <FeaturesMenu active={active === '#features'} />
            </li>
            {NAV_LINKS.filter((l) => l.href !== '#features').map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-current={active === l.href ? 'true' : undefined}
                  className={`rounded-full px-3.5 py-2 text-sm font-semibold transition ${
                    active === l.href ? 'bg-ink-900 text-white' : 'text-ink-700 hover:bg-white hover:text-ink-900'
                  }`}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <a href="/android" className="btn-clay-light btn-sm hidden !py-2 xl:inline-flex">
            Android app
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
          <a href="/app" className="btn-clay-light btn-sm ml-auto hidden !py-2 md:inline-flex lg:ml-0">
            Live app
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
          <a href="#demo" className="btn-clay btn-sm ml-auto hidden !py-2 sm:inline-flex md:ml-0">
            Book a demo
          </a>

          <button
            ref={toggleRef}
            type="button"
            className="ml-auto grid size-10 cursor-pointer place-items-center rounded-full bg-white text-ink-900 shadow-clay ring-1 ring-line-strong sm:ml-0 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </nav>

        <div aria-hidden="true" className="absolute inset-x-6 bottom-0 h-[2px] overflow-hidden rounded-full">
          <div ref={barRef} className="h-full origin-left scale-x-0 rounded-full bg-linear-to-r from-tomato-500 via-saffron-400 to-basil-500" />
        </div>

        <div id="mobile-nav" hidden={!open} className="max-h-[calc(100dvh-6rem)] overflow-y-auto border-t border-line/80 lg:hidden">
          <div className="px-3 py-4 sm:px-5">
            <ul className="grid gap-2 sm:grid-cols-3">
              {ACTS.map((a) => (
                <li key={a.id}>
                  <a href={`#${a.id}`} onClick={close} className="flex items-center gap-2 rounded-2xl bg-white px-3 py-2.5 text-sm font-bold text-ink-900 ring-1 ring-line hover:ring-line-strong">
                    <span className="font-serif text-lg leading-none text-tomato-700 italic">{a.numeral}</span>
                    {a.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-4 px-2 font-gmono text-[11px] font-semibold tracking-[0.14em] text-ink-500 uppercase">All 10 diner features</p>
            <ul className="mt-2 grid gap-1 sm:grid-cols-2">
              <li className="sm:col-span-2">
                <a href="#features" onClick={close} className="flex items-center gap-3 rounded-2xl px-2 py-2 font-semibold text-ink-800 hover:bg-white">
                  Overview of every feature
                  <ArrowRight className="size-4" aria-hidden="true" />
                </a>
              </li>
              {FEATURES.map((f) => (
                <li key={f.id}>
                  <a href={`#${f.id}`} onClick={close} className="flex items-center gap-3 rounded-2xl px-2 py-2 font-semibold text-ink-800 hover:bg-white">
                    <IconTile icon={f.icon} tint={f.tint} size="sm" />
                    <span className="gmono text-xs text-ink-500">{f.n}</span>
                    {f.title}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
              <a href="#restaurants" onClick={close} className="btn-clay-light btn-sm">
                For restaurants
              </a>
              <a href="/app" className="btn-clay-light btn-sm">
                Open the live app
              </a>
              <a href="/android" className="btn-clay-light btn-sm">
                Android app
              </a>
              <a href="#demo" onClick={close} className="btn-clay btn-sm">
                Book a demo
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

/** Desktop "Features" disclosure: every diner feature, one click away. */
function FeaturesMenu({ active }) {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)
  const btnRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      btnRef.current?.focus()
    }
    const onDown = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  const onBlur = (e) => {
    if (!wrapRef.current?.contains(e.relatedTarget)) setOpen(false)
  }

  return (
    <div ref={wrapRef} className="relative" onBlur={onBlur}>
      <button
        ref={btnRef}
        type="button"
        aria-expanded={open}
        aria-controls="features-menu"
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3.5 py-2 text-sm font-semibold transition ${
          active || open ? 'bg-ink-900 text-white' : 'text-ink-700 hover:bg-white hover:text-ink-900'
        }`}
      >
        Features
        <ChevronDown className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      <div
        id="features-menu"
        hidden={!open}
        className="glass absolute top-[calc(100%+0.75rem)] left-1/2 w-[38rem] -translate-x-1/2 rounded-3xl p-3"
      >
        <a
          href="#features"
          onClick={() => setOpen(false)}
          className="flex items-center justify-between rounded-2xl bg-white/80 px-4 py-3 text-sm font-bold text-ink-900 ring-1 ring-line hover:ring-line-strong"
        >
          All ten features at a glance
          <ArrowRight className="size-4" aria-hidden="true" />
        </a>
        <ul className="mt-2 grid grid-cols-2 gap-1">
          {FEATURES.map((f) => (
            <li key={f.id}>
              <a
                href={`#${f.id}`}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-2xl px-2.5 py-2 text-sm font-semibold text-ink-800 hover:bg-white"
              >
                <IconTile icon={f.icon} tint={f.tint} size="sm" />
                <span className="gmono text-xs text-ink-500">{f.n}</span>
                {f.title}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
