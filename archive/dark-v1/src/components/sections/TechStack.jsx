import { Cpu } from 'lucide-react'
import { Reveal, SectionHeader } from '../ui.jsx'
import ArchitectureDiagram from './tech/ArchitectureDiagram.jsx'
import EventFlow from './tech/EventFlow.jsx'
import CodeTabs from './tech/CodeTabs.jsx'
import StackCards from './tech/StackCards.jsx'

/**
 * "How it's built" — for technical buyers.
 * Covers R41–R50: React/Next.js + Tailwind front end, three role-based views,
 * QR URL routing (?table=T5), Node.js + Express, Socket.IO, MongoDB,
 * instant cross-screen sync, UPI / payment gateway and transactional email.
 */
export default function TechStack() {
  return (
    <section id="tech" aria-labelledby="tech-title" className="section overflow-clip bg-char-900">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-ember-500/40 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-[28rem] w-[60rem] max-w-full -translate-x-1/2 rounded-full bg-ember-500/[0.06] blur-3xl"
      />

      <div className="container-x relative">
        <SectionHeader
          eyebrow="How it’s built"
          icon={Cpu}
          title={
            <span id="tech-title">
              One order. Every screen. <span className="text-ember-400">Zero refreshes.</span>
            </span>
          }
          lead="EmberTable is a React (Next.js) and Tailwind CSS front end on a Node.js + Express API. Socket.IO pushes every change to every screen in the room, and MongoDB keeps the single source of truth."
        />

        {/* 01 — Architecture */}
        <div className="mt-14 md:mt-16">
          <SubHead as="h3" n="01" title="Architecture" />
          <Reveal className="mt-5">
            <ArchitectureDiagram />
          </Reveal>
        </div>

        {/* 02 + 03 — Event flow & routing / code */}
        <div className="mt-16 grid gap-12 md:mt-20 lg:grid-cols-[1.05fr_1fr] lg:gap-10 xl:gap-14">
          <div className="min-w-0">
            <SubHead n="02" title="Instant cross-screen sync" />
            <Reveal className="mt-5">
              <EventFlow />
            </Reveal>
          </div>
          <div className="min-w-0">
            <SubHead n="03" title="QR URL routing" />
            <Reveal className="mt-5 lg:sticky lg:top-24" delay={120}>
              <CodeTabs />
            </Reveal>
          </div>
        </div>

        {/* 04 — The stack */}
        <div className="mt-16 md:mt-20">
          <SubHead as="h3" n="04" title="The stack" />
          <div className="mt-5">
            <StackCards />
          </div>
        </div>
      </div>
    </section>
  )
}

function SubHead({ as: Tag = 'p', n, title }) {
  return (
    <Tag className="flex items-center gap-3 font-mono text-[11px] font-semibold tracking-[0.2em] text-cream-300/70 uppercase">
      <span className="text-ember-400">{n}</span>
      <span aria-hidden="true" className="h-px w-8 bg-ember-500/40" />
      {title}
      <span aria-hidden="true" className="h-px flex-1 bg-white/[0.06]" />
    </Tag>
  )
}
