import { useMemo, useState } from 'react'
import { useStore } from '../store/store.js'
import { useNow, useSessionState } from '../ui/hooks.js'
import Toaster from '../ui/Toaster.jsx'
import AutopilotNote from './AutopilotNote.jsx'
import ClearTableSheet from './ClearTableSheet.jsx'
import FloorMap from './FloorMap.jsx'
import { KitchenQueue, NewOrdersQueue, ReadyQueue } from './OrderQueues.jsx'
import PaymentQueue from './PaymentQueue.jsx'
import RequestQueue from './RequestQueue.jsx'
import StaffHeader from './StaffHeader.jsx'
import TableSheet from './TableSheet.jsx'
import { StaffContext } from './staffContext.js'
import { STAFF, staffBoard } from './staffData.js'
import { useStaffAlerts } from './useStaffAlerts.js'

/**
 * /app/staff — floor & order console for waiters (S1–S6, R17, R18, R27).
 * Left: live table map. Right: action queues (new orders, guest requests,
 * ready to serve, payments, in the kitchen). Every action goes through the
 * shared store, so the guest phones and kitchen display update instantly.
 */
export default function StaffApp() {
  const s = useStore()
  const now = useNow()
  const board = useMemo(() => staffBoard(s), [s])
  const [picked, setBy] = useSessionState('embertable-staff-by', STAFF[0])
  const by = STAFF.includes(picked) ? picked : STAFF[0]
  const [tableId, setTableId] = useState(null)
  const [clearTarget, setClearTarget] = useState(null)

  useStaffAlerts(board)

  const askClear = (id) => setClearTarget({ table: id, sessionId: s.tables[id]?.sessionId ?? null })
  const ctx = { s, by, now, settings: s.settings, openTable: setTableId, askClear }

  return (
    <StaffContext.Provider value={ctx}>
      <div className="min-h-dvh bg-paper">
        <a
          href="#queues"
          className="sr-only rounded-full bg-ink-900 px-4 py-2 text-sm font-bold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70]"
        >
          Skip to action queues
        </a>
        <StaffHeader counts={board.counts} restaurant={s.restaurant.name} now={now} by={by} setBy={setBy} />

        <main className="mx-auto max-w-[1600px] px-4 pt-4 pb-28 sm:px-6">
          <AutopilotNote on={s.settings.autopilot} />

          <div className="mt-4 grid items-start gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] xl:gap-6">
            <FloorMap tables={board.tables} />

            <div id="queues" tabIndex={-1} className="grid scroll-mt-36 items-start gap-5 md:grid-cols-2 lg:grid-cols-1">
              <NewOrdersQueue orders={board.newOrders} />
              <RequestQueue requests={board.requests} />
              <ReadyQueue orders={board.ready} />
              <PaymentQueue payments={board.payments} paidTables={board.paidTables} partPaid={board.partPaid} />
              <KitchenQueue orders={board.kitchen} />
            </div>
          </div>
        </main>

        <TableSheet tableId={tableId} onClose={() => setTableId(null)} />
        <ClearTableSheet target={clearTarget} onClose={() => setClearTarget(null)} />
        <Toaster className="top-4 right-4 md:top-28 xl:top-24" />
      </div>
    </StaffContext.Provider>
  )
}
