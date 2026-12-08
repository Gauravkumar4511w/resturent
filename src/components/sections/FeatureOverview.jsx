import { ArrowRight, Sparkles } from 'lucide-react'
import { IconTile, Reveal, SectionHeader } from '../ui.jsx'
import { TINTS } from '../../lib/tints.js'
import { FEATURES } from '../../data/features.js'
import { JOURNEY, TILE_LAYOUT } from './frame/overview.js'
import { MiniVisual } from './frame/OverviewMinis.jsx'

export default function FeatureOverview() {
  return (
    <section id="features" aria-labelledby="features-title" className="section bg-paper pt-12 md:pt-16">
      <div className="container-x">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <SectionHeader
            id="features-title"
            eyebrow="For diners"
            icon={Sparkles}
            title="Ten things your guests can do from the table"
            lead="Everything runs in the phone browser, from the moment guests sit down to the moment they leave. Tap any tile to see it working."
          />
          <Reveal delay={100} className="hidden lg:block">
            <p className="mono rounded-full bg-white px-4 py-2 text-xs font-bold text-ink-700 shadow-soft ring-1 ring-line">
              10 features · 0 apps to install
            </p>
          </Reveal>
        </div>

        <Journey />

        <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {FEATURES.map((f, i) => (
            <Reveal as="li" key={f.id} delay={(i % 4) * 70} className={`flex min-w-0 ${TILE_LAYOUT[f.id].span}`}>
              <FeatureTile feature={f} layout={TILE_LAYOUT[f.id]} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** Slim strip: Scan → Order → Wait → Pay → Rate. */
function Journey() {
  return (
    <Reveal className="card mt-12 px-3 py-5 sm:px-8 sm:py-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-10">
        <div className="shrink-0 text-center lg:text-left">
          <p className="eyebrow">One dinner</p>
          <p className="mt-1 font-display text-lg font-bold text-ink-900">Five moments, one page</p>
        </div>
        <div className="relative flex-1">
          <span
            aria-hidden="true"
            className="absolute top-5 right-[10%] left-[10%] border-t-2 border-dashed border-line-strong"
          />
          <ol aria-label="A dinner, step by step" className="relative grid grid-cols-5">
            {JOURNEY.map((s, i) => (
              <li key={s.label} className="relative flex justify-center">
                <a href={s.href} className="group flex flex-col items-center gap-2 rounded-xl px-1 text-center">
                  <span
                    className={`relative grid size-10 place-items-center rounded-full shadow-soft ring-4 ring-white transition group-hover:-translate-y-0.5 motion-reduce:group-hover:translate-y-0 ${TINTS[s.tint].icon}`}
                  >
                    <s.icon className="size-[18px]" aria-hidden="true" />
                    <span
                      aria-hidden="true"
                      className="mono absolute -top-1.5 -right-1.5 grid size-[18px] place-items-center rounded-full bg-ink-900 text-[9px] font-bold text-white"
                    >
                      {i + 1}
                    </span>
                  </span>
                  <span className="text-sm font-extrabold text-ink-900 group-hover:text-tomato-700">{s.label}</span>
                  <span className="hidden text-xs font-medium text-ink-500 sm:block">{s.note}</span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Reveal>
  )
}

function FeatureTile({ feature: f, layout }) {
  const t = TINTS[f.tint]
  const big = layout.size === 'big'
  const surface = layout.soft ? `${t.soft} ${t.ring}` : 'bg-white ring-line hover:ring-line-strong'
  return (
    <a
      href={`#${f.id}`}
      aria-labelledby={`${f.id}-tile-title`}
      aria-describedby={`${f.id}-tile-desc`}
      className={`group relative flex w-full flex-col overflow-hidden rounded-3xl p-6 shadow-soft ring-1 transition duration-300 hover:-translate-y-1 hover:shadow-lift motion-reduce:hover:translate-y-0 ${surface} ${big ? 'sm:p-8' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <IconTile icon={f.icon} tint={f.tint} size={big ? 'lg' : 'md'} />
        <span className="flex items-center gap-2">
          {big && (
            <span className="chip bg-white text-tomato-700 ring-1 ring-tomato-100">Start here</span>
          )}
          <span className="mono text-xs font-bold text-ink-500">{f.n}</span>
        </span>
      </div>

      <h3
        id={`${f.id}-tile-title`}
        className={
          big
            ? 'mt-6 font-display text-2xl leading-tight font-bold tracking-tight text-ink-900 sm:text-[2rem]'
            : 'h-card mt-5 text-lg leading-snug'
        }
      >
        {f.title}
      </h3>
      <p id={`${f.id}-tile-desc`} className={`mt-2 leading-relaxed text-ink-700 ${big ? 'max-w-md text-base' : 'text-sm'}`}>
        {f.short}
      </p>

      <MiniVisual id={f.id} className={big ? 'flex flex-1 flex-col justify-center py-8' : 'mt-auto pt-6'} />

      <span className={`mt-5 inline-flex items-center gap-1.5 text-sm font-bold ${t.text}`}>
        {big ? 'See how scanning works' : 'See it'}
        <ArrowRight className="size-4 transition group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0" aria-hidden="true" />
      </span>
    </a>
  )
}
