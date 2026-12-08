import { useEffect, useRef, useState } from 'react'
import { Banknote, ReceiptText, Split, UtensilsCrossed } from 'lucide-react'
import { formatINR } from '../../../data/menu.js'
import { pay } from '../../store/actions.js'
import { METHOD_LABEL, sessionBill } from '../../store/selectors.js'
import { useStore } from '../../store/store.js'
import { useSessionState } from '../../ui/hooks.js'
import StatusPill from '../../ui/StatusPill.jsx'
import { PAYMENT_STATUS } from '../../ui/status.js'
import { toast } from '../../ui/toast.js'
import GuestHeader from '../GuestHeader.jsx'
import { useGuest } from '../guestContext.js'
import { CARD, COMPANION_METHOD, COMPANION_TIP_PCT } from './billCopy.js'
import ItemizedBill from './ItemizedBill.jsx'
import MyPayments from './MyPayments.jsx'
import PayPanel from './PayPanel.jsx'
import PaySheet from './PaySheet.jsx'
import RatingCard from './RatingCard.jsx'
import ReceiptCard from './ReceiptCard.jsx'
import SplitSection from './SplitSection.jsx'
import TableStatus, { SettledBanner } from './TableStatus.jsx'
import { planSplit, tableGuests, tableProgress, tipFor, transferReference } from './split.js'

const DEFAULT_PREFS = { mode: null, people: null, tip: 10, method: 'card' }

/**
 * Guest Bill tab: the table's itemized bill (every order from every phone),
 * split it (pay all / equally / by item), tip, pay with one of five methods,
 * watch the table settle live, then rate the meal and email the receipt.
 */
export default function BillScreen() {
  const { table, sessionId, session, me, memberId, setTab, stateKey } = useGuest()
  const state = useStore()
  const bill = sessionBill(state, sessionId)
  const seats = state.tables[table]?.seats ?? 4
  // Payment ids restart after "Reset demo", so per-tab memory is scoped to this run of the demo.
  const run = stateKey ?? state.createdAt

  const [storedPrefs, setPrefs] = useSessionState(`et-bill-${table}-${run}`, DEFAULT_PREFS)
  const [myIds, setMyIds] = useSessionState(`et-mypay-${table}-${run}`, [])
  const [expanded, setExpanded] = useState(false)
  const [sheet, setSheet] = useState({ open: false, intent: null })
  const resultHeading = useRef(null)
  const listHeading = useRef(null)

  const prefs = { ...DEFAULT_PREFS, ...storedPrefs }
  const setPref = (patch) => setPrefs((p) => ({ ...DEFAULT_PREFS, ...p, ...patch }))

  const guests = tableGuests(session, me.guestId)
  const guestsById = Object.fromEntries(guests.map((g) => [g.id, g]))
  const maxPeople = Math.min(10, Math.max(2, guests.length, seats))
  const mode = prefs.mode ?? (guests.length > 1 ? 'equal' : 'full')
  const people = Math.min(maxPeople, Math.max(2, prefs.people ?? guests.length))
  const peopleOptions = Array.from({ length: maxPeople - 1 }, (_, i) => ({ value: i + 2, label: `${i + 2} people` }))

  const plan = planSplit({ bill, guests, mode, people, sessionId })
  const progress = tableProgress(bill, guests, plan)
  const reference = transferReference(bill)
  const isMine = (p) => p.guestId === me.guestId || myIds.includes(p.id)
  const myPayments = bill.payments.filter(isMine).reverse()
  const iPaid = myPayments.length > 0
  // Live, not one-way: ordering more after settling reopens the session.
  const settled = session?.status === 'paid' && bill.remaining === 0 && bill.pending === 0
  const n = table.slice(1)

  // Live: tell the guest when staff confirm their cash / bank transfer.
  // statusSig is 'P31:pending:cash|P32:paid:card' — a stable string, so the effect only runs on real changes.
  const statusSig = myPayments.map((p) => `${p.id}:${p.status}:${p.method}`).join('|')
  const seenStatus = useRef(null)
  useEffect(() => {
    const now = {}
    for (const entry of statusSig ? statusSig.split('|') : []) {
      const [id, status, method] = entry.split(':')
      now[id] = { status, method }
    }
    const prev = seenStatus.current
    seenStatus.current = now
    if (!prev) return
    for (const [id, { status, method }] of Object.entries(now)) {
      if (prev[id]?.status === 'pending' && status === 'paid') {
        toast(`Staff confirmed your ${method === 'cash' ? 'cash payment' : 'bank transfer'}`, { tone: 'success' })
      }
    }
  }, [statusSig])

  const wasSettled = useRef(settled)
  useEffect(() => {
    if (settled && !wasSettled.current) toast(`Table ${n} is settled. Thank you!`, { tone: 'success' })
    wasSettled.current = settled
  }, [settled, n])

  function openPay(slot) {
    if (!slot || slot.amount <= 0) return
    setSheet({
      open: true,
      intent: {
        key: `${Date.now()}-${slot.id}`,
        method: prefs.method,
        amount: slot.amount,
        tip: tipFor(slot.amount, prefs.tip, bill),
        tipPct: prefs.tip,
        guest: { id: slot.id, name: slot.name, isMe: slot.isMe },
        payerName: me.name || 'Guest',
        mode,
        reference,
      },
    })
  }

  function closeSheet(paid) {
    setSheet((s) => ({ ...s, open: false }))
    if (paid) setTimeout(() => resultHeading.current?.focus(), 60)
  }

  function joinRewards() {
    setSheet((s) => ({ ...s, open: false }))
    setTab('rewards')
  }

  /** Demo: a companion pays their open share from "their" phone. */
  function simulate(slot) {
    const method = COMPANION_METHOD[slot.name] ?? 'card'
    const tip = tipFor(slot.amount, COMPANION_TIP_PCT, bill)
    const res = pay({ table, sessionId, guestId: slot.id, guestName: slot.name, amount: slot.amount, tip, method, memberId: null, share: mode })
    if (!res) {
      toast('That payment didn’t go through. Try again.', { tone: 'warning' })
      return
    }
    listHeading.current?.focus({ preventScroll: true })
    if (res.status === 'paid') toast(`${slot.name} paid ${formatINR(slot.amount + tip)} by ${METHOD_LABEL[method]}`, { tone: 'success' })
    else toast(`${slot.name} chose ${METHOD_LABEL[method].toLowerCase()} for ${formatINR(slot.amount + tip)}. Waiting for staff.`)
  }

  if (!bill.orders.length) {
    return (
      <div>
        <GuestHeader title="Bill" subtitle="Nothing ordered yet" />
        <EmptyBill table={table} onMenu={() => setTab('menu')} />
      </div>
    )
  }

  let subtitle
  if (bill.total === 0) subtitle = 'Nothing to pay'
  else if (settled) subtitle = `${formatINR(bill.total)} · paid in full`
  else if (bill.remaining > 0) subtitle = `${formatINR(bill.remaining)} left of ${formatINR(bill.total)}`
  else subtitle = `${formatINR(bill.pending)} waiting for staff to confirm`

  const after = iPaid || settled
  const canPay = bill.remaining > 0

  const payBlock = canPay && (
    <>
      <SplitSection
        plan={plan}
        mode={mode}
        onMode={(m) => setPref({ mode: m })}
        people={people}
        onPeople={(p) => setPref({ people: p })}
        peopleOptions={peopleOptions}
        iPaid={iPaid}
        listHeadingRef={listHeading}
        onPayFor={openPay}
        onSimulate={simulate}
      />
      <PayPanel
        bill={bill}
        mine={plan.mine}
        mode={mode}
        tipPct={prefs.tip}
        onTip={(t) => setPref({ tip: t })}
        method={prefs.method}
        onMethod={(m) => setPref({ method: m })}
        memberId={memberId}
        onJoinRewards={joinRewards}
        onPay={() => openPay(plan.mine)}
      />
    </>
  )

  const itemized = (
    <ItemizedBill bill={bill} guestsById={guestsById} expanded={expanded} onToggle={() => setExpanded((v) => !v)} />
  )
  const status = (
    <TableStatus bill={bill} progress={progress} guestsById={guestsById} table={table} meId={me.guestId} myIds={myIds} />
  )
  const afterMeal = (
    <>
      <RatingCard table={table} sessionId={sessionId} guestId={me.guestId} />
      <ReceiptCard
        bill={bill}
        table={table}
        sessionId={sessionId}
        meId={me.guestId}
        isMine={isMine}
        guestsById={guestsById}
        memberId={memberId}
      />
    </>
  )
  // Paid earlier, but the table ordered more (session reopened): put this phone's new share first.
  const iOweAgain = iPaid && canPay && (plan.mine?.amount ?? 0) > 0

  return (
    <div>
      <GuestHeader
        title="Bill"
        subtitle={subtitle}
        right={settled ? <StatusPill meta={PAYMENT_STATUS.paid} className="mb-1">Settled</StatusPill> : null}
      />
      <div className="space-y-4 px-4 pt-4 pb-6">
        {settled && <SettledBanner bill={bill} table={table} />}

        {bill.total === 0 ? (
          <>
            <p className={`${CARD} text-sm text-ink-700`}>
              <span className="font-bold text-ink-900">Nothing to pay.</span> Everything on this bill is free with your Rewards.
            </p>
            {itemized}
          </>
        ) : after ? (
          <>
            {iPaid && (
              <MyPayments
                payments={myPayments}
                meId={me.guestId}
                guestsById={guestsById}
                reference={reference}
                memberId={memberId}
                onJoinRewards={joinRewards}
                headingRef={resultHeading}
              />
            )}
            {iOweAgain ? (
              <>
                {status}
                {payBlock}
                {itemized}
                {afterMeal}
              </>
            ) : (
              <>
                {afterMeal}
                {status}
                {payBlock}
                {itemized}
              </>
            )}
          </>
        ) : (
          <>
            {bill.payments.length > 0 && status}
            {itemized}
            {payBlock}
            {bill.payments.length === 0 && status}
          </>
        )}
      </div>

      {sheet.intent && (
        <PaySheet
          key={sheet.intent.key}
          open={sheet.open}
          intent={sheet.intent}
          table={table}
          sessionId={sessionId}
          memberId={memberId}
          onClose={closeSheet}
          onPaid={(id) => setMyIds((ids) => [...ids, id].slice(-20))}
          onJoinRewards={joinRewards}
        />
      )}
    </div>
  )
}

function EmptyBill({ table, onMenu }) {
  const points = [
    { Icon: Split, text: 'Split it equally, by what each person ordered, or pay it all' },
    { Icon: Banknote, text: 'Pay by cash, bank transfer, card, Apple Pay or Google Pay' },
    { Icon: ReceiptText, text: 'Get an itemized receipt by email' },
  ]
  return (
    <div className="px-4 pt-6 pb-6">
      <div className={`${CARD} p-6 text-center`}>
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-ocean-50 text-ocean-700 ring-1 ring-ocean-100" aria-hidden="true">
          <ReceiptText className="size-7" />
        </span>
        <h2 className="mt-4 font-display text-xl font-bold text-ink-900">Nothing to pay yet</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-700">
          Your bill appears here as soon as anyone at Table {table.slice(1)} orders. Every phone at the table adds to the same bill.
        </p>
        <button type="button" onClick={onMenu} className="btn-primary mt-5">
          <UtensilsCrossed className="size-4" aria-hidden="true" />
          Browse the menu
        </button>
      </div>
      <ul className="mt-5 space-y-2.5">
        {points.map(({ Icon, text }) => (
          <li key={text} className="flex items-start gap-3 text-sm leading-snug text-ink-700">
            <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-paper-2 text-ink-700" aria-hidden="true">
              <Icon className="size-4" />
            </span>
            <span className="pt-1.5">{text}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
