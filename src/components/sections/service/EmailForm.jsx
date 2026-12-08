import { LoaderCircle, Send } from 'lucide-react'
import { useId, useState } from 'react'
import { EMAIL_RE } from './receipt.js'

/** "Email receipt to" + Send. Demo only: the email just appears in the inbox beside it. */
export default function EmailForm({ onSend, sending, sentTo }) {
  const id = useId()
  const [value, setValue] = useState('')
  const [error, setError] = useState('')

  function submit(e) {
    e.preventDefault()
    if (sending) return
    const address = value.trim()
    if (!address) {
      setError('Type an email address first.')
      return
    }
    if (!EMAIL_RE.test(address)) {
      setError('That doesn’t look like an email. Try you@example.com.')
      return
    }
    setError('')
    onSend(address)
  }

  let status = ''
  if (error) status = error
  else if (sending) status = 'Sending…'
  else if (sentTo) status = `Sent to ${sentTo}. It’s in the inbox.`

  return (
    <form noValidate onSubmit={submit} className="mt-4">
      <label htmlFor={id} className="text-[12px] font-bold text-ink-900">
        Email receipt to
      </label>
      <div className="mt-1.5 flex gap-2">
        <input
          id={id}
          type="email"
          inputMode="email"
          autoComplete="off"
          spellCheck={false}
          placeholder="you@example.com"
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            if (error) setError('')
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-status ${id}-note`}
          className="min-w-0 flex-1 rounded-full bg-paper px-3.5 py-2 text-[13px] text-ink-900 ring-1 ring-line-strong placeholder:text-ink-500 aria-invalid:ring-2 aria-invalid:ring-tomato-600"
        />
        <button
          type="submit"
          aria-disabled={sending || undefined}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-tomato-600 px-4 py-2 text-[13px] font-bold text-white transition hover:bg-tomato-700 active:scale-[0.98]"
        >
          {sending ? (
            <LoaderCircle className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          ) : (
            <Send className="size-3.5" aria-hidden="true" />
          )}
          Send
        </button>
      </div>
      <p
        id={`${id}-status`}
        aria-live="polite"
        className={`mt-1.5 min-h-[1.25em] text-[11.5px] leading-snug font-semibold wrap-anywhere ${
          error ? 'text-tomato-700' : sentTo && !sending ? 'text-basil-700' : 'text-ink-500'
        }`}
      >
        {status}
      </p>
      <p id={`${id}-note`} className="text-[10.5px] leading-snug text-ink-500">
        Demo only. Nothing is actually sent; the email just appears in the inbox here.
      </p>
    </form>
  )
}
