// Rewards tab: join with a phone number, see points, redeem a free item into the cart, history.
import { Gift, LogOut } from 'lucide-react'
import { setDevice } from '../../device.js'
import { redeemReward } from '../../store/actions.js'
import { LOYALTY, tableLabel } from '../../store/selectors.js'
import { haptic } from '../../ui/hooks.js'
import { toast } from '../../ui/toast.js'
import { AppBar, Button, Card, Pill, ProgressBar, Screen, SectionTitle } from '../../ui/kit.jsx'
import { cx } from '../../ui/tints.js'
import { addToCart, openCart, useCart } from '../cart/useCart.js'
import { CartSpacer } from '../cart/CartBar.jsx'
import { TopActions } from '../parts.jsx'
import { when } from '../format.js'
import JoinRewards from './JoinRewards.jsx'

const masked = (phone) => `•••• ${String(phone).replace(/\D/g, '').slice(-4)}`

function Balance({ s, member }) {
  const next = LOYALTY.rewards.find((r) => r.points > member.points)
  return (
    <Card tint="saffron" className="p-5">
      <p className="font-gmono text-[11px] font-semibold tracking-[0.14em] text-saffron-700 uppercase">
        {s.restaurant.name} Rewards · {masked(member.phone)}
      </p>
      <p className="mt-2 text-[15px] font-semibold text-ink-800">Hi {member.name}, you have</p>
      <p className="mt-1 flex items-baseline gap-2" aria-live="polite">
        <span className="font-gmono text-[46px] leading-none font-bold tracking-tight text-ink-900">{member.points.toLocaleString('en-IN')}</span>
        <span className="text-[16px] font-bold text-ink-700">points</span>
      </p>
      {next ? (
        <div className="mt-4">
          <ProgressBar value={member.points / next.points} tint="saffron" label={`Progress to ${next.label}`} />
          <p className="mt-2 text-[13.5px] font-semibold text-ink-700">
            {next.points - member.points} more points for a <span className="text-ink-900">{next.label.replace(/^Free /, 'free ')}</span> {next.emoji}
          </p>
        </div>
      ) : (
        <p className="mt-3 text-[13.5px] font-semibold text-basil-700">You can redeem every reward — enjoy!</p>
      )}
      <p className="mt-3 rounded-2xl bg-white/80 px-3.5 py-2.5 text-[13px] leading-snug text-ink-700 ring-1 ring-saffron-200">
        You earn <strong className="text-ink-900">1 point for every ₹{LOYALTY.pointsPer} you pay</strong>. Points land as soon as your payment is confirmed.
      </p>
    </Card>
  )
}

function RewardRow({ s, member, reward, inCart }) {
  const dish = s.menu.items[reward.dishId]
  const onMenu = dish && !dish.archived && dish.available
  const enough = member.points >= reward.points
  const redeem = () => {
    if (!redeemReward(member.id, { points: reward.points, label: reward.label })) {
      toast('Not enough points for that one yet.', { tone: 'error' })
      return
    }
    haptic(25)
    addToCart({ kind: 'reward', dishId: reward.dishId, reward: reward.label, points: reward.points, rewardId: reward.id, memberId: member.id })
    toast(`${reward.label} is in your cart — place the order to get it`, { tone: 'success', ms: 4200, action: { label: 'View cart', onClick: openCart } })
  }
  return (
    <li className="flex items-center gap-3 rounded-3xl bg-white p-3.5 shadow-clay ring-1 ring-line/70">
      <span className={cx('grid size-14 shrink-0 place-items-center rounded-2xl text-[30px] ring-1', enough ? 'bg-saffron-50 ring-saffron-200' : 'bg-canvas-2 ring-line')} aria-hidden="true">
        {reward.emoji}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[15.5px] font-bold text-ink-900">{reward.label}</p>
        <p className="font-gmono text-[13px] font-semibold text-ink-500">{reward.points.toLocaleString('en-IN')} points</p>
        {inCart > 0 && (
          <Pill tint="basil" className="mt-1">
            {inCart} in your cart
          </Pill>
        )}
      </div>
      {!onMenu ? (
        <Pill tint="neutral">Not tonight</Pill>
      ) : enough ? (
        <Button size="sm" icon={Gift} onClick={redeem} aria-label={`Redeem ${reward.label} for ${reward.points} points`}>
          Redeem
        </Button>
      ) : (
        <span className="max-w-20 text-right text-[12px] leading-tight font-semibold text-ink-500">{reward.points - member.points} more to go</span>
      )}
    </li>
  )
}

export default function RewardsScreen({ c }) {
  const { s, me, table, guest } = c
  const cart = useCart()
  const member = me.memberId ? s.loyalty.members[me.memberId] : null
  const history = member ? [...member.history].reverse() : []

  return (
    <>
      <AppBar large kicker={`${s.restaurant.name} · ${tableLabel(table)}`} title="Your" accent="rewards" actions={<TopActions c={c} />} />
      <Screen>
        {!member ? (
          <JoinRewards s={s} defaultName={guest?.name || me.name} />
        ) : (
          <>
            <Balance s={s} member={member} />
            <SectionTitle>Rewards</SectionTitle>
            <ul className="space-y-2.5">
              {LOYALTY.rewards.map((r) => (
                <RewardRow key={r.id} s={s} member={member} reward={r} inCart={cart.lines.filter((l) => l.kind === 'reward' && l.rewardId === r.id).length} />
              ))}
            </ul>
            <p className="mt-2 px-1 text-[12.5px] text-ink-500">Redeemed items are added to your cart for free. Changed your mind? Remove it from the cart and your points come back.</p>

            <SectionTitle>Points history</SectionTitle>
            <Card className="overflow-hidden">
              <ul className="divide-y divide-line/70">
                {history.map((h, i) => (
                  <li key={`${h.at}-${i}`} className="flex items-center gap-3 px-4 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14.5px] font-semibold text-ink-900">{h.reason}</p>
                      <p className="text-[12.5px] text-ink-500">{when(h.at)}</p>
                    </div>
                    <span className={cx('font-gmono text-[15px] font-bold', h.delta >= 0 ? 'text-basil-700' : 'text-tomato-700')}>
                      {h.delta >= 0 ? '+' : '−'}
                      {Math.abs(h.delta)}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
            <div className="mt-6 flex justify-center">
              <Button variant="ghost" icon={LogOut} onClick={() => setDevice({ memberId: null })}>
                Not {member.name}? Log out of rewards
              </Button>
            </div>
          </>
        )}
        <CartSpacer />
      </Screen>
    </>
  )
}
