// Settings: restaurant profile, guest WiFi, tables, AI menu scanner, demo controls, reset.
import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Screen, SectionTitle, Button, Dialog, Tile } from '../../ui/kit.jsx'
import { toast } from '../../ui/toast.js'
import { useStore } from '../../store/store.js'
import { resetDemo } from '../../store/actions.js'
import ScannerSettings from '../../menu-scan/ScannerSettings.jsx'
import { OwnerBar } from '../ui.jsx'
import { ProfileCard, WifiCard, TablesCard, DemoCard } from './SettingsCards.jsx'

export default function Settings() {
  const s = useStore()
  const [confirm, setConfirm] = useState(false)

  return (
    <>
      <OwnerBar title="Settings" back="/o/more" />
      <Screen key={s.createdAt}>
        <SectionTitle className="mt-2">Restaurant</SectionTitle>
        <ProfileCard />

        <SectionTitle>Guest WiFi</SectionTitle>
        <WifiCard />

        <SectionTitle>Tables</SectionTitle>
        <TablesCard s={s} />

        <SectionTitle>AI menu scanner</SectionTitle>
        <ScannerSettings />

        <SectionTitle>Demo controls</SectionTitle>
        <DemoCard s={s} />

        <Button variant="danger" block icon={RotateCcw} className="mt-6" onClick={() => setConfirm(true)}>
          Reset demo
        </Button>
        <p className="mt-2 px-1 text-center text-[12px] text-ink-500">Puts every order, table, menu change and game back to the start of the evening — on every phone.</p>
      </Screen>

      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Reset the demo?"
        icon={<Tile tint="tomato" icon={RotateCcw} />}
        actions={
          <>
            <Button variant="ghost" onClick={() => setConfirm(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                resetDemo()
                setConfirm(false)
                toast('Demo reset — a fresh evening service', { tone: 'success' })
              }}
            >
              Reset
            </Button>
          </>
        }
      >
        All orders, payments, menu edits, AI scans and game scores go back to the starting demo. This can’t be undone.
      </Dialog>
    </>
  )
}
