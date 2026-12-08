import {
  ChefHat,
  ConciergeBell,
  Database,
  IndianRupee,
  LayoutDashboard,
  Mail,
  QrCode,
  Radio,
  Server,
  Smartphone,
} from 'lucide-react'
import './tech.css'

const CLIENTS = [
  { Icon: Smartphone, name: 'Guest Mobile Web App', route: '/menu?table=T5', qr: true },
  { Icon: ConciergeBell, name: 'Staff Floor & Order Console', route: '/staff' },
  { Icon: ChefHat, name: 'Kitchen Display System', route: '/kitchen' },
  { Icon: LayoutDashboard, name: 'Manager ops view', route: '/manager' },
]

/**
 * Responsive architecture diagram.
 * Phones: vertical stack (clients on top, data at the bottom).
 * lg+: horizontal pipeline, left → right.
 * The visual is aria-hidden; the <figcaption> carries the text equivalent.
 */
export default function ArchitectureDiagram() {
  return (
    <figure className="card-dark relative overflow-hidden p-4 sm:p-6 lg:p-5 xl:p-7" data-req="R41 R42 R43 R45 R46 R47 R49 R50">
      <div
        aria-hidden="true"
        className="grid-lines pointer-events-none absolute inset-0 [mask-image:radial-gradient(80%_70%_at_50%_40%,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] max-w-full -translate-x-1/2 rounded-full bg-ember-500/10 blur-3xl"
      />

      <div aria-hidden="true" className="relative">
        <div className="flex flex-col lg:flex-row lg:items-stretch">
          {/* ---------------- Clients ---------------- */}
          <Group
            label="Clients"
            tech="React / Next.js + Tailwind CSS"
            className="lg:flex-[1.3] lg:self-center"
          >
            <p className="mt-1 px-1 text-xs text-cream-200/60">
              <span className="font-semibold text-cream-100">3 role-based views</span> + manager ops
            </p>
            <ul className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-1">
              {CLIENTS.map(({ Icon, name, route, qr }) => (
                <li
                  key={route}
                  className={`flex flex-col gap-2 rounded-xl p-2.5 ring-1 lg:flex-row lg:items-center lg:gap-3 ${
                    qr ? 'bg-cream-100 text-char-900 ring-black/5' : 'bg-char-900/90 text-cream-50 ring-white/[0.07]'
                  }`}
                >
                  <span
                    className={`grid size-8 shrink-0 place-items-center rounded-lg ${
                      qr ? 'bg-ember-500 text-char-950' : 'bg-ember-500/12 text-ember-400 ring-1 ring-ember-500/25'
                    }`}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[12.5px] leading-tight font-semibold">{name}</span>
                    <span
                      className={`mt-1 flex items-center gap-1 font-mono text-[10.5px] break-all ${
                        qr ? 'text-ember-700' : 'text-ember-300/90'
                      }`}
                    >
                      {qr && <QrCode className="size-3 shrink-0" />}
                      {route}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </Group>

          <Connector label="WebSocket · wss" short="wss" />

          {/* ---------------- Realtime layer ---------------- */}
          <Node
            Icon={Radio}
            title="Socket.IO"
            sub="Realtime layer · WebSockets"
            accent
            className="lg:flex-1 lg:self-center"
          >
            <p className="mt-3 font-mono text-[10px] tracking-wider text-cream-300/70 uppercase">Rooms</p>
            <ul className="mt-1.5 flex flex-wrap gap-1.5">
              <Tag>restaurant:spice-route</Tag>
              <Tag>staff:spice-route</Tag>
              <Tag>table:T5</Tag>
            </ul>
            <p className="mt-3 font-mono text-[10px] tracking-wider text-cream-300/70 uppercase">Events</p>
            <ul className="mt-1.5 flex flex-wrap gap-1.5">
              <Tag tone="soft">order:*</Tag>
              <Tag tone="soft">help:*</Tag>
              <Tag tone="soft">payment:done</Tag>
            </ul>
          </Node>

          <Connector label="emit · broadcast" short="events" />

          {/* ---------------- API ---------------- */}
          <Node
            Icon={Server}
            title="Node.js + Express"
            sub="API · business rules"
            className="lg:flex-1 lg:self-center"
          >
            <ul className="mt-3 space-y-1.5 text-[12px] leading-snug text-cream-200/75">
              <li>Validates &amp; prices orders</li>
              <li>Splits tickets by station</li>
              <li>Totals, splits &amp; closes bills</li>
            </ul>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              <Tag tone="soft">POST /api/orders</Tag>
            </ul>
          </Node>

          <Connector label="read · write" short="data" both={false} />

          {/* ---------------- Data & integrations ---------------- */}
          <Group label="Data & integrations" className="lg:flex-[1.1] lg:self-center">
            <div className="mt-3 space-y-2">
              <Mini Icon={Database} title="MongoDB" sub="orders · tables · menus" accent />
              <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
                <Mini Icon={IndianRupee} title="UPI / payment gateway" sub="webhook → payment:done" />
                <Mini Icon={Mail} title="Transactional email" sub="receipt on payment:done" />
              </div>
            </div>
          </Group>
        </div>

        {/* legend */}
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[0.06] pt-4 font-mono text-[10.5px] tracking-wide text-cream-300/70">
          <span className="inline-flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-ember-400 shadow-[0_0_8px_2px_rgb(240_138_69/0.6)]" />
            screen → server (emit)
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-herb-400 shadow-[0_0_8px_2px_rgb(140_196_106/0.55)]" />
            server → every screen in the room (broadcast)
          </span>
        </div>
      </div>

      <figcaption className="relative mt-4 max-w-3xl text-sm leading-relaxed text-cream-200/70">
        Every screen is a Socket.IO client sitting in a room. Express validates each change, writes it to MongoDB, then
        broadcasts it to the right room — so the three role-based screens and the manager view share one live
        state.
        <span className="sr-only">
          {' '}
          Architecture, in order: three role-based clients built with React or Next.js and Tailwind CSS — the Guest
          Mobile Web App opened by the table QR at embertable.app/spice-route/menu?table=T5, the Staff Floor and Order
          Console at /staff and the Kitchen Display System at /kitchen — plus the Manager ops view at /manager, connect
          over WebSockets to a Socket.IO realtime layer. Socket.IO runs alongside a Node.js and Express API, which reads and writes MongoDB and integrates a UPI
          / payment gateway for checkout and a transactional email service for receipts.
        </span>
      </figcaption>
    </figure>
  )
}

function Group({ label, tech, className = '', children }) {
  return (
    <div className={`min-w-0 rounded-2xl border border-dashed border-cream-50/15 bg-char-950/30 p-3 sm:p-4 ${className}`}>
      <p className="px-1 font-mono text-[10px] font-semibold tracking-[0.18em] text-cream-300/70 uppercase">{label}</p>
      {tech && <p className="mt-1 px-1 text-[13px] font-semibold text-ember-300">{tech}</p>}
      {children}
    </div>
  )
}

function Node({ Icon, title, sub, accent = false, className = '', children }) {
  return (
    <div
      className={`relative min-w-0 rounded-2xl p-4 ring-1 lg:p-3.5 xl:p-4 ${
        accent
          ? 'bg-char-800 ring-ember-500/45 shadow-[0_0_50px_-14px_rgb(226_105_30/0.55)]'
          : 'bg-char-900/90 ring-white/10'
      } ${className}`}
    >
      <div className="flex items-center gap-3">
        <span
          className={`grid size-10 shrink-0 place-items-center rounded-xl ${
            accent ? 'bg-ember-500 text-char-950' : 'bg-ember-500/12 text-ember-400 ring-1 ring-ember-500/25'
          }`}
        >
          <Icon className="size-5" />
        </span>
        <span className="min-w-0">
          <span className="block font-display text-lg leading-tight font-semibold text-cream-50">{title}</span>
          <span className="mt-0.5 block font-mono text-[10px] tracking-wider text-cream-300/70 uppercase">{sub}</span>
        </span>
      </div>
      {children}
    </div>
  )
}

function Mini({ Icon, title, sub, accent = false }) {
  return (
    <div
      className={`flex min-w-0 flex-col gap-2 rounded-xl p-2.5 ring-1 lg:flex-row lg:items-center lg:gap-3 ${
        accent ? 'bg-char-800 ring-ember-500/40' : 'bg-char-900/90 ring-white/[0.07]'
      }`}
    >
      <span
        className={`grid size-8 shrink-0 place-items-center rounded-lg ${
          accent ? 'bg-ember-500 text-char-950' : 'bg-ember-500/12 text-ember-400 ring-1 ring-ember-500/25'
        }`}
      >
        <Icon className="size-4" />
      </span>
      <span className="min-w-0">
        <span className={`block leading-tight font-semibold text-cream-50 ${accent ? 'font-display text-base' : 'text-[12.5px]'}`}>
          {title}
        </span>
        <span className="mt-1 block font-mono text-[10px] text-cream-300/70">{sub}</span>
      </span>
    </div>
  )
}

function Tag({ tone = 'ember', children }) {
  return (
    <li
      className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] break-all ring-1 xl:text-[10.5px] ${
        tone === 'ember' ? 'bg-ember-500/12 text-ember-200 ring-ember-500/30' : 'bg-white/[0.04] text-cream-200/80 ring-white/10'
      }`}
    >
      {children}
    </li>
  )
}

/**
 * Connector between diagram nodes. Vertical track on phones, horizontal on lg+.
 * `both` adds a return packet (broadcast back to the screens).
 */
function Connector({ label, short, both = true }) {
  return (
    <div className="relative flex h-16 shrink-0 items-center justify-center lg:h-auto lg:w-10 xl:w-20">
      {/* track (clips the packets) */}
      <div className="absolute inset-y-0 left-1/2 w-1.5 -translate-x-1/2 overflow-hidden lg:inset-x-0 lg:top-1/2 lg:bottom-auto lg:left-0 lg:h-1.5 lg:w-auto lg:translate-x-0 lg:-translate-y-1/2">
        <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-linear-to-b from-ember-500/15 via-ember-500/60 to-ember-500/15 lg:inset-x-0 lg:top-1/2 lg:bottom-auto lg:left-0 lg:h-px lg:w-auto lg:translate-x-0 lg:-translate-y-1/2 lg:bg-linear-to-r" />
        <span className="tech-run motion-reduce:hidden">
          <span className="tech-dot bg-ember-400 shadow-[0_0_10px_2px_rgb(240_138_69/0.7)]" />
        </span>
        {both ? (
          <span className="tech-run tech-run--back motion-reduce:hidden">
            <span className="tech-dot bg-herb-400 shadow-[0_0_10px_2px_rgb(140_196_106/0.6)]" />
          </span>
        ) : (
          <span className="tech-run tech-run--late motion-reduce:hidden">
            <span className="tech-dot bg-ember-300 shadow-[0_0_10px_2px_rgb(247_176_122/0.6)]" />
          </span>
        )}
      </div>
      {/* label: beside the line on phones, above it on lg+ */}
      <span className="absolute top-1/2 left-1/2 ml-4 -translate-y-1/2 font-mono text-[10px] tracking-wider whitespace-nowrap text-cream-300/70 uppercase lg:ml-0 lg:-translate-x-1/2 lg:-translate-y-[calc(100%+10px)] lg:text-[9px]">
        <span className="lg:hidden">{label}</span>
        <span className="hidden lg:inline">{short}</span>
      </span>
    </div>
  )
}
