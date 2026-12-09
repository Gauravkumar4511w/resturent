// My table & profile: restaurant + table, who's here, rename yourself, WiFi, leave, switch role.
import { useState } from 'react'
import { DoorOpen, MapPin, Pencil, Repeat } from 'lucide-react'
import { resetDevice, setDevice } from '../../device.js'
import { leaveTable, renameGuest } from '../../store/actions.js'
import { fmtTime, tableLabel } from '../../store/selectors.js'
import { goBack, navigate } from '../../ui/nav.js'
import { toast } from '../../ui/toast.js'
import { AppBar, Avatar, Button, Card, Dialog, Pill, Screen, SectionTitle, TextField } from '../../ui/kit.jsx'
import { tintFor } from '../../ui/tints.js'
import { emptyCart } from '../cart/useCart.js'
import { HelpAction, WifiCard } from '../parts.jsx'

export default function TableScreen({ c }) {
  const { s, me, table, session, guest } = c
  const [name, setName] = useState(guest?.name ?? me.name ?? '')
  const [confirm, setConfirm] = useState(null) // 'leave' | 'switch'
  const label = tableLabel(table)
  const dirty = name.trim() && name.trim() !== guest?.name

  const saveName = (e) => {
    e.preventDefault()
    const clean = name.trim().slice(0, 24)
    if (!clean) return
    renameGuest({ sessionId: session.id, guestId: me.guestId, name: clean })
    setDevice({ name: clean })
    toast(`Your table now sees you as ${clean}`, { tone: 'success' })
  }

  const leave = () => {
    const sessionId = session.id
    emptyCart()
    setDevice({ table: null, sessionId: null })
    leaveTable({ sessionId, guestId: me.guestId })
    navigate('/c/join', { replace: true })
    toast(`You left ${label}. Come back any time!`)
  }

  const switchRole = () => {
    const sessionId = session.id
    emptyCart()
    resetDevice()
    leaveTable({ sessionId, guestId: me.guestId })
    navigate('/welcome', { replace: true })
  }

  return (
    <>
      <AppBar title="My" accent="table" onBack={() => goBack('/c/menu')} actions={<HelpAction />} />
      <Screen>
        <Card tint="tomato" className="p-5">
          <div className="flex items-start gap-4">
            <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-white font-gmono text-[30px] font-bold text-ink-900 shadow-clay ring-1 ring-line" aria-hidden="true">
              {table.slice(1)}
            </span>
            <div className="min-w-0">
              <p className="font-gmono text-[11px] font-semibold tracking-[0.14em] text-tomato-700 uppercase">You’re at</p>
              <h2 className="text-[24px] leading-tight font-extrabold tracking-[-0.03em] text-ink-900">{label}</h2>
              <p className="mt-0.5 text-[13.5px] text-ink-700">
                {s.restaurant.name} · seated since {fmtTime(session.openedAt)}
              </p>
            </div>
          </div>
          <p className="mt-3 flex items-start gap-1.5 text-[13px] text-ink-700">
            <MapPin className="mt-0.5 size-4 shrink-0 text-tomato-700" aria-hidden="true" />
            {s.restaurant.tagline} · {s.restaurant.address}
          </p>
        </Card>

        <SectionTitle>At this table · {session.guests.length}</SectionTitle>
        <Card className="overflow-hidden">
          <ul className="divide-y divide-line/70">
            {session.guests.map((g) => (
              <li key={g.id} className="flex items-center gap-3 px-4 py-3">
                <Avatar name={g.name} tint={tintFor(g.id)} bot={g.bot} />
                <p className="min-w-0 flex-1 truncate text-[15px] font-semibold text-ink-900">{g.name}</p>
                {g.id === me.guestId ? <Pill tint="tomato">You</Pill> : g.bot ? <Pill tint="neutral">Demo companion</Pill> : <Pill tint="ocean">On their phone</Pill>}
              </li>
            ))}
          </ul>
        </Card>
        <p className="mt-2 px-1 text-[12.5px] text-ink-500">Demo companions fill empty seats so you can try games and bill splitting on your own. A real phone joining takes their seat.</p>

        <SectionTitle>Your name</SectionTitle>
        <form onSubmit={saveName} className="flex items-start gap-2">
          <TextField className="min-w-0 flex-1" label="Shown to your table and the staff" value={name} onChange={(e) => setName(e.target.value)} maxLength={24} autoComplete="given-name" />
          <Button type="submit" variant="tonal" icon={Pencil} className="mt-[26px] h-[50px]" disabled={!dirty}>
            Save
          </Button>
        </form>

        <SectionTitle>Guest WiFi</SectionTitle>
        <WifiCard wifi={s.restaurant.wifi} />

        <SectionTitle>This phone</SectionTitle>
        <div className="flex flex-col gap-2.5">
          <Button variant="danger" block icon={DoorOpen} onClick={() => setConfirm('leave')}>
            Leave {label}
          </Button>
          <Button variant="light" block icon={Repeat} onClick={() => setConfirm('switch')}>
            Switch role
          </Button>
        </div>
      </Screen>

      <Dialog
        open={confirm === 'leave'}
        onClose={() => setConfirm(null)}
        title={`Leave ${label}?`}
        actions={
          <>
            <Button variant="ghost" onClick={() => setConfirm(null)}>
              Stay
            </Button>
            <Button onClick={leave}>Leave table</Button>
          </>
        }
      >
        Your table mates can keep ordering and paying. Anything still in your cart will be cleared (redeemed rewards go back to your points).
      </Dialog>
      <Dialog
        open={confirm === 'switch'}
        onClose={() => setConfirm(null)}
        title="Switch role?"
        actions={
          <>
            <Button variant="ghost" onClick={() => setConfirm(null)}>
              Cancel
            </Button>
            <Button onClick={switchRole}>Switch</Button>
          </>
        }
      >
        This phone leaves {label} and goes back to the start screen, where you can choose “I run a restaurant”.
      </Dialog>
    </>
  )
}
