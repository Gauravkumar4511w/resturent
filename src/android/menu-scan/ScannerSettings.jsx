// AI menu scan — a card for the owner's Settings screen: which AI reads menu photos (Claude,
// a custom API, or demo mode), a "Test connection" button and plain setup steps.
import { ChevronDown, RefreshCw, ScanText } from 'lucide-react'
import { Button, Card, Tile } from '../ui/kit.jsx'
import { navigate } from '../ui/nav.js'
import { toast } from '../ui/toast.js'
import { SCAN_ENDPOINT } from './api.js'
import { describeStatus, useScannerStatus } from './status.js'
import { StatusLine } from './parts.jsx'

function Code({ children }) {
  return <code className="rounded-md bg-white px-1.5 py-0.5 font-gmono text-[12px] break-all text-ink-800 ring-1 ring-line">{children}</code>
}

export default function ScannerSettings() {
  const { status, checking, refresh } = useScannerStatus()

  const test = async () => {
    const next = await refresh()
    if (!next) return
    const d = describeStatus(next)
    if (d.mode === 'live') toast(`${d.title}${d.model ? ` (${d.model})` : ''} — working`, { tone: 'success' })
    else if (d.mode === 'demo') toast('Demo mode — no AI key set up yet')
    else toast(`${d.title}. ${d.detail}`, { tone: 'error', ms: 5000 })
  }

  return (
    <Card as="section" aria-labelledby="ai-scanner-title" className="p-4">
      <div className="flex items-start gap-3">
        <Tile tint="plum" icon={ScanText} />
        <div className="min-w-0 flex-1">
          <h3 id="ai-scanner-title" className="text-[16px] font-bold text-ink-900">
            AI menu scanner
          </h3>
          <p className="mt-0.5 text-[13px] leading-snug text-ink-500">Reads photos of your printed menu and adds the dishes after you check them.</p>
        </div>
      </div>

      <StatusLine status={status} className="mt-3.5" />

      <div className="mt-3.5 flex flex-wrap gap-2">
        <Button variant="tonal" icon={RefreshCw} loading={checking} disabled={checking} onClick={test}>
          Test connection
        </Button>
        <Button variant="ghost" icon={ScanText} onClick={() => navigate('/o/menu/scan')}>
          Scan a menu
        </Button>
      </div>

      <details className="group mt-4 rounded-2xl bg-canvas-2 ring-1 ring-line">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-2xl px-4 py-3 text-[14px] font-bold text-ink-900 [&::-webkit-details-marker]:hidden">
          How to connect your AI
          <ChevronDown className="size-4 shrink-0 transition group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="space-y-3 px-4 pb-4 text-[13.5px] leading-relaxed text-ink-700">
          <ol className="list-decimal space-y-1.5 pl-5">
            <li>
              In the project folder, copy <Code>.env.example</Code> to <Code>.env.local</Code>.
            </li>
            <li>
              Add your Anthropic key: <Code>ANTHROPIC_API_KEY=your-key</Code>. It stays on the server — never put it in a <Code>VITE_</Code> variable.
            </li>
            <li>Restart the app server, then tap Test connection. It should say “Connected — Claude”.</li>
          </ol>
          <p>
            <b className="text-ink-900">Another AI service?</b> Set <Code>MENU_AI_PROVIDER=custom</Code>, <Code>MENU_AI_ENDPOINT</Code> and, if it needs one, <Code>MENU_AI_KEY</Code>.
          </p>
          <p>
            <b className="text-ink-900">Android APK:</b> run <Code>node --env-file=.env.local server/menu-ai/standalone.mjs</Code> on a server, then build the app with <Code>VITE_MENU_AI_ENDPOINT=https://your-server/api/menu-scan</Code>.
          </p>
          <p className="text-[12.5px] text-ink-500">
            This app sends photos to <Code>{SCAN_ENDPOINT}</Code>. Until a key is added, scans run in demo mode with sample dishes.
          </p>
        </div>
      </details>
    </Card>
  )
}
