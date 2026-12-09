// AI menu scan — history at #/o/menu/scans: every recent scan with its status; tap to resume
// the review, or delete it. Rendered by the owner app.
import { useState } from 'react'
import { Camera, ChevronRight, Trash2 } from 'lucide-react'
import { AppBar, Button, Card, Dialog, EmptyState, IconButton, Pill, Screen, SectionTitle, Tile } from '../ui/kit.jsx'
import { goBack, navigate } from '../ui/nav.js'
import { toast } from '../ui/toast.js'
import { useStore } from '../store/store.js'
import { deleteScan } from '../store/actions.js'
import { providerLabel } from './status.js'

const fmtWhen = (ts) => new Date(ts).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })

function StatusPill({ scan }) {
  if (scan.status === 'processing') return <Pill tint="ocean" dot>Reading</Pill>
  if (scan.status === 'review') return <Pill tint="saffron" dot>Ready to review</Pill>
  if (scan.status === 'published') {
    return (
      <Pill tint="basil" dot>
        Published ({scan.added} added, {scan.updated} updated)
      </Pill>
    )
  }
  return <Pill tint="tomato" dot>Failed</Pill>
}

function ScanCard({ scan, onDelete }) {
  const dishes = scan.items?.length ?? 0
  const detail = [`${scan.pages} page${scan.pages === 1 ? '' : 's'}`, dishes ? `${dishes} dish${dishes === 1 ? '' : 'es'}` : null, scan.provider ? providerLabel(scan.provider) : null].filter(Boolean).join(' · ')
  return (
    <Card className="flex items-center gap-1 overflow-hidden pr-1.5">
      <button type="button" onClick={() => navigate(`/o/menu/scan?scan=${scan.id}`)} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-3 pl-3 text-left transition active:bg-canvas-2" aria-label={`Open scan from ${fmtWhen(scan.at)}`}>
        {scan.thumb ? <img src={scan.thumb} alt="" className="h-16 w-12 shrink-0 rounded-xl object-cover shadow-clay ring-1 ring-line" /> : <Tile tint="neutral" emoji="📄" />}
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-bold text-ink-900">{fmtWhen(scan.at)}</span>
          <span className="mt-0.5 block truncate text-[12.5px] text-ink-500">{detail}</span>
          <span className="mt-1.5 block">
            <StatusPill scan={scan} />
          </span>
          {scan.status === 'failed' && scan.error && <span className="mt-1 line-clamp-2 block text-[12px] leading-snug text-tomato-700">{scan.error}</span>}
        </span>
        <ChevronRight className="size-5 shrink-0 text-ink-400" aria-hidden="true" />
      </button>
      <IconButton icon={Trash2} label={`Delete scan from ${fmtWhen(scan.at)}`} onClick={() => onDelete(scan)} />
    </Card>
  )
}

export default function ScanHistory() {
  const scans = useStore((s) => s.menuScans)
  const [confirm, setConfirm] = useState(null)
  const close = () => setConfirm(null)
  const remove = () => {
    deleteScan(confirm.id)
    toast('Scan deleted')
    close()
  }

  return (
    <>
      <AppBar title="Menu" accent="scans" onBack={() => goBack('/o/menu')} actions={<IconButton icon={Camera} label="Scan a menu page" onClick={() => navigate('/o/menu/scan')} />} />
      <Screen>
        {scans.length === 0 ? (
          <EmptyState
            emoji="📷"
            title="No menu scans yet"
            body="Photograph your printed menu and AI adds the dishes for you to check."
            action={
              <Button icon={Camera} onClick={() => navigate('/o/menu/scan')}>
                Scan your menu
              </Button>
            }
          />
        ) : (
          <>
            <Button block icon={Camera} onClick={() => navigate('/o/menu/scan')}>
              Scan a new page
            </Button>
            <SectionTitle>Recent scans · {scans.length}</SectionTitle>
            <ul className="space-y-3">
              {scans.map((sc) => (
                <li key={sc.id}>
                  <ScanCard scan={sc} onDelete={setConfirm} />
                </li>
              ))}
            </ul>
            <p className="mt-5 text-center text-[12.5px] text-ink-500">The 12 most recent scans are kept on this device’s restaurant.</p>
          </>
        )}
      </Screen>
      <Dialog
        open={!!confirm}
        onClose={close}
        title="Delete this scan?"
        actions={
          <>
            <Button variant="ghost" onClick={close}>
              Keep
            </Button>
            <Button variant="danger" icon={Trash2} onClick={remove}>
              Delete
            </Button>
          </>
        }
      >
        {confirm?.status === 'published' ? 'Dishes it already added stay on your menu — only the scan record goes.' : 'Its dishes were never published, so nothing on your menu changes.'}
      </Dialog>
    </>
  )
}
