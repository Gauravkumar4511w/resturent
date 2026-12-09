// Closing CTA (P4 + T5 accent): the demo-request form on a tomato stage, the
// three "what happens next" steps, and a small WebGL accent — Table 5's QR tent
// and a service bell that rings when the form is completed.

import { ArrowRight, CalendarCheck } from 'lucide-react'
import QrCode from '../../../components/sections/ordering/QrCode.jsx'
import { qrTableById } from '../../../components/sections/ordering/qr.js'
import { Reveal, Stage } from '../../ui/primitives.jsx'
import Scene3D from '../../ui/Scene3D.jsx'
import DemoForm from './DemoForm.jsx'
import { DEMO_STEPS } from './demoForm.js'

const loadDemoScene = () => import('./demoScene.js').then((m) => m.buildDemoScene)
// Close in: the showcase only pulls back from z = 7.6 when the box is too narrow for the scene.
const DEMO_CAMERA = { fov: 30, position: [0, 1.2, 7.6], lookAt: [0, -0.05, 0] }

export default function FinalCTA() {
  return (
    <section id="demo" aria-labelledby="demo-title" className="relative py-20 sm:py-28">
      <div className="wrap">
        <Stage tint="tomato" motion="rise" innerClassName="px-5 py-12 sm:px-10 sm:py-14 lg:px-14 lg:py-16">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,31rem)] lg:items-center lg:gap-14">
            <Reveal variant="left" className="min-w-0">
              <p className="kicker text-tomato-700">
                <CalendarCheck className="size-3.5" aria-hidden="true" />
                Book a demo
              </p>
              <h2 id="demo-title" className="t-display mt-6">
                Put EmberTable on <em className="accent text-tomato-600">your tables.</em>
              </h2>
              <p className="t-lead mt-5 max-w-xl text-ink-700">
                Tell us about your restaurant. We&apos;ll set up a demo on your own menu, with QR codes for your tables and
                the staff screens ready to try.
              </p>

              {/* The 3D accent: Table 5's QR tent and the service bell, big enough to be the focal point */}
              <div className="relative -mx-3 mt-4 sm:mx-0 sm:mt-6">
                <p className="sr-only">
                  Illustration: Table 5&apos;s QR tent and a service bell on a clay pedestal. The bell rings when you
                  complete the form.
                </p>
                <Scene3D
                  load={loadDemoScene}
                  camera={DEMO_CAMERA}
                  className="h-[290px] sm:h-[340px] lg:h-[360px]"
                  fallback={<TentFallback />}
                />
              </div>

              <ol aria-label="What happens next" className="mt-4 grid gap-5 sm:grid-cols-3 sm:gap-4">
                {DEMO_STEPS.map((s, i) => (
                  <li key={s.title} className="flex gap-3.5 sm:flex-col sm:gap-3">
                    <span className="gmono grid size-9 shrink-0 place-items-center rounded-full bg-white text-sm font-bold text-tomato-700 shadow-[inset_0_1px_0_#fff,0_3px_0_var(--color-tomato-200),0_10px_18px_-10px_rgb(211_64_26/0.5)] ring-1 ring-tomato-200">
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-bold text-ink-900">{s.title}</p>
                      <p className="mt-0.5 text-sm leading-relaxed text-ink-700">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <p className="mt-8 text-sm font-semibold text-ink-700">
                Want to see the guest side first?{' '}
                <a
                  href="#qr"
                  className="group inline-flex items-center gap-1.5 font-bold text-tomato-700 underline decoration-tomato-300 decoration-2 underline-offset-4 hover:decoration-tomato-600"
                >
                  Try the table QR again
                  <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                </a>
              </p>
            </Reveal>

            <Reveal variant="right" delay={120} className="min-w-0">
              <DemoForm />
            </Reveal>
          </div>
        </Stage>
      </div>
    </section>
  )
}

/** No-WebGL fallback: Table 5's QR tent card, turned in CSS 3D (decorative). */
function TentFallback() {
  return (
    <div className="grid size-full place-items-center" style={{ perspective: '900px' }}>
      <div className="w-36 rounded-2xl bg-white p-3 shadow-clay-lg ring-1 ring-line [transform:rotateX(10deg)_rotateY(-24deg)]">
        <QrCode seed={qrTableById.T5.seed} label="T5" />
        <p className="mt-2 text-center text-xs font-extrabold text-ink-900">Table 5</p>
      </div>
    </div>
  )
}
