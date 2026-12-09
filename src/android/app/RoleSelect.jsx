// First screen on a fresh install: are you dining, or running the restaurant?
import { ChefHat, CircleHelp, QrCode, ChevronRight } from 'lucide-react'
import { setDevice } from '../device.js'
import { navigate } from '../ui/nav.js'
import { Screen, Card, Tile, IconButton } from '../ui/kit.jsx'

export default function RoleSelect() {
  return (
    <Screen padded={false} className="flex flex-col">
      <div className="relative overflow-hidden px-6 pt-10 pb-8">
        <div className="absolute -top-24 -right-20 size-72 rounded-full bg-tomato-200/50 blur-3xl" aria-hidden="true" />
        <div className="absolute top-24 -left-24 size-64 rounded-full bg-saffron-200/60 blur-3xl" aria-hidden="true" />
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-2xl bg-linear-to-b from-tomato-500 to-tomato-700 text-xl text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_3px_0_var(--color-tomato-800)]" aria-hidden="true">
              🔥
            </span>
            <span className="text-[19px] font-extrabold tracking-[-0.03em] text-ink-900">EmberTable</span>
          </div>
          <IconButton icon={CircleHelp} label="Help & manuals" tone="clay" onClick={() => navigate('/help')} />
        </div>
        <h1 className="relative mt-10 text-[38px] leading-[0.98] font-extrabold tracking-[-0.045em] text-ink-900">
          Order, play <br />& pay from <em className="accent text-tomato-700">your table.</em>
        </h1>
        <p className="relative mt-3 text-[15.5px] leading-relaxed text-ink-500">Scan the code on your table to see the menu, track your food, play games with your table and call a waiter in one tap.</p>
      </div>

      <div className="flex flex-1 flex-col gap-3 px-4 pb-8">
        <Card
          onClick={() => {
            setDevice({ role: 'customer', onboarded: true })
            navigate('/c', { replace: true })
          }}
          tint="tomato"
          className="p-5"
        >
          <div className="flex items-center gap-4">
            <Tile tint="tomato" icon={QrCode} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="text-[18px] font-extrabold tracking-[-0.02em] text-ink-900">I’m dining</p>
              <p className="mt-0.5 text-[13.5px] leading-snug text-ink-700">Scan your table’s QR code to open the menu.</p>
            </div>
            <ChevronRight className="size-5 text-ink-500" aria-hidden="true" />
          </div>
        </Card>
        <Card
          onClick={() => {
            setDevice({ role: 'owner', onboarded: true })
            navigate('/o', { replace: true })
          }}
          className="p-5"
        >
          <div className="flex items-center gap-4">
            <Tile tint="neutral" icon={ChefHat} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="text-[18px] font-extrabold tracking-[-0.02em] text-ink-900">I run a restaurant</p>
              <p className="mt-0.5 text-[13.5px] leading-snug text-ink-700">Orders, kitchen, tables, menu and payments.</p>
            </div>
            <ChevronRight className="size-5 text-ink-500" aria-hidden="true" />
          </div>
        </Card>
        <p className="mt-auto pt-6 text-center text-[12.5px] text-ink-500">No sign-up needed to dine. Demo data — nothing is charged or sent.</p>
      </div>
    </Screen>
  )
}
