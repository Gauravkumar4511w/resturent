import { WindowFrame3D } from '../../ui/primitives.jsx'
import PaperReceipt from './PaperReceipt.jsx'
import { DEFAULT_TO, RECEIPT } from './receipt.js'

/** Demo email inbox: list of emails + reading pane. Receipt emails print the itemized receipt. */
export default function Inbox({ emails, selectedId, onSelect }) {
  const selected = emails.find((e) => e.id === selectedId) ?? emails[0]
  return (
    <WindowFrame3D
      title="Mail · Inbox"
      badge={<span className="pill bg-plum-50 text-plum-700 ring-1 ring-plum-200">Demo inbox</span>}
      restX={6}
      restY={9}
      className="w-full"
      bodyClassName="@container"
    >
      <div className="grid @2xl:grid-cols-[220px_minmax(0,1fr)]">
        <ul aria-label="Emails" className="border-b border-line @2xl:border-r @2xl:border-b-0">
          {emails.map((e) => {
            const isSel = e.id === selected.id
            return (
              // Non-receipt mail only shows when there's room for a side list.
              <li key={e.id} className={`${e.kind === 'receipt' ? '' : 'hidden @2xl:block'} ${e.fresh ? 'animate-pop-in' : ''}`}>
                <button
                  type="button"
                  aria-current={isSel ? 'true' : undefined}
                  onClick={() => onSelect(e.id)}
                  className={`relative block w-full cursor-pointer border-b border-line px-4 py-3 text-left transition ${
                    isSel ? 'bg-plum-50' : 'bg-white hover:bg-canvas'
                  }`}
                >
                  {isSel && <span aria-hidden="true" className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-plum-500" />}
                  <span className="flex items-center gap-2">
                    {e.unread && <span className="size-2 shrink-0 rounded-full bg-tomato-500" aria-hidden="true" />}
                    <span className="min-w-0 flex-1 truncate text-[12px] font-bold text-ink-900">{e.from}</span>
                    {e.fresh && <span className="shrink-0 rounded-full bg-tomato-600 px-1.5 py-px text-[9px] font-bold text-white">New</span>}
                    <span className="gmono shrink-0 text-[10px] text-ink-500">{e.time}</span>
                  </span>
                  <span className={`mt-0.5 block truncate text-[12px] ${e.unread ? 'font-bold text-ink-900' : 'font-semibold text-ink-700'}`}>
                    {e.subject}
                  </span>
                  <span className="block truncate text-[11px] text-ink-500">
                    {e.kind === 'receipt' && e.to !== DEFAULT_TO ? `To ${e.to} · ` : ''}
                    {e.preview}
                  </span>
                  {e.unread && <span className="sr-only">(unread)</span>}
                </button>
              </li>
            )
          })}
        </ul>

        <div className="min-w-0 bg-linear-to-b from-white to-canvas p-4 @md:p-6">
          {selected.kind === 'receipt' ? <ReceiptEmail key={selected.id} email={selected} /> : <PlainEmail key={selected.id} email={selected} />}
        </div>
      </div>
    </WindowFrame3D>
  )
}

function EmailHeader({ subject, from, to, time }) {
  return (
    <>
      <h3 className="text-lg leading-tight font-extrabold tracking-tight text-ink-900 @md:text-xl">{subject}</h3>
      <div className="mt-3 flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-tomato-600 text-base text-white" aria-hidden="true">
          🍛
        </span>
        <div className="min-w-0 text-[12px] leading-snug">
          <p className="font-bold text-ink-900 wrap-anywhere">{from}</p>
          <p className="text-ink-500 wrap-anywhere">
            to <span className="font-semibold text-ink-700">{to}</span> · {time}
          </p>
        </div>
      </div>
    </>
  )
}

function ReceiptEmail({ email }) {
  return (
    <article>
      <EmailHeader subject={RECEIPT.subject} from={`${RECEIPT.restaurant} <${RECEIPT.fromAddress}>`} to={email.to} time={email.time} />
      <p className="mt-4 text-[13px] leading-relaxed text-ink-700">
        Thanks for dining with us. Here’s your itemized receipt for {RECEIPT.table}.
      </p>
      <div className="mt-5">
        <PaperReceipt />
      </div>
    </article>
  )
}

function PlainEmail({ email }) {
  return (
    <article className="animate-pop-in">
      <EmailHeader subject={email.subject} from={email.from} to={email.to} time={email.time} />
      <div className="mt-5 max-w-md space-y-3 text-[13px] leading-relaxed text-ink-700">
        {email.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
    </article>
  )
}
