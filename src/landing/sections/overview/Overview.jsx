import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { featureById } from '../../../data/features.js'
import { ACTS } from '../../data/acts.js'
import { Depth, FeatureNum, IconTile, Reveal, Tilt } from '../../ui/primitives.jsx'
import { TINT3 } from '../../ui/tints.js'

const COLUMN_SD = ['sd-swing-l', 'sd-rise', 'sd-swing-r']

/**
 * All ten diner features, grouped by the act of the dinner they belong to.
 * Each card is a link to its section; cards lean with the pointer and their
 * icon and number float at depth.
 */
export default function Overview() {
  return (
    <section id="features" aria-labelledby="features-title" className="relative py-20 sm:py-28">
      <div className="wrap">
        <Reveal className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-14">
          <div className="lg:col-span-7">
            <p className="kicker">Ten features · one page</p>
            <h2 id="features-title" className="t-display mt-6">
              Everything a diner needs, <em className="accent text-tomato-600">one scan away.</em>
            </h2>
          </div>
          <p className="t-lead lg:col-span-5 lg:pb-2">
            No download and no sign-up. Each of these runs in the phone&apos;s browser the moment the table&apos;s QR code is
            scanned, in the order a dinner actually happens.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {ACTS.map((act, i) => (
            <div key={act.id} className={`${COLUMN_SD[i]} flex flex-col`}>
              <a
                href={`#${act.id}`}
                className="group flex items-baseline gap-3 rounded-2xl px-1 pb-4"
                aria-label={`Act ${act.numeral}: ${act.label}. Jump to the ${act.label.toLowerCase()} part of the dinner`}
              >
                <span aria-hidden="true" style={TINT3[act.tint].depth} className={`text-3d font-serif text-5xl leading-none italic ${TINT3[act.tint].text}`}>
                  {act.numeral}
                </span>
                <span className="text-lg font-extrabold tracking-tight text-ink-900">{act.label}</span>
                <span className="h-px flex-1 translate-y-[-0.3em] bg-line-strong" aria-hidden="true" />
                <ArrowUpRight className="size-4 text-ink-500 transition group-hover:text-ink-900" aria-hidden="true" />
              </a>
              <ul className={`stage ${TINT3[act.tint].stage} grid flex-1 content-start gap-4 p-4 sm:p-5`} style={{ '--grid': TINT3[act.tint].grid }}>
                {act.features.map((id) => (
                  <FeatureCard key={id} id={id} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function FeatureCard({ id }) {
  const f = featureById[id]
  return (
    <li>
      <Tilt max={9} straighten={false} perspective={1100} className="group h-full">
        <a
          href={`#${f.id}`}
          className="clay relative flex h-full flex-col p-5 transition-shadow duration-300 hover:shadow-clay-lg"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <span className="flex items-start justify-between" style={{ transformStyle: 'preserve-3d' }}>
            <Depth z={42}>
              <IconTile icon={f.icon} tint={f.tint} size="lg" />
            </Depth>
            <Depth z={24}>
              <FeatureNum n={f.n} tint={f.tint} className="!text-[3.4rem]" />
            </Depth>
          </span>
          <Depth z={14} className="mt-5">
            <span className="block text-lg leading-snug font-bold tracking-tight text-ink-900">{f.title}</span>
            <span className="mt-1.5 block text-sm leading-relaxed text-ink-500">{f.short}</span>
          </Depth>
          <span className={`mt-4 inline-flex items-center gap-1 text-sm font-bold ${TINT3[f.tint].text}`}>
            See it work
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </a>
      </Tilt>
    </li>
  )
}
