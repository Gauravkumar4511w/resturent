import { useId, useRef, useState } from 'react'
import { ChevronDown, Mail, Send } from 'lucide-react'
import { prefersReducedMotion } from '../../../lib/motion.js'
import { sendReceipt } from '../../store/actions.js'
import { useStore } from '../../store/store.js'
import { CARD, CARD_TITLE } from './billCopy.js'
import { receiptSnapshot } from './receipt.js'
import ReceiptEmail from './ReceiptEmail.jsx'
import { EMAIL_RE } from './split.js'

/**
 * "Email my receipt": validates the address, records it with sendReceipt(),
 * then shows the itemized email it would send. Demo: nothing leaves the browser.
 */
export default function ReceiptCard({ bill, table, sessionId, meId, isMine, guestsById, memberId }) {
  const id = useId()
  const sent = useStore((s) => s.receipts.filter((r) => r.sessionId === sessionId && r.guestId === meId))
  const restaurant = useStore((s) => s.restaurant.name)
  const memberPoints = useStore((s) => (memberId ? (s.loyalty.members[memberId]?.points ?? null) : null))
  const latest = sent[sent.length - 1] ?? null
  const [value, setValue] = useState(() => latest?.email ?? '')
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [showPreview, setShowPreview] = useState(false)
  const previewRef = useRef(null)

  function submit(e) {
    e.preventDefault()
    const address = value.trim()
    if (!address) {
      setError('Type an email address first.')
      return
    }
    if (!EMAIL_RE.test(address)) {
      setError('That doesn’t look like an email address. Try you@example.com.')
      return
    }
    setError('')
    const rid = sendReceipt({ table, sessionId, guestId: meId, email: address })
    if (!rid) {
      setError('Couldn’t send the receipt. Try again.')
      return
    }
    setStatus(`Sent to ${address}. Here’s the email.`)
    setShowPreview(true)
    requestAnimationFrame(() =>
      previewRef.current?.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' }),
    )
  }

  const message = error || status
  const snap = latest ? receiptSnapshot(bill, latest.at, isMine) : null

  return (
    <section aria-labelledby={`${id}-title`} className={CARD}>
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-ocean-100 text-ocean-700" aria-hidden="true">
          <Mail className="size-5" />
        </span>
        <div className="min-w-0">
          <h2 id={`${id}-title`} className={CARD_TITLE}>
            Digital receipt
          </h2>
          <p className="text-xs leading-snug text-ink-500">Itemized, with GST, tips and every payment at the table.</p>
        </div>
      </div>

      <form noValidate onSubmit={submit} className="mt-4">
        <label htmlFor={`${id}-email`} className="text-sm font-bold text-ink-900">
          Email my receipt
        </label>
        <div className="mt-1.5 flex gap-2">
          <input
            id={`${id}-email`}
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            placeholder="you@example.com"
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              if (error) setError('')
              if (status) setStatus('')
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={`${id}-status ${id}-note`}
            className="min-w-0 flex-1 rounded-full bg-paper px-4 py-2.5 text-sm text-ink-900 ring-1 ring-line-strong placeholder:text-ink-500 aria-invalid:ring-2 aria-invalid:ring-tomato-600"
          />
          <button
            type="submit"
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-tomato-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-tomato-700 active:scale-[0.98]"
          >
            <Send className="size-4" aria-hidden="true" />
            {latest ? 'Send again' : 'Send'}
          </button>
        </div>
        <p
          id={`${id}-status`}
          aria-live="polite"
          className={`mt-1.5 min-h-[1.25em] text-xs leading-snug font-semibold wrap-anywhere ${error ? 'text-tomato-700' : 'text-basil-700'}`}
        >
          {message}
        </p>
        <p id={`${id}-note`} className="text-[11px] leading-snug text-ink-500">
          Demo — nothing is actually sent. The email appears below instead.
        </p>
      </form>

      {latest && (
        <button
          type="button"
          aria-expanded={showPreview}
          aria-controls={`${id}-preview`}
          onClick={() => setShowPreview((v) => !v)}
          className="mt-3 inline-flex max-w-full cursor-pointer items-start gap-1 rounded-md py-1 text-left text-[13px] font-bold text-ocean-700 underline-offset-2 hover:underline"
        >
          <span className="min-w-0 wrap-anywhere">{showPreview ? 'Hide the email' : `Show the email sent to ${latest.email}`}</span>
          <ChevronDown className={`size-4 shrink-0 transition-transform ${showPreview ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      )}
      <div id={`${id}-preview`} hidden={!showPreview}>
        {showPreview && latest && snap && (
          <ReceiptEmail
          articleRef={previewRef}
          receipt={latest}
          snap={snap}
          restaurant={restaurant}
          table={table}
          guestsById={guestsById}
          meId={meId}
          isMine={isMine}
          memberPoints={memberPoints}
          />
        )}
      </div>
    </section>
  )
}
