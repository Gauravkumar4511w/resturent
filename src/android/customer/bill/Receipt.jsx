// Email the itemised receipt (demo: recorded, nothing is sent) and preview the email.
import { useState } from 'react'
import { Mail, Send } from 'lucide-react'
import { setDevice } from '../../device.js'
import { sendReceipt } from '../../store/actions.js'
import { METHOD_LABEL, formatINR, tableLabel } from '../../store/selectors.js'
import { toast } from '../../ui/toast.js'
import { Button, Card, TextField, Tile } from '../../ui/kit.jsx'
import { fmtDateTime } from '../format.js'
import { EMAIL_RE, billLineMeta } from './split.js'

function Line({ label, value, strong = false }) {
  return (
    <div className={strong ? 'flex justify-between text-[14px] font-extrabold text-ink-900' : 'flex justify-between text-[13px] text-ink-700'}>
      <span>{label}</span>
      <span className="font-gmono">{value}</span>
    </div>
  )
}

function EmailPreview({ s, bill, table, email, at, guestName, myPayments }) {
  return (
    <Card className="mt-3 overflow-hidden" aria-label="Receipt email preview">
      <dl className="space-y-0.5 border-b border-line/70 bg-canvas-2 px-4 py-3 text-[12.5px] text-ink-700">
        <div className="flex gap-2">
          <dt className="w-14 shrink-0 font-bold text-ink-500">From</dt>
          <dd className="truncate">{s.restaurant.name} &lt;receipts@embertable.app&gt;</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-14 shrink-0 font-bold text-ink-500">To</dt>
          <dd className="truncate font-semibold text-ink-900">{email}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-14 shrink-0 font-bold text-ink-500">Subject</dt>
          <dd>
            Your receipt · {s.restaurant.name} · {tableLabel(table)}
          </dd>
        </div>
      </dl>
      <div className="px-4 py-4">
        <p className="text-center text-2xl" aria-hidden="true">
          {s.restaurant.emoji ?? '🔥'}
        </p>
        <p className="text-center text-[16px] font-extrabold tracking-[-0.02em] text-ink-900">{s.restaurant.name}</p>
        <p className="text-center text-[12px] text-ink-500">{s.restaurant.address}</p>
        <p className="mt-3 text-[13.5px] text-ink-800">Thanks for dining with us{guestName && guestName !== 'Guest' ? `, ${guestName}` : ''}! Here’s your receipt.</p>
        <p className="mt-1 text-[12px] text-ink-500">
          {fmtDateTime(at)} · {tableLabel(table)} · Orders {bill.orders.map((o) => o.id).join(', ')}
        </p>
        <ul className="mt-3 space-y-1 border-y border-dashed border-line-strong py-2.5">
          {bill.lines.map((l) => {
            const meta = billLineMeta(l)
            return (
              <li key={l.lineId} className="flex justify-between gap-3 text-[13px] text-ink-800">
                <span className="min-w-0">
                  {l.qty}× {l.name}
                  {meta && <span className="block text-[11.5px] text-ink-500">{meta}</span>}
                </span>
                <span className="font-gmono">{l.unit ? formatINR(l.unit * l.qty) : 'Free'}</span>
              </li>
            )
          })}
        </ul>
        <div className="mt-2.5 space-y-1">
          <Line label="Subtotal" value={formatINR(bill.subtotal)} />
          <Line label={`GST (${Math.round((s.restaurant.taxRate ?? 0.05) * 100)}%)`} value={formatINR(bill.tax)} />
          <Line label="Total" value={formatINR(bill.total)} strong />
          {myPayments.map((p) => (
            <Line key={p.id} label={`You paid · ${METHOD_LABEL[p.method] ?? p.method}${p.status === 'pending' ? ' (awaiting confirmation)' : ''}`} value={formatINR(p.amount + p.tip)} />
          ))}
          <Line label="Table still owes" value={formatINR(bill.remaining)} />
        </div>
        <p className="mt-4 rounded-xl bg-canvas-2 px-3 py-2 text-center text-[11.5px] text-ink-500">Demo receipt — no email was actually sent.</p>
      </div>
    </Card>
  )
}

export default function Receipt({ c, bill }) {
  const { s, me, table, session, guest } = c
  const last = [...s.receipts].reverse().find((r) => r.sessionId === session.id && r.guestId === me.guestId)
  const [email, setEmail] = useState(me.email || last?.email || '')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(last ? { email: last.email, at: last.at } : null)
  const [editing, setEditing] = useState(!last)
  const myPayments = bill.payments.filter((p) => p.guestId === me.guestId)

  const submit = (e) => {
    e.preventDefault()
    const clean = email.trim()
    if (!EMAIL_RE.test(clean)) {
      setError('Please enter a valid email, like name@example.com.')
      return
    }
    sendReceipt({ table, sessionId: session.id, guestId: me.guestId, email: clean })
    setDevice({ email: clean })
    setSent({ email: clean, at: Date.now() })
    setEditing(false)
    toast(`Receipt sent to ${clean}`, { tone: 'success' })
  }

  return (
    <Card className="p-4">
      <div className="flex items-center gap-3">
        <Tile tint="ocean" icon={Mail} />
        <div className="min-w-0">
          <h2 className="text-[16px] font-extrabold tracking-[-0.02em] text-ink-900">Email my receipt</h2>
          <p className="text-[13px] text-ink-500">An itemised copy for your records.</p>
        </div>
      </div>
      {editing ? (
        <form onSubmit={submit} className="mt-3 flex items-start gap-2" noValidate>
          <TextField
            className="min-w-0 flex-1"
            label="Email address"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setError('')
            }}
            error={error}
          />
          <Button type="submit" className="mt-[26px] h-[50px]" icon={Send}>
            Send
          </Button>
        </form>
      ) : (
        <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-basil-50 px-3.5 py-2.5 ring-1 ring-basil-200" role="status">
          <p className="min-w-0 truncate text-[13.5px] font-semibold text-ink-800">Sent to {sent.email}</p>
          <Button variant="ghost" size="sm" className="-mr-2" onClick={() => setEditing(true)}>
            Send again
          </Button>
        </div>
      )}
      {sent && !editing && <EmailPreview s={s} bill={bill} table={table} email={sent.email} at={sent.at} guestName={guest?.name || me.name} myPayments={myPayments} />}
    </Card>
  )
}
