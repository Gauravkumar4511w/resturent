// Shown when the restaurant closed the table this phone sat at — and while a preset phone joins.
import { Loader2, QrCode } from 'lucide-react'
import { setDevice } from '../../device.js'
import { tableLabel } from '../../store/selectors.js'
import { navigate } from '../../ui/nav.js'
import { AppBar, Button, EmptyState, Screen } from '../../ui/kit.jsx'
import { emptyCart } from '../cart/useCart.js'
import { HelpAction } from '../parts.jsx'

export function TableClosed({ c }) {
  const scanAgain = () => {
    emptyCart()
    setDevice({ table: null, sessionId: null })
    navigate('/c/join', { replace: true })
  }
  return (
    <>
      <AppBar title={c.s.restaurant.name} actions={<HelpAction />} />
      <Screen padded={false} className="flex flex-col justify-center px-4 pt-3 pb-10">
        <div role="status">
          <EmptyState
            emoji="🙏"
            title="Thanks for dining with us"
            body={`${tableLabel(c.table)} was closed by ${c.s.restaurant.name}. We hope you enjoyed your meal — see you again soon!`}
            action={
              <Button size="lg" icon={QrCode} onClick={scanAgain}>
                Scan again
              </Button>
            }
          />
        </div>
      </Screen>
    </>
  )
}

export function Joining({ table, name }) {
  return (
    <>
      <AppBar title={name} />
      <Screen padded={false} className="flex flex-col items-center justify-center gap-3 px-4 pt-3 pb-10" aria-busy="true">
        <Loader2 className="size-8 animate-spin text-tomato-600" aria-hidden="true" />
        <p className="text-[15px] font-semibold text-ink-700" role="status">
          Joining {tableLabel(table)}…
        </p>
      </Screen>
    </>
  )
}
