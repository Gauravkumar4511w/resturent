import { featureById } from '../../data/features.js'
import { ACT_CAMERA, actByKey } from '../data/acts.js'
import { IconTile } from '../ui/primitives.jsx'
import Scene3D from '../ui/Scene3D.jsx'
import { TINT3 } from '../ui/tints.js'

/** Banner that opens an act: title, the act's features, and its 3D centrepiece. */
export default function ActIntro({ act: key }) {
  const act = actByKey[key]
  const t = TINT3[act.tint]
  const titleId = `${act.id}-title`
  return (
    <section id={act.id} aria-labelledby={titleId} className="relative pt-20 sm:pt-28">
      <div className="wrap">
        <div className={`stage sd-rise ${t.stage}`} style={{ '--grid': t.grid }}>
          <div aria-hidden="true" className="stage-floor opacity-80" />
          <span
            aria-hidden="true"
            style={t.depth}
            className={`text-3d pointer-events-none absolute -top-6 right-6 font-serif text-[9rem] leading-none italic opacity-20 select-none sm:text-[14rem] lg:-top-10 lg:right-10 lg:text-[19rem] ${t.text}`}
          >
            {act.numeral}
          </span>
          <div className="relative grid items-center lg:grid-cols-[1.05fr_1fr]">
            <div className="relative z-10 px-6 pt-10 pb-2 sm:px-12 sm:pt-14 lg:py-16 lg:pr-0 lg:pl-16">
              <p className={`kicker ${t.text}`}>
                Act {act.numeral}
                <span aria-hidden="true">·</span>
                {act.label}
              </p>
              <h2 id={titleId} className="t-display mt-6">
                {act.title[0]} <em className="accent">{act.title[1]}</em>
              </h2>
              <p className="t-lead mt-5 max-w-xl text-ink-700">{act.lead}</p>
              <ul className="mt-8 flex flex-wrap gap-2.5" aria-label={`Features in act ${act.numeral}`}>
                {act.features.map((id) => {
                  const f = featureById[id]
                  return (
                    <li key={id}>
                      <a
                        href={`#${id}`}
                        className="inline-flex items-center gap-2 rounded-full bg-white/90 py-1.5 pr-4 pl-1.5 text-sm font-bold text-ink-800 shadow-clay ring-1 ring-line transition hover:-translate-y-0.5 hover:ring-line-strong"
                      >
                        <IconTile icon={f.icon} tint={f.tint} size="sm" className="!size-7" />
                        <span className="gmono text-xs text-ink-500">{f.n}</span>
                        {f.title}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>
            <Scene3D load={act.load} camera={ACT_CAMERA} className="h-[300px] sm:h-[400px] lg:h-[500px]" />
          </div>
        </div>
      </div>
    </section>
  )
}
