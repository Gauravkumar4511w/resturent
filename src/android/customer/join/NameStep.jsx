// Join step 2: "You're at Table 5" + an optional name, so the table and the waiter know you.
import { useState } from 'react'
import { ArrowRight, Users } from 'lucide-react'
import { tableLabel } from '../../store/selectors.js'
import { AppBar, Avatar, Button, Card, Screen, TextField } from '../../ui/kit.jsx'
import { tintFor } from '../../ui/tints.js'
import { HelpAction } from '../parts.jsx'
import { listNames } from '../format.js'

const whoIsHere = (guests) => `${listNames(guests.map((g) => g.name))} ${guests.length === 1 ? 'is' : 'are'} already here.`

export default function NameStep({ s, table, defaultName = '', busy, onBack, onJoin }) {
  const [name, setName] = useState(defaultName)
  const t = s.tables[table]
  const sess = t?.sessionId ? s.sessions[t.sessionId] : null
  const guests = sess && sess.status !== 'closed' ? sess.guests : []

  return (
    <>
      <AppBar title="Almost" accent="there" onBack={onBack} actions={<HelpAction />} />
      <Screen padded={false} className="px-4 pt-3 pb-10">
        <Card tint="tomato" className="p-5">
          <p className="font-gmono text-[11px] font-semibold tracking-[0.14em] text-tomato-700 uppercase">{s.restaurant.name}</p>
          <div className="mt-2 flex items-end justify-between gap-3">
            <h2 className="text-[30px] leading-none font-extrabold tracking-[-0.04em] text-ink-900">
              You’re at <em className="accent text-tomato-700">{tableLabel(table)}</em>
            </h2>
            <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-white font-gmono text-[30px] font-bold text-ink-900 shadow-clay ring-1 ring-line" aria-hidden="true">
              {table.slice(1)}
            </span>
          </div>
          <p className="mt-2 text-[13.5px] text-ink-700">{t?.seats ?? 4} seats · Not your table? Go back and pick another.</p>
          {guests.length > 0 && (
            <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white/80 p-3 ring-1 ring-tomato-200">
              <div className="flex -space-x-2">
                {guests.slice(0, 4).map((g) => (
                  <Avatar key={g.id} name={g.name} tint={tintFor(g.id)} size="sm" />
                ))}
              </div>
              <p className="min-w-0 flex-1 text-[13px] leading-snug font-semibold text-ink-800">{whoIsHere(guests)}</p>
            </div>
          )}
        </Card>

        <form
          className="mt-5"
          onSubmit={(e) => {
            e.preventDefault()
            onJoin(name)
          }}
        >
          <TextField
            label="Your name (optional)"
            placeholder="e.g. Aarav"
            value={name}
            onChange={(e) => setName(e.target.value)}
            hint="So your table mates and the waiter know who ordered what."
            autoComplete="given-name"
            enterKeyHint="go"
            maxLength={24}
            data-autofocus
          />
          <Button type="submit" block size="lg" className="mt-5" iconRight={ArrowRight} loading={busy}>
            Open the menu
          </Button>
          <Button variant="ghost" block className="mt-2" icon={Users} onClick={() => onJoin('')}>
            Skip — join as “Guest”
          </Button>
        </form>
      </Screen>
    </>
  )
}
