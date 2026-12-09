import { CheckCheck, ReceiptText } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { formatINR } from '../../../data/menu.js'
import { prefersReducedMotion } from '../../../lib/motion.js'
import { GuestAppBar, IconTile, Phone3D } from '../../ui/primitives.jsx'
import EmailForm from './EmailForm.jsx'
import Inbox from './Inbox.jsx'
import RatingCard from './RatingCard.jsx'
import { DEFAULT_TO, MAX_RECEIPTS, OTHER_EMAILS, RECEIPT, SEND_DELAY, receiptEmail } from './receipt.js'

/**
 * Post-meal phone (one-tap rating + "Email receipt to") beside a demo inbox where the
 * receipt lands and prints out in 3D. Nothing is sent anywhere.
 */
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
    setReceipts((rs) => [receiptEmail(id, to, 'Just now', { fresh: true }), ...rs.map((r) => ({ ...r, fresh: false }))].slice(0, MAX_RECEIPTS))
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
    <div className="mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,330px)] lg:gap-14">
      <div className="lg:order-2 lg:pt-6">
        <Phone3D label="Guest phone after the meal" path="/thanks" screenClassName="h-[620px]" restX={4} restY={-12}>
          <div className="flex h-full flex-col">
            <GuestAppBar
              subtitle="Table 5 · Paid"
              right={
                <span className="pill shrink-0 bg-basil-50 text-basil-700 ring-1 ring-basil-200">
                  <CheckCheck className="size-3.5" aria-hidden="true" />
                  Paid
                </span>
              }
            />
            <div className="scroll-thin min-h-0 flex-1 space-y-4 overflow-x-hidden overflow-y-auto px-4 pt-4 pb-5">
              <RatingCard />
              <div className="rounded-3xl bg-white p-4 shadow-clay ring-1 ring-line">
                <div className="flex items-center gap-3">
                  <IconTile icon={ReceiptText} tint="plum" size="sm" />
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-ink-900">Your receipt</p>
                    <p className="gmono text-[11px] text-ink-500">
                      {RECEIPT.orderId} · {formatINR(RECEIPT.total)} · {RECEIPT.items.length} dishes
                    </p>
                  </div>
                </div>
                <EmailForm onSend={send} sending={sending} sentTo={sentTo} />
              </div>
            </div>
          </div>
        </Phone3D>
      </div>
      <div className="mx-auto w-full max-w-2xl lg:order-1 lg:max-w-none">
        <Inbox emails={[...receipts, ...others]} selectedId={selectedId} onSelect={select} />
      </div>
    </div>
  )
}
