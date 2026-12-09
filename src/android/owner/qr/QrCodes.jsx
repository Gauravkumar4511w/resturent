// Printable table QR codes. Each code is real and scannable: it opens this restaurant's menu for
// that table. Print uses a separate print-only sheet so the phone UI never ends up on paper.
import { createPortal } from 'react-dom'
import { Printer, ScanLine, Smartphone, UtensilsCrossed } from 'lucide-react'
import { Screen, Card, Button, IconButton, SectionTitle, Tile } from '../../ui/kit.jsx'
import { useStore } from '../../store/store.js'
import { OwnerBar, TableQr } from '../ui.jsx'
import { tableLabel } from '../lib/owner.js'
import { toast } from '../../ui/toast.js'

const PRINT_CSS = `
@media print {
  @page { margin: 12mm; }
  body > *:not(.et-qr-print) { display: none !important; }
  .et-qr-print { display: block !important; }
  .et-qr-print .et-card { break-inside: avoid; }
}
`

const STEPS = [
  { icon: Printer, text: 'Print the codes and stick one on each table (or in a table stand).' },
  { icon: Smartphone, text: 'Guests point their phone camera at it — no app download needed.' },
  { icon: UtensilsCrossed, text: 'That table’s menu opens: they order, play games, call a waiter and pay.' },
]

function PrintSheet({ s, ids }) {
  return createPortal(
    <div className="et-qr-print hidden bg-white font-geist text-ink-900">
      <div className="grid grid-cols-2 gap-6">
        {ids.map((id) => (
          <div key={id} className="et-card flex flex-col items-center rounded-3xl border-2 border-ink-900 p-6 text-center">
            <p className="text-[14px] font-bold tracking-[0.14em] uppercase">{s.restaurant.name}</p>
            <TableQr slug={s.restaurant.slug} table={id} className="mt-3 size-56" />
            <p className="mt-3 text-[30px] leading-none font-extrabold">{tableLabel(id)}</p>
            <p className="mt-2 text-[15px]">Scan to see the menu & order</p>
            <p className="mt-1 text-[11px] text-ink-500">No camera? Open EmberTable and type code {id}</p>
          </div>
        ))}
      </div>
    </div>,
    document.body,
  )
}

export default function QrCodes() {
  const s = useStore()
  const ids = Object.keys(s.tables).sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))
  // Android's WebView (the APK) can't print; the same owner app in a computer's browser can.
  const print = () =>
    window.Capacitor?.isNativePlatform?.()
      ? toast('To print, open the owner app in a browser on a computer, sign in with your PIN and tap Print.', { ms: 6000 })
      : window.print()

  return (
    <>
      <style>{PRINT_CSS}</style>
      <OwnerBar title="Table" accent="QR codes" back="/o/more" actions={<IconButton icon={Printer} label="Print all QR codes" onClick={print} />} />
      <Screen>
        <Card tint="ocean" className="p-4">
          <div className="flex items-center gap-3">
            <Tile tint="ocean" icon={ScanLine} />
            <h2 className="text-[16px] font-extrabold tracking-[-0.02em] text-ink-900">How diners use it</h2>
          </div>
          <ol className="mt-3 space-y-2.5">
            {STEPS.map((st, i) => (
              <li key={i} className="flex gap-3 text-[13.5px] leading-snug text-ink-800">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white font-gmono text-[12px] font-bold text-ocean-700 ring-1 ring-ocean-200">{i + 1}</span>
                <span>{st.text}</span>
              </li>
            ))}
          </ol>
        </Card>
        <Button block icon={Printer} className="mt-4" onClick={print}>
          Print all {ids.length} codes
        </Button>

        <SectionTitle>{ids.length} tables</SectionTitle>
        <ul className="grid grid-cols-2 gap-2.5" aria-label="Table QR codes">
          {ids.map((id) => (
            <li key={id}>
              <Card className="flex flex-col items-center p-3 text-center">
                <TableQr slug={s.restaurant.slug} table={id} className="aspect-square w-full max-w-36" />
                <p className="mt-2 text-[17px] font-extrabold tracking-[-0.02em] text-ink-900">{tableLabel(id)}</p>
                <p className="text-[12px] leading-snug text-ink-500">Scan to see the menu & order</p>
              </Card>
            </li>
          ))}
        </ul>
        <p className="mt-4 px-1 text-center text-[12px] text-ink-500">Each code opens {s.restaurant.name} at that table. Codes never change, so print once.</p>
      </Screen>
      <PrintSheet s={s} ids={ids} />
    </>
  )
}
