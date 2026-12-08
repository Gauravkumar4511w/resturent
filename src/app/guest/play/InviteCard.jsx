import { useEffect, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import QrCode from '../../../components/sections/ordering/QrCode.jsx'
import { toast } from '../../ui/toast.js'
import { copyText } from './playHooks.js'
import { tableLabel } from './playData.js'

/** "Invite your table": the table's QR link (what the table tent encodes) with a copy button. */
export default function InviteCard({ table }) {
  const path = `/app/guest?table=${table}`
  const url = typeof window === 'undefined' ? path : `${window.location.origin}${path}`
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 2200)
    return () => clearTimeout(t)
  }, [copied])

  async function copy() {
    const ok = await copyText(url)
    if (ok) {
      setCopied(true)
      toast(`${tableLabel(table)} link copied`, { tone: 'success' })
    } else {
      toast('Couldn’t copy. Press and hold the link to copy it.', { tone: 'warning' })
    }
  }

  return (
    <div className="mt-4 rounded-2xl bg-ocean-50 p-3.5 ring-1 ring-ocean-100">
      <div className="flex items-start gap-3">
        <span className="w-14 shrink-0 overflow-hidden rounded-lg bg-white p-1 ring-1 ring-ocean-100">
          <QrCode seed={1000 + Number(table.slice(1)) * 97} label={table} />
        </span>
        <p className="min-w-0 text-sm leading-snug text-ink-700">
          <strong className="block font-bold text-ink-900">Invite your table</strong>
          Everyone scans the same QR — no app. They show up on this board as soon as they join.
        </p>
      </div>
      <div className="mt-3 flex items-center gap-2 rounded-full bg-white p-1 pl-3.5 ring-1 ring-ocean-100">
        <a
          href={path}
          target="_blank"
          rel="noopener noreferrer"
          className="mono min-w-0 flex-1 truncate text-xs font-semibold text-ocean-700 underline-offset-2 hover:underline"
        >
          {path}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        <button
          type="button"
          onClick={copy}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-ink-900 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-ink-700 active:scale-[0.98]"
        >
          {copied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy link'}
        </button>
      </div>
      <p className="mt-2 text-[11px] leading-snug text-ink-500">Demo: open the link in another tab to join as a second phone.</p>
    </div>
  )
}
