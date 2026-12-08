import { Atom, Database, IndianRupee, Layers, Mail, Palette, Radio, Server } from 'lucide-react'
import { Reveal } from '../../ui.jsx'

const STACK = [
  {
    Icon: Atom,
    name: 'React / Next.js',
    layer: 'Frontend',
    req: 'R41',
    copy: 'One codebase renders the guest, staff, kitchen and manager views; the router reads ?table=T5 straight from the QR URL.',
  },
  {
    Icon: Palette,
    name: 'Tailwind CSS',
    layer: 'Styling',
    req: 'R42',
    copy: 'Shared design tokens keep every screen on-brand and high-contrast — from a phone at the table to a TV above the pass.',
  },
  {
    Icon: Server,
    name: 'Node.js + Express',
    layer: 'API',
    req: 'R45',
    copy: 'Validates and prices orders, splits tickets by station, totals bills, and owns the rules behind every screen.',
  },
  {
    Icon: Radio,
    name: 'Socket.IO',
    layer: 'Realtime',
    req: 'R46',
    copy: 'WebSocket rooms per restaurant and per table push orders, stages and HELP alerts the moment they happen — and reconnect on their own.',
  },
  {
    Icon: Database,
    name: 'MongoDB',
    layer: 'Database',
    req: 'R47',
    copy: 'Menus, tables, orders and payments as flexible documents — the source of truth every screen re-syncs from.',
  },
  {
    Icon: IndianRupee,
    name: 'UPI / payment gateway',
    layer: 'Payments',
    req: 'R49',
    copy: 'Card, Apple Pay, Google Pay/UPI and Bank Transfer go through one payment gateway; cash is confirmed by staff at the table. Either way, payment:done fires.',
  },
  {
    Icon: Mail,
    name: 'Transactional email',
    layer: 'Receipts',
    req: 'R50',
    copy: 'Sends the itemized digital receipt to the guest’s inbox automatically as soon as the bill is paid.',
  },
]

const ROLES = ['Guest', 'Staff', 'Kitchen', 'Manager']

export default function StackCards() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {STACK.map(({ Icon, name, layer, req, copy }, i) => (
        <Reveal as="li" key={name} delay={(i % 4) * 70} className="h-full" data-req={req}>
          <div className="card-dark group flex h-full flex-col p-5 transition hover:-translate-y-0.5 hover:ring-ember-500/35 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <span className="grid size-11 place-items-center rounded-2xl bg-ember-500/12 text-ember-400 ring-1 ring-ember-500/25 transition group-hover:bg-ember-500 group-hover:text-char-950">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-cream-300/70 uppercase">
                {layer}
              </span>
            </div>
            <h4 className="mt-5 font-display text-xl font-semibold tracking-tight text-cream-50">{name}</h4>
            <p className="mt-2 text-sm leading-relaxed text-cream-200/70">{copy}</p>
          </div>
        </Reveal>
      ))}

      {/* Highlight card: three role-based views (R43) */}
      <Reveal as="li" delay={210} className="h-full" data-req="R43">
        <div className="card-cream relative flex h-full flex-col overflow-hidden p-5 sm:p-6">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-10 size-36 rounded-full bg-ember-500/20 blur-2xl"
          />
          <div className="relative flex items-start justify-between gap-3">
            <span className="grid size-11 place-items-center rounded-2xl bg-ember-500 text-char-950">
              <Layers className="size-5" aria-hidden="true" />
            </span>
            <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-char-500 uppercase">
              Architecture
            </span>
          </div>
          <h4 className="relative mt-5 font-display text-xl font-semibold tracking-tight text-char-900">
            Three role-based views, one live state
          </h4>
          <p className="relative mt-2 text-sm leading-relaxed text-char-600">
            Guest, staff and kitchen each get a screen built for their job — plus a manager ops view — all reading the
            same real-time data.
          </p>
          <ul className="relative mt-auto flex flex-wrap gap-1.5 pt-4" aria-label="Roles">
            {ROLES.map((r) => (
              <li key={r} className="chip chip-cream">
                {r}
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </ul>
  )
}
