// AI menu scan — end states: a friendly problem panel (with Retry / Add dishes by hand) and
// the "dishes are live" success screen.
import { ClipboardList, Clock, Hourglass, ImageOff, KeyRound, RefreshCw, ScanText, ServerCrash, SquarePen, WifiOff } from 'lucide-react'
import { Button, Card, Pill, Screen } from '../ui/kit.jsx'
import { navigate } from '../ui/nav.js'
import { formatINR } from '../store/selectors.js'
import { BottomBar, StepHeading } from './parts.jsx'

const KINDS = {
  offline: { icon: WifiOff, title: 'You’re offline' },
  too_large: { icon: ImageOff, title: 'Photos too large' },
  key: { icon: KeyRound, title: 'AI key rejected' },
  busy: { icon: Hourglass, title: 'The AI is busy' },
  timeout: { icon: Clock, title: 'That took too long' },
  photo: { icon: ImageOff, title: 'We couldn’t use that photo' },
  server: { icon: ServerCrash, title: 'Couldn’t read the menu' },
  stale: { icon: ClipboardList, title: 'This scan didn’t finish' },
}

/** Problem screen. kind picks the icon + default title; actions: onRetry, onChangePhotos, extra. */
export function ProblemPanel({ kind = 'server', title, message, onRetry, onChangePhotos, extra }) {
  const k = KINDS[kind] ?? KINDS.server
  const Icon = k.icon
  return (
    <>
      <Screen padded={false} className="px-4 pt-8 pb-8">
        <div role="alert" className="flex flex-col items-center text-center">
          <span className="grid size-20 place-items-center rounded-[28px] bg-tomato-50 text-tomato-700 shadow-clay ring-1 ring-tomato-200" aria-hidden="true">
            <Icon className="size-9" />
          </span>
          <StepHeading className="mt-5">{title ?? k.title}</StepHeading>
          <p className="mt-2 max-w-80 text-[14.5px] leading-relaxed text-ink-700">{message}</p>
          {kind === 'key' && <p className="mt-3 max-w-80 text-[13px] leading-snug text-ink-500">Settings → AI menu scanner explains where the key goes.</p>}
        </div>
      </Screen>
      <BottomBar>
        <div className="grid gap-2.5">
          {onRetry && (
            <Button block icon={RefreshCw} onClick={onRetry}>
              Retry
            </Button>
          )}
          {onChangePhotos && (
            <Button variant="light" block icon={ScanText} onClick={onChangePhotos}>
              Change photos
            </Button>
          )}
          {extra}
          <Button variant="ghost" block icon={SquarePen} onClick={() => navigate('/o/menu/new')}>
            Add dishes by hand
          </Button>
        </div>
      </BottomBar>
    </>
  )
}

/** "9 dishes are live on your menu — diners see them now." */
export function DoneView({ scan }) {
  const live = (scan.items ?? []).filter((it) => it.action !== 'skip' && Number(it.price) > 0)
  const { added = 0, updated = 0 } = scan
  return (
    <>
      <Screen padded={false} className="px-4 pt-8 pb-8">
        <div className="flex flex-col items-center text-center">
          <span className="grid size-20 place-items-center rounded-[28px] bg-basil-50 text-4xl shadow-clay ring-1 ring-basil-200 animate-pop-in" aria-hidden="true">
            🎉
          </span>
          <StepHeading className="mt-5">
            {added > 0 ? (
              <>
                {added} {added === 1 ? 'dish is' : 'dishes are'} <em className="accent text-tomato-700">live</em>
              </>
            ) : (
              <>
                {updated} {updated === 1 ? 'dish' : 'dishes'} <em className="accent text-tomato-700">updated</em>
              </>
            )}
          </StepHeading>
          <p className="mt-2 max-w-80 text-[15px] leading-relaxed text-ink-700">
            {added + updated > 0 ? `On your menu — diners see ${added + updated === 1 ? 'it' : 'them'} now.` : 'Nothing was published.'}
            {added > 0 && updated > 0 && ` ${updated} existing ${updated === 1 ? 'dish' : 'dishes'} got the new price.`}
          </p>
        </div>

        {live.length > 0 && (
          <Card className="mt-6 divide-y divide-line/70 overflow-hidden">
            {live.map((it) => (
              <div key={`${it.name}-${it.action}`} className="flex items-center gap-3 px-4 py-3">
                <span className="text-xl" aria-hidden="true">
                  {it.emoji}
                </span>
                <span className="min-w-0 flex-1 truncate text-[14.5px] font-semibold text-ink-900">{it.name}</span>
                <span className="font-gmono text-[13.5px] font-bold text-ink-800">{formatINR(it.price)}</span>
                <Pill tint={it.action === 'update' ? 'ocean' : 'basil'}>{it.action === 'update' ? 'Updated' : 'New'}</Pill>
              </div>
            ))}
          </Card>
        )}
      </Screen>
      <BottomBar>
        <div className="grid gap-2.5">
          <Button block onClick={() => navigate('/o/menu')}>
            View menu
          </Button>
          <Button variant="light" block icon={ScanText} onClick={() => navigate('/o/menu/scan', { replace: true })}>
            Scan another page
          </Button>
        </div>
      </BottomBar>
    </>
  )
}
