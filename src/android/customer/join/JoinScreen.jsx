// Join the table: scan the QR (or type the code, or pick the table) → optional name → menu.
import { useMemo, useState } from 'react'
import { ArrowRight, Hash, Repeat, UtensilsCrossed } from 'lucide-react'
import { resetDevice, setDevice } from '../../device.js'
import { joinTable } from '../../store/actions.js'
import { parseTableCode, tableLabel } from '../../store/selectors.js'
import { navigate, useRoute } from '../../ui/nav.js'
import { haptic } from '../../ui/hooks.js'
import { toast } from '../../ui/toast.js'
import { AppBar, Button, Card, Screen, SectionTitle, TextField } from '../../ui/kit.jsx'
import { cx } from '../../ui/tints.js'
import { HelpAction } from '../parts.jsx'
import QrScanner from './QrScanner.jsx'
import NameStep from './NameStep.jsx'

const byNumber = (a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1))

/** ?table=T5 on the page URL (a scanned QR link) or in the hash route. */
function deepLinkTable(query, s) {
  const fromSearch = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('table') : null
  return parseTableCode(query.table || fromSearch || '', s)
}

function TableGrid({ s, onPick }) {
  const tables = Object.values(s.tables).sort(byNumber)
  return (
    <ul className="grid grid-cols-4 gap-2.5" aria-label="Tables">
      {tables.map((t) => {
        const sess = t.sessionId ? s.sessions[t.sessionId] : null
        const here = sess && sess.status !== 'closed' ? sess.guests.length : 0
        const status = here ? `${here} seated` : 'Free'
        return (
          <li key={t.id}>
            <button
              type="button"
              onClick={() => onPick(t.id)}
              aria-label={`${tableLabel(t.id)}, ${t.seats} seats, ${status.toLowerCase()}`}
              className="flex h-[76px] w-full cursor-pointer flex-col items-center justify-center rounded-2xl bg-white shadow-clay ring-1 ring-line transition hover:ring-tomato-300 active:scale-95"
            >
              <span className="font-gmono text-[22px] leading-none font-bold text-ink-900">{t.id.slice(1)}</span>
              <span className={cx('mt-1.5 text-[11px] leading-none font-semibold', here ? 'text-tomato-700' : 'text-ink-500')}>{status}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export default function JoinScreen({ c }) {
  const { s, me } = c
  const { query } = useRoute()
  const linked = useMemo(() => deepLinkTable(query, s), [query, s])
  const [code, setCode] = useState(() => (linked ? linked.slice(1) : ''))
  const [codeError, setCodeError] = useState('')
  const [table, setTable] = useState(null)
  const [busy, setBusy] = useState(false)

  const choose = (id) => {
    haptic(12)
    setCodeError('')
    setTable(id)
  }

  const onScan = (text) => {
    const id = parseTableCode(text, s)
    if (!id) return false
    choose(id)
    return true
  }

  const submitCode = (e) => {
    e.preventDefault()
    const id = parseTableCode(code, s)
    if (!id) {
      setCodeError(code.trim() ? `We couldn’t find table “${code.trim()}”. Check the number on your table’s stand.` : 'Type the number on your table, like 5 or T5.')
      return
    }
    choose(id)
  }

  const join = (name) => {
    setBusy(true)
    const clean = name.trim().slice(0, 24)
    const res = joinTable({ table, guestId: me.guestId, name: clean || 'Guest' })
    setBusy(false)
    if (!res) {
      toast('That table isn’t available right now. Please ask a member of staff.', { tone: 'error' })
      setTable(null)
      return
    }
    setDevice({ table, sessionId: res.sessionId, name: clean })
    navigate('/c/menu', { replace: true })
    toast(`You’re at ${tableLabel(table)} · ${s.restaurant.name}`, { tone: 'success' })
  }

  if (table) return <NameStep s={s} table={table} defaultName={me.name} busy={busy} onBack={() => setTable(null)} onJoin={join} />

  return (
    <>
      <AppBar large kicker={`${s.restaurant.emoji ?? '🔥'} ${s.restaurant.name}`} title="Find your" accent="table" actions={<HelpAction />} />
      <Screen padded={false} className="px-4 pt-3 pb-10">
        <QrScanner onCode={onScan} />

        {linked && (
          <Card tint="basil" className="mt-3 p-4">
            <div className="flex items-center gap-3">
              <UtensilsCrossed className="size-6 shrink-0 text-basil-700" aria-hidden="true" />
              <p className="min-w-0 flex-1 text-[14px] font-semibold text-ink-800">Your link is for {tableLabel(linked)}.</p>
              <Button size="sm" iconRight={ArrowRight} onClick={() => choose(linked)}>
                Continue
              </Button>
            </div>
          </Card>
        )}

        <SectionTitle>Or type your table code</SectionTitle>
        <form onSubmit={submitCode} className="flex items-start gap-2" noValidate>
          <TextField
            className="min-w-0 flex-1"
            label="Table code"
            prefix={<Hash className="size-4" aria-hidden="true" />}
            placeholder="e.g. T5 or 5"
            value={code}
            onChange={(e) => {
              setCode(e.target.value)
              setCodeError('')
            }}
            error={codeError}
            hint={codeError ? undefined : 'It’s printed under the QR code on your table.'}
            autoCapitalize="characters"
            autoComplete="off"
            enterKeyHint="go"
            maxLength={40}
          />
          <Button type="submit" className="mt-[26px] h-[50px]">
            Go
          </Button>
        </form>

        <SectionTitle>Or pick your table</SectionTitle>
        <TableGrid s={s} onPick={choose} />

        <div className="mt-8 flex justify-center">
          <Button
            variant="ghost"
            icon={Repeat}
            onClick={() => {
              resetDevice()
              navigate('/welcome', { replace: true })
            }}
          >
            Not dining? Switch role
          </Button>
        </div>
      </Screen>
    </>
  )
}
