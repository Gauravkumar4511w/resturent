// Tiny illustrative visuals inside the feature overview tiles. Decorative only:
// MiniVisual wraps each one in aria-hidden, and none of them are interactive
// (they sit inside the tile's link).

import { Banknote, BellRing, Check, CreditCard, Landmark, Lock, Mail, ScanLine, Search, Smartphone, Star, TriangleAlert, Wifi } from 'lucide-react'
import { Avatar } from '../../ui.jsx'
import { byId, formatINR, LOYALTY, PAYMENT_METHODS, RESTAURANT } from '../../../data/menu.js'
import { GUESTS, ORDER_ITEMS, TABLE } from '../../../data/table.js'
import { QR_PATH, QR_VIEWBOX } from './qr.js'
import { DEMO_TIP_PCT, MENU_QUERY, MENU_RESULTS, SPLIT_SHARES } from './overview.js'

const PAY_ICONS = { cash: Banknote, bank: Landmark, card: CreditCard, apple: Smartphone, google: Smartphone }

function QrMini() {
  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
      {/* The table tent */}
      <div className="relative w-40 shrink-0 -rotate-3 rounded-2xl bg-white p-3.5 text-center shadow-lift ring-1 ring-line">
        <svg viewBox={QR_VIEWBOX} className="mx-auto size-[112px] text-ink-900" shapeRendering="crispEdges">
          <path d={QR_PATH} fill="currentColor" />
        </svg>
        <p className="mt-2.5 text-xs font-extrabold text-ink-900">{TABLE.label}</p>
        <p className="text-[10px] font-semibold text-ink-500">Scan to order</p>
        <span className="absolute -top-2.5 -right-2.5 grid size-8 place-items-center rounded-full bg-tomato-600 text-white shadow-soft">
          <ScanLine className="size-4" />
        </span>
      </div>

      {/* What opens */}
      <div className="flex w-full min-w-0 flex-1 flex-col gap-2.5">
        <div className="flex items-center gap-2 rounded-full bg-white px-3 py-2 text-[11px] text-ink-500 shadow-soft ring-1 ring-line">
          <Lock className="size-3 shrink-0" />
          <span className="mono flex min-w-0">
            <span className="truncate">
              {RESTAURANT.domain}/{RESTAURANT.slug}/menu
            </span>
            <span className="shrink-0 font-bold text-tomato-700">?table={TABLE.id}</span>
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <span className="chip bg-basil-50 text-basil-700 ring-1 ring-basil-200">
            <Check className="size-3" strokeWidth={3} />
            Menu open
          </span>
          <span className="chip chip-neutral">No app</span>
          <span className="chip chip-neutral">{TABLE.label}</span>
        </div>
        <div className="grid gap-1.5">
          {['paneer-tikka', 'butter-chicken'].map((id) => {
            const d = byId[id]
            return (
              <div key={id} className="flex items-center gap-2.5 rounded-xl bg-white p-2 ring-1 ring-line">
                <span className="grid size-8 place-items-center rounded-lg bg-paper-2 text-base">{d.emoji}</span>
                <span className="min-w-0 flex-1 truncate text-xs font-bold text-ink-900">{d.name}</span>
                <span className="mono text-xs font-bold text-ink-700">{formatINR(d.price)}</span>
                <span className="grid size-6 place-items-center rounded-full bg-tomato-600 text-sm leading-none font-bold text-white">+</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function MenuMini() {
  return (
    <div className="grid gap-3">
      <div className="flex items-center gap-2 rounded-full bg-white px-3.5 py-2.5 shadow-soft ring-1 ring-line-strong">
        <Search className="size-4 shrink-0 text-ink-500" />
        <span className="text-sm font-semibold text-ink-900">{MENU_QUERY}</span>
        <span className="-ml-1 h-4 w-px animate-pulse bg-ink-900 motion-reduce:animate-none" />
        <span className="mono ml-auto shrink-0 text-[10px] font-bold text-ink-500">{MENU_RESULTS.length} dishes</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {['Starters', 'Mains', 'Breads', 'Drinks'].map((c, i) => (
          <span key={c} className={i === 0 ? 'chip bg-saffron-300 text-ink-900' : 'chip chip-neutral'}>
            {c}
          </span>
        ))}
      </div>
      <div className="grid gap-1.5 lg:grid-cols-2">
        {MENU_RESULTS.map((d) => (
          <div key={d.id} className="flex items-center gap-2.5 rounded-xl bg-white p-2 ring-1 ring-line">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-saffron-50 text-base">{d.emoji}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-bold text-ink-900">{d.name}</span>
              <span className="block text-[10px] font-semibold text-ink-500">{d.category}</span>
            </span>
            <span className="mono text-xs font-bold text-ink-700">{formatINR(d.price)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function CustomizeMini() {
  const dish = byId['butter-chicken']
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap gap-1.5">
        {['Dairy', 'Nuts'].map((a) => (
          <span key={a} className="chip bg-saffron-50 text-saffron-700 ring-1 ring-saffron-200">
            <TriangleAlert className="size-3" />
            {a}
          </span>
        ))}
      </div>
      <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 ring-1 ring-line">
        <span className="text-[11px] font-bold text-ink-700">Spice</span>
        <span className="flex gap-0.5 text-sm">
          <span>🌶️</span>
          <span>🌶️</span>
          <span className="opacity-25 grayscale">🌶️</span>
          <span className="opacity-25 grayscale">🌶️</span>
        </span>
        <span className="ml-auto text-[11px] font-extrabold text-basil-700">Medium</span>
      </div>
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-paper-2 p-1 ring-1 ring-line">
        <span className="rounded-lg py-1.5 text-center text-[11px] font-bold text-ink-500">Half</span>
        <span className="mono rounded-lg bg-white py-1.5 text-center text-[11px] font-extrabold text-ink-900 shadow-soft">
          Full {formatINR(dish.price)}
        </span>
      </div>
    </div>
  )
}

function TrackingMini() {
  return (
    <div className="rounded-2xl bg-white p-3 ring-1 ring-line">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-ocean-700">
          <span className="size-1.5 animate-pulse rounded-full bg-ocean-500 motion-reduce:animate-none" />
          Cooking
        </span>
        <span className="mono text-sm font-bold text-ink-900">
          06:12 <span className="text-[10px] text-ink-500">left</span>
        </span>
      </div>
      <div className="mt-2.5 grid grid-cols-3 gap-1">
        <span className="h-1.5 rounded-full bg-basil-500" />
        <span className="h-1.5 overflow-hidden rounded-full bg-ocean-100">
          <span className="block h-full w-2/3 rounded-full bg-ocean-500" />
        </span>
        <span className="h-1.5 rounded-full bg-paper-2 ring-1 ring-line" />
      </div>
      <div className="mt-1.5 grid grid-cols-3 text-[10px] font-bold text-ink-500">
        <span className="text-basil-700">Ordered</span>
        <span className="text-center text-ocean-700">Cooking</span>
        <span className="text-right">Ready</span>
      </div>
    </div>
  )
}

function WifiMini() {
  return (
    <div className="rounded-2xl bg-white p-3 ring-1 ring-line">
      <div className="flex items-center gap-2">
        <Wifi className="size-4 shrink-0 text-plum-700" />
        <span className="mono truncate text-xs font-bold text-ink-900">{RESTAURANT.wifi.ssid}</span>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-plum-50 px-2.5 py-1.5 ring-1 ring-plum-100">
        <span className="mono truncate text-xs font-semibold text-ink-700">{RESTAURANT.wifi.password}</span>
        <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-extrabold text-plum-700">
          <Check className="size-3" strokeWidth={3} />
          Copied
        </span>
      </div>
    </div>
  )
}

function RewardsMini() {
  const next = LOYALTY.rewards[0]
  const pct = Math.min(100, Math.round((LOYALTY.balance / next.points) * 100))
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="mono text-2xl font-bold text-ink-900">
          {LOYALTY.balance}
          <span className="ml-1 text-xs text-ink-500">pts</span>
        </span>
        <span className="mono text-[11px] font-bold text-saffron-700">
          {next.emoji} {next.points}
        </span>
      </div>
      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-saffron-100">
        <div className="h-full rounded-full bg-saffron-400" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-1.5 text-[11px] font-semibold text-ink-500">
        {next.points - LOYALTY.balance} points to a {next.label.replace(/^Free/, 'free')}
      </p>
    </div>
  )
}

function GamesMini() {
  return (
    <div className="grid gap-2.5">
      <div className="rounded-2xl bg-white p-3.5 shadow-soft ring-1 ring-tomato-100">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[10px] font-extrabold tracking-wider text-ink-500 uppercase">
          <span>Spice Trivia</span>
          <span className="text-tomato-700">Challenge from Table 7</span>
        </div>
        <div className="mt-2.5 flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex -space-x-2">
              {GUESTS.map((g) => (
                <Avatar key={g.id} initials={g.initials} tint={g.tint} size="sm" className="ring-2 ring-white" />
              ))}
            </div>
            <p className="mt-1.5 text-xs font-extrabold text-ink-900">{TABLE.label}</p>
          </div>
          <p className="mono shrink-0 rounded-full bg-tomato-50 px-2.5 py-1 text-xs font-bold text-tomato-700 ring-1 ring-tomato-100">
            VS
          </p>
          <div className="min-w-0 flex-1 text-right">
            <div className="flex justify-end -space-x-2">
              <Avatar initials="NK" tint="plum" size="sm" className="ring-2 ring-white" />
              <Avatar initials="RM" tint="ocean" size="sm" className="ring-2 ring-white" />
              <Avatar initials="JD" tint="basil" size="sm" className="ring-2 ring-white" />
            </div>
            <p className="mt-1.5 text-xs font-extrabold text-ink-900">Table 7</p>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <span className="chip bg-white text-ink-700 ring-1 ring-tomato-100">Same table</span>
        <span className="chip bg-white text-ink-700 ring-1 ring-tomato-100">Table vs table</span>
        <span className="chip bg-white text-ink-700 ring-1 ring-tomato-100">While the food cooks</span>
      </div>
    </div>
  )
}

function ServiceMini() {
  return (
    <div className="grid gap-2">
      <div className="flex items-center gap-2.5 rounded-2xl bg-basil-600 px-3 py-2.5 text-white">
        <span className="grid size-7 place-items-center rounded-full bg-white/20">
          <BellRing className="size-4" />
        </span>
        <span className="text-xs font-extrabold">Call waiter</span>
        <span className="ml-auto inline-flex items-center gap-1 text-[10px] font-bold">
          <Check className="size-3" strokeWidth={3} />
          Seen
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <span className="chip chip-neutral">💧 Water</span>
        <span className="chip chip-neutral">🧻 Napkins</span>
        <span className="chip chip-neutral">🧾 The bill</span>
      </div>
    </div>
  )
}

function PayMini() {
  return (
    <div className="grid gap-2.5">
      <div className="grid grid-cols-4 gap-1.5">
        {GUESTS.map((g, i) => (
          <div key={g.id} className="flex flex-col items-center gap-1 rounded-xl bg-white px-1 py-2 ring-1 ring-ocean-100">
            <Avatar initials={g.initials} tint={g.tint} size="sm" />
            <span className="text-[10px] font-bold text-ink-700">{g.name}</span>
            <span className="mono text-[11px] font-bold text-ink-900">{formatINR(SPLIT_SHARES[i])}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5">
        <span className="chip bg-ocean-600 text-white">Tip {DEMO_TIP_PCT}%</span>
        {PAYMENT_METHODS.map((m) => {
          const Icon = PAY_ICONS[m.id] ?? CreditCard
          return (
            <span key={m.id} className="chip bg-white text-ink-700 ring-1 ring-ocean-100">
              <Icon className="size-3" />
              {m.label}
            </span>
          )
        })}
      </div>
    </div>
  )
}

function ReceiptMini() {
  return (
    <div className="rounded-2xl bg-white p-3 ring-1 ring-line">
      <div className="flex items-center gap-2 text-[11px] font-semibold text-ink-700">
        <Mail className="size-4 shrink-0 text-plum-700" />
        <span className="min-w-0 truncate">Receipt emailed · {ORDER_ITEMS.length} items</span>
      </div>
      <div className="mt-2 flex gap-1">
        {[0, 1, 2, 3, 4].map((i) => (
          <Star key={i} className="size-5 fill-saffron-400 text-saffron-500" />
        ))}
      </div>
    </div>
  )
}

const MINIS = {
  qr: QrMini,
  menu: MenuMini,
  customize: CustomizeMini,
  tracking: TrackingMini,
  wifi: WifiMini,
  rewards: RewardsMini,
  games: GamesMini,
  service: ServiceMini,
  pay: PayMini,
  receipt: ReceiptMini,
}

/** Renders the decorative mini-visual for a feature id. */
export function MiniVisual({ id, className = '' }) {
  const Mini = MINIS[id]
  if (!Mini) return null
  return (
    <div aria-hidden="true" className={className}>
      <Mini />
    </div>
  )
}
