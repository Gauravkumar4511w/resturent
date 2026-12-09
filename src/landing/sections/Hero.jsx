import { ArrowRight, BellRing, Gift, Globe, LayoutGrid, Smartphone, Swords, Wifi } from 'lucide-react'
import { LOYALTY, RESTAURANT } from '../../data/menu.js'
import { ORDER_SUBTOTAL, TABLE } from '../../data/table.js'
import { FloatCard, IconTile } from '../ui/primitives.jsx'
import Scene3D from '../ui/Scene3D.jsx'

const loadHero = () => import('../three/scenes/hero.js').then((m) => m.buildHeroScene)
const HERO_CAMERA = { fov: 30, position: [0, 1.4, 9.8], lookAt: [0, 0.2, 0] }

const FACTS = [
  { icon: Smartphone, label: 'No app install', tint: 'tomato' },
  { icon: Globe, label: 'Works in any phone browser', tint: 'ocean' },
  { icon: LayoutGrid, label: '10 diner features', tint: 'basil' },
]

const POINTS_TONIGHT = Math.round(ORDER_SUBTOTAL * LOYALTY.pointsPerRupee)

// Notifications the guest app sends during dinner, floating around the 3D scene.
const FLOATERS = [
  { icon: Gift, tint: 'saffron', title: `+${POINTS_TONIGHT} points`, sub: "On tonight's meal", pos: 'left-[2%] top-[12%]', delay: '0s', z: 60 },
  { icon: Wifi, tint: 'plum', title: 'WiFi password copied', sub: RESTAURANT.wifi.ssid, pos: 'right-[0%] top-[22%]', delay: '-1.6s', z: 30 },
  { icon: BellRing, tint: 'basil', title: 'Water on the way', sub: 'Your waiter saw it', pos: 'left-[0%] bottom-[24%]', delay: '-3.1s', z: 40 },
  { icon: Swords, tint: 'tomato', title: 'Table 7 challenged you', sub: 'to Spice Trivia', pos: 'right-[4%] bottom-[12%]', delay: '-4.4s', z: 70 },
]

const MARQUEE = [
  'Table QR ordering',
  'Search the menu',
  'Starters · Mains · Breads · Drinks',
  'Allergen warnings',
  'Spice level',
  'Half or Full',
  'Combo deals',
  'Live order tracking',
  'Guest WiFi',
  'Points & rewards',
  'Table games',
  'One-tap waiter call',
  'Split the bill',
  'Tips',
  'Cash · Card · Bank Transfer · Apple Pay · Google Pay',
  'Email receipts',
  'One-tap rating',
]

export default function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden pt-28 sm:pt-32">
      <HeroBackdrop />

      <div className="wrap grid items-center gap-2 lg:grid-cols-[1fr_1.1fr] lg:gap-0">
        {/* Copy */}
        <div className="relative z-10 max-w-2xl lg:pb-20">
          <p className="kicker !pl-1.5">
            <span className="rounded-full bg-tomato-600 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white">For diners</span>
            Scan · order · play · pay
          </p>

          <h1 id="hero-title" className="t-hero mt-7">
            Order, play &amp; pay <em className="accent text-tomato-600">right from the table.</em>
          </h1>

          <p className="t-lead mt-7 max-w-xl text-ink-700">
            Scan the QR code on your table and the menu opens in your phone&apos;s browser. There&apos;s no app to download.
            Order, follow your food, play while you wait, call the waiter and split the bill, all from the same page.
          </p>

          <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
            <a href="#demo" className="btn-clay px-7 text-base">
              Book a demo
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <a href="#features" className="btn-clay-light px-7 text-base">
              See all 10 features
            </a>
          </div>

          <ul aria-label="Quick facts" className="mt-10 flex flex-wrap gap-x-6 gap-y-3">
            {FACTS.map((f) => (
              <li key={f.label} className="flex items-center gap-2.5 text-sm font-bold text-ink-800">
                <IconTile icon={f.icon} tint={f.tint} size="sm" />
                {f.label}
              </li>
            ))}
          </ul>
        </div>

        {/* 3D scene */}
        <div className="relative -mx-5 h-[430px] sm:mx-0 sm:h-[560px] lg:-mr-10 lg:h-[700px]">
          <p className="sr-only">
            Illustration: the EmberTable guest web app on a phone, showing {TABLE.label}&apos;s live order with a countdown,
            standing among the dishes and the table&apos;s QR code.
          </p>
          <Scene3D load={loadHero} camera={HERO_CAMERA} className="absolute inset-0" fallback={<HeroFallback />} />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden sm:block" style={{ perspective: '1200px' }}>
            {FLOATERS.map((f) => (
              <FloatCard key={f.title} {...f} className={`absolute w-[200px] ${f.pos}`} />
            ))}
          </div>
        </div>
      </div>

      <Marquee />
    </section>
  )
}

/** Two crossing ribbons of feature names. Decorative (the overview lists them properly). */
function Marquee() {
  const row = (
    <span className="flex shrink-0 items-center">
      {MARQUEE.map((m) => (
        <span key={m} className="flex items-center">
          <span className="px-5">{m}</span>
          <span className="text-[0.6em]">✦</span>
        </span>
      ))}
    </span>
  )
  return (
    <div aria-hidden="true" className="relative mt-6 h-36 overflow-hidden sm:mt-0 sm:h-40" style={{ perspective: '900px' }}>
      <div className="absolute inset-x-[-5%] top-12 bg-white py-3 font-gmono text-sm font-semibold tracking-wide text-ink-500 uppercase shadow-clay ring-1 ring-line [transform:rotateX(18deg)_rotateZ(2.5deg)]">
        <div className="flex w-max animate-marquee [animation-direction:reverse] [animation-duration:70s]">
          {row}
          {row}
        </div>
      </div>
      <div className="absolute inset-x-[-5%] top-14 bg-linear-to-b from-tomato-500 to-tomato-700 py-3.5 text-lg font-extrabold tracking-tight text-white shadow-[0_5px_0_var(--color-tomato-800),0_24px_40px_-16px_rgb(211_64_26/0.55)] [transform:rotateX(-12deg)_rotateZ(-2deg)]">
        <div className="flex w-max animate-marquee">
          {row}
          {row}
        </div>
      </div>
    </div>
  )
}

function HeroFallback() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="grid size-72 place-items-center rounded-full bg-linear-to-br from-tomato-100 via-saffron-50 to-ocean-100 text-8xl shadow-clay-lg">
        🍛
      </div>
    </div>
  )
}

/** Soft tinted light + a receding floor grid. Decorative only. */
function HeroBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute -top-56 -right-40 size-[760px] rounded-full bg-tomato-100/80 blur-3xl" />
      <div className="absolute top-1/4 -left-56 size-[560px] rounded-full bg-saffron-100/90 blur-3xl" />
      <div className="absolute right-1/4 bottom-0 size-[520px] rounded-full bg-ocean-100/70 blur-3xl" />
      <div
        className="absolute inset-x-[-20%] bottom-24 h-[55%] [mask-image:linear-gradient(to_bottom,transparent,black_35%,black_60%,transparent)]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgb(29 25 21 / 0.07) 1px, transparent 1px), linear-gradient(to bottom, rgb(29 25 21 / 0.07) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          transform: 'perspective(800px) rotateX(64deg)',
          transformOrigin: '50% 0%',
        }}
      />
    </div>
  )
}
