import { CheckCheck, ReceiptText } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { formatINR } from '../../../data/menu.js'
import { prefersReducedMotion } from '../../../lib/motion.js'
import { GuestAppBar, IconTile, PhoneFrame, TryHint } from '../../ui.jsx'
import EmailForm from './EmailForm.jsx'
import Inbox from './Inbox.jsx'
import RatingCard from './RatingCard.jsx'
import { DEFAULT_TO, MAX_RECEIPTS, OTHER_EMAILS, RECEIPT, SEND_DELAY, receiptEmail } from './receipt.js'

/** Post-meal phone (rating + "Email receipt to") beside a demo inbox where the receipt arrives. */
export default function ReceiptDemo() {
  const [receipts, setReceipts] = useState(() => [receiptEmail('r0', DEFAULT_TO, RECEIPT.time)])
  const [others, setOthers] = useState(() => OTHER_EMAILS.map((e) => ({ ...e, kind: 'note', to: DEFAULT_TO })))
  const [selectedId, setSelectedId] = useState('r0')
  const [sending, setSending] = useState(false)
  const [sentTo, setSentTo] = useState('')
  const timer = useRef(null)
  const nextId = useRef(1)

  useEffect(() => () => clearTimeout(timer.current), [])

  function deliver(to) {
    const id = `r${nextId.current++}`
    setReceipts((rs) =>
      [receiptEmail(id, to, 'Just now', { fresh: true }), ...rs.map((r) => ({ ...r, fresh: false }))].slice(0, MAX_RECEIPTS),
    )
    setSelectedId(id)
    setSending(false)
    setSentTo(to)
  }

  function send(to) {
    if (prefersReducedMotion()) {
      deliver(to)
      return
    }
    setSending(true)
    setSentTo('')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => deliver(to), SEND_DELAY)
  }

  function select(id) {
    setSelectedId(id)
    setOthers((os) => os.map((o) => (o.id === id ? { ...o, unread: false } : o)))
  }

  return (
    <div className="mx-auto max-w-6xl">
      <TryHint className="justify-center text-center">Tap a star to rate, or type an email and press Send</TryHint>
      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,330px)_minmax(0,1fr)] lg:gap-14">
        <PhoneFrame label="Guest phone after the meal" path="/thanks" screenClassName="h-[640px]">
          <div className="flex h-full flex-col">
            <GuestAppBar
              subtitle="Table 5 · Paid"
              right={
                <span className="chip shrink-0 bg-basil-50 text-basil-700 ring-1 ring-basil-200">
                  <CheckCheck className="size-3.5" aria-hidden="true" />
                  Paid
                </span>
              }
            />
            <div className="scroll-thin min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pt-4 pb-5">
              <RatingCard />
              <div className="rounded-3xl bg-white p-4 shadow-soft ring-1 ring-line">
                <div className="flex items-center gap-3">
                  <IconTile icon={ReceiptText} tint="plum" size="sm" />
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-ink-900">Your receipt</p>
                    <p className="mono text-[11px] text-ink-500">
                      {RECEIPT.orderId} · {formatINR(RECEIPT.total)} · {RECEIPT.items.length} items
                    </p>
                  </div>
                </div>
                <EmailForm onSend={send} sending={sending} sentTo={sentTo} />
              </div>
            </div>
          </div>
        </PhoneFrame>
        <Inbox emails={[...receipts, ...others]} selectedId={selectedId} onSelect={select} />
      </div>
    </div>
  )
}
