// Settings cards: restaurant profile, guest WiFi, tables & seats, demo controls.
import { useState } from 'react'
import { Save, ChevronDown } from 'lucide-react'
import { Card, Button, TextField, Stepper, Switch, Segmented } from '../../ui/kit.jsx'
import { toast } from '../../ui/toast.js'
import { cx } from '../../ui/tints.js'
import { getState } from '../../store/store.js'
import { updateRestaurant, setTableCount, setTableSeats, setSettings } from '../../store/actions.js'
import { tableLabel } from '../lib/owner.js'

export function ProfileCard() {
  const [f, setF] = useState(() => {
    const r = getState().restaurant
    return { name: r.name, tagline: r.tagline ?? '', address: r.address ?? '', phone: r.phone ?? '', gst: String(Math.round((r.taxRate ?? 0.05) * 1000) / 10) }
  })
  const [err, setErr] = useState({})
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const save = (e) => {
    e.preventDefault()
    const gst = Number(f.gst)
    const next = {}
    if (f.name.trim().length < 2) next.name = 'Enter the restaurant’s name.'
    if (!f.gst.trim() || !Number.isFinite(gst) || gst < 0 || gst > 28) next.gst = 'GST is a percent from 0 to 28.'
    setErr(next)
    if (Object.keys(next).length) return
    updateRestaurant({ name: f.name.trim(), tagline: f.tagline.trim(), address: f.address.trim(), phone: f.phone.trim(), taxRate: Math.round(gst * 10) / 1000 })
    toast('Restaurant details saved', { tone: 'success' })
  }

  return (
    <Card className="p-4">
      <form onSubmit={save} className="space-y-3.5">
        <TextField label="Restaurant name" value={f.name} onChange={set('name')} error={err.name} maxLength={40} />
        <TextField label="Tagline" value={f.tagline} onChange={set('tagline')} maxLength={60} />
        <TextField label="Address" value={f.address} onChange={set('address')} maxLength={100} />
        <TextField label="Phone" type="tel" inputMode="tel" value={f.phone} onChange={set('phone')} maxLength={20} />
        <TextField label="GST rate (%)" inputMode="decimal" value={f.gst} onChange={(e) => setF({ ...f, gst: e.target.value.replace(/[^\d.]/g, '').slice(0, 4) })} error={err.gst} hint={err.gst ? undefined : 'Added to every bill. Restaurants usually charge 5%.'} />
        <Button type="submit" icon={Save} block>
          Save details
        </Button>
      </form>
    </Card>
  )
}

export function WifiCard() {
  const [f, setF] = useState(() => ({ ...getState().restaurant.wifi }))
  const save = (e) => {
    e.preventDefault()
    if (!f.ssid.trim()) return toast('Enter the WiFi name', { tone: 'error' })
    updateRestaurant({ wifi: { ssid: f.ssid.trim(), password: f.password } })
    toast('Guest WiFi saved — diners see it in the app', { tone: 'success' })
  }
  return (
    <Card className="p-4">
      <form onSubmit={save} className="space-y-3.5">
        <TextField label="WiFi name" value={f.ssid} onChange={(e) => setF({ ...f, ssid: e.target.value })} maxLength={32} autoComplete="off" />
        <TextField label="WiFi password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} maxLength={63} autoComplete="off" hint="Guests copy it with one tap." />
        <Button type="submit" variant="light" icon={Save} block>
          Save WiFi
        </Button>
      </form>
    </Card>
  )
}

export function TablesCard({ s }) {
  const [open, setOpen] = useState(false)
  const ids = Object.keys(s.tables).sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))
  const busy = ids.filter((id) => s.tables[id].sessionId).length

  const changeCount = (n) => {
    setTableCount(n)
    const now = Object.keys(getState().tables).length
    if (now > n) toast('Tables with guests can’t be removed — close them first', { tone: 'error' })
    else toast(`${now} tables`)
  }

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[15px] font-semibold text-ink-900">Number of tables</p>
          <p className="text-[13px] text-ink-500">{busy} in use now · each gets its own QR code</p>
        </div>
        <Stepper value={ids.length} min={1} max={40} label="Number of tables" onChange={changeCount} />
      </div>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="mt-3 flex min-h-11 w-full cursor-pointer items-center justify-between rounded-2xl bg-canvas-2 px-3.5 text-[14px] font-bold text-ink-800 ring-1 ring-line">
        Seats per table
        <ChevronDown className={cx('size-5 transition', open && 'rotate-180')} aria-hidden="true" />
      </button>
      {open && (
        <ul className="mt-2 divide-y divide-line/70">
          {ids.map((id) => (
            <li key={id} className="flex items-center justify-between gap-3 py-2">
              <span className="text-[14.5px] font-semibold text-ink-900">{tableLabel(id)}</span>
              <Stepper size="sm" value={s.tables[id].seats} min={1} max={20} label={`Seats at ${tableLabel(id)}`} onChange={(n) => setTableSeats(id, n)} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export function DemoCard({ s }) {
  return (
    <Card className="space-y-4 p-4">
      <Switch checked={!!s.settings.autopilot} onChange={(v) => setSettings({ autopilot: v })} label="Autopilot" description="Pretend staff send orders, cook, serve and confirm payments on their own. Turn off to do it all yourself." />
      <div>
        <p className="text-[15px] font-semibold text-ink-900">Kitchen speed</p>
        <p className="mb-2 text-[13px] text-ink-500">15× makes a 12-minute dish ready in under a minute.</p>
        <Segmented
          label="Kitchen speed"
          value={s.settings.speed >= 15 ? 15 : 1}
          onChange={(v) => setSettings({ speed: v })}
          options={[
            { id: 1, label: '1× real time' },
            { id: 15, label: '15× fast demo' },
          ]}
        />
      </div>
      <Switch checked={!!s.settings.companions} onChange={(v) => setSettings({ companions: v })} label="Demo companions" description="Fill empty seats at a newly opened table with pretend guests to play games with." />
    </Card>
  )
}
