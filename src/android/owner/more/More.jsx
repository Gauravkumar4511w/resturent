// More: everything that isn't a daily tab — payments, analytics, QR codes, games, settings, help.
import { Wallet, BarChart3, QrCode, Gamepad2, Settings as SettingsIcon, CircleHelp, LogOut, Repeat, ChevronRight } from 'lucide-react'
import { Screen, Card, Avatar, Pill, SectionTitle, Tile } from '../../ui/kit.jsx'
import { navigate } from '../../ui/nav.js'
import { toast } from '../../ui/toast.js'
import { setDevice, resetDevice } from '../../device.js'
import { useStore } from '../../store/store.js'
import { pendingPayments } from '../../store/selectors.js'
import { OwnerBar } from '../ui.jsx'

function Row({ icon, tint = 'neutral', title, sub, onClick, badge, chevron = true }) {
  return (
    <li>
      <button type="button" onClick={onClick} className="flex min-h-16 w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition hover:bg-canvas-2/70 active:bg-canvas-2">
        <Tile tint={tint} icon={icon} size="sm" />
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-bold text-ink-900">{title}</span>
          {sub && <span className="block text-[12.5px] text-ink-500">{sub}</span>}
        </span>
        {badge ? <Pill tint="saffron">{badge}</Pill> : null}
        {chevron && <ChevronRight className="size-5 text-ink-400" aria-hidden="true" />}
      </button>
    </li>
  )
}

export default function More() {
  const s = useStore()
  const pending = pendingPayments(s).length

  return (
    <>
      <OwnerBar large kicker={s.restaurant.name} title="More" accent="tools" />
      <Screen>
        <Card className="flex items-center gap-3 p-4">
          <Avatar name={s.owner.name} tint="tomato" size="lg" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[17px] font-extrabold tracking-[-0.02em] text-ink-900">{s.owner.name}</p>
            <p className="truncate text-[13px] text-ink-500">Owner · {s.restaurant.name}</p>
          </div>
          <Pill tint={s.restaurant.open !== false ? 'basil' : 'neutral'} dot>
            {s.restaurant.open !== false ? 'Open' : 'Closed'}
          </Pill>
        </Card>

        <SectionTitle>Run the restaurant</SectionTitle>
        <Card className="overflow-hidden">
          <ul className="divide-y divide-line/70">
            <Row icon={Wallet} tint="basil" title="Payments" sub="Confirm cash & bank transfers" badge={pending || null} onClick={() => navigate('/o/payments')} />
            <Row icon={BarChart3} tint="ocean" title="Analytics" sub="Revenue, dishes, ratings, games" onClick={() => navigate('/o/analytics')} />
            <Row icon={QrCode} tint="neutral" title="Table QR codes" sub="Print a code for every table" onClick={() => navigate('/o/qr')} />
            <Row icon={Gamepad2} tint="plum" title="Games settings" sub="Which games, prize, leaderboard" onClick={() => navigate('/o/games')} />
            <Row icon={SettingsIcon} tint="neutral" title="Settings" sub="Restaurant, WiFi, tables, AI scanner, demo" onClick={() => navigate('/o/settings')} />
          </ul>
        </Card>

        <SectionTitle>Help & account</SectionTitle>
        <Card className="overflow-hidden">
          <ul className="divide-y divide-line/70">
            <Row icon={CircleHelp} tint="saffron" title="Help & manual" sub="How every owner screen works" onClick={() => navigate('/help/owner')} />
            <Row
              icon={LogOut}
              title="Sign out"
              sub="Lock the owner app with your PIN"
              chevron={false}
              onClick={() => {
                setDevice({ ownerAuthed: false })
                navigate('/o', { replace: true })
                toast('Signed out')
              }}
            />
            <Row
              icon={Repeat}
              tint="tomato"
              title="Switch to diner mode"
              sub="Use this phone to scan a table and order"
              chevron={false}
              onClick={() => {
                resetDevice()
                navigate('/welcome', { replace: true })
              }}
            />
          </ul>
        </Card>
        <p className="mt-6 text-center text-[12px] text-ink-500">EmberTable for Android · demo data, nothing is charged or sent.</p>
      </Screen>
    </>
  )
}
