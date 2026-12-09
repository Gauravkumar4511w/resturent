// 06 · Loyalty rewards & points (D6.1 earn points on meals, D6.2 progress
// toward rewards / free items). A WebGL podium where coins drop onto two
// stacks that climb toward the three reward gifts (T5), beside the guest's
// rewards card in 3D. The card holds the real numbers; the canvas is
// decorative and only mirrors them through coinBus.

import { useEffect, useRef, useState } from 'react'
import { BadgeCheck, Coins, Gift, Sparkles } from 'lucide-react'
import { prefersReducedMotion, useCountUp, usePop } from '../../../lib/motion.js'
import { FeatureBlock, FloatCard, Tilt } from '../../ui/primitives.jsx'
import Scene3D from '../../ui/Scene3D.jsx'
import { publishCoins } from './coinBus.js'
import { EARN_RULE, MEAL_POINTS, POINTS_PER_COIN, START_BALANCE, canEarn, fmtPoints, newlyUnlocked, rewardStates } from './loyalty.js'
import RewardsCard from './RewardsCard.jsx'

// Module level, so three.js stays in a lazy chunk and the build function is stable.
const loadCoins = () => import('./coinScene.js').then((m) => m.buildCoinScene)
const COIN_CAMERA = { fov: 28, position: [0, 2.3, 9], lookAt: [0, -0.1, 0] }

const POINTS = [
  {
    icon: Coins,
    title: EARN_RULE,
    text: 'Points land the moment the bill is paid at the table. No card to carry, no app to download.',
  },
  {
    icon: Gift,
    title: 'See the next reward coming',
    text: 'A progress bar shows how far you are from a free chai, a free dessert or a free butter chicken.',
  },
  {
    icon: BadgeCheck,
    title: 'Redeem in one tap',
    text: 'Tap Redeem and the reward goes onto your next order. The points come off your balance.',
  },
]

/** Glass "+245 pts" card that rises out of the coin stacks toward you. Decorative. */
function EarnPop({ n }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!n || !el || typeof el.animate !== 'function') return
    const still = prefersReducedMotion()
    const near = 'translate3d(0, -30px, 140px) rotateX(-8deg)'
    const anim = el.animate(
      still
        ? [
            { opacity: 0, transform: near },
            { opacity: 1, transform: near, offset: 0.05 },
            { opacity: 1, transform: near, offset: 0.9 },
            { opacity: 0, transform: near },
          ]
        : [
            { opacity: 0, transform: 'translate3d(0, 50px, 0) scale(0.7)' },
            { opacity: 1, transform: near, offset: 0.2 },
            { opacity: 1, transform: 'translate3d(0, -44px, 140px) rotateX(-8deg)', offset: 0.8 },
            { opacity: 0, transform: 'translate3d(0, -90px, 60px) rotateX(-8deg)' },
          ],
      { duration: 2200, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' },
    )
    return () => anim.cancel()
  }, [n])
  return (
    <div className="absolute inset-x-0 top-[34%] flex justify-center">
      <div ref={ref} className="glass flex items-center gap-2.5 rounded-2xl p-2.5 pr-4 opacity-0">
        <span className="grid size-9 place-items-center rounded-xl bg-linear-to-b from-saffron-300 to-saffron-400 text-ink-900 shadow-[0_3px_0_var(--color-saffron-500)]">
          <Sparkles className="size-4" />
        </span>
        <span>
          <span className="gmono block text-lg leading-none font-extrabold text-ink-900">+{MEAL_POINTS} pts</span>
          <span className="mt-0.5 block text-[11px] font-semibold text-ink-700">Coins on the stack</span>
        </span>
      </div>
    </div>
  )
}

function CoinFallback() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="grid size-44 place-items-center rounded-full bg-linear-to-br from-saffron-100 to-saffron-200 text-7xl shadow-clay-lg">🪙</div>
    </div>
  )
}

function Demo() {
  const [balance, setBalance] = useState(START_BALANCE)
  const [meals, setMeals] = useState(0)
  const [redeemed, setRedeemed] = useState({})
  const [message, setMessage] = useState('')
  const [earnN, setEarnN] = useState(0)

  const shown = useCountUp(balance, 1100)
  const popRef = usePop(earnN)

  // Mirror the balance into the WebGL scene (coins drop / fly away there).
  useEffect(() => {
    publishCoins(balance, rewardStates(balance, redeemed))
  }, [balance, redeemed])

  function earn() {
    if (!canEarn(balance, redeemed)) return
    const after = balance + MEAL_POINTS
    const unlocked = newlyUnlocked(balance, after).filter((r) => !redeemed[r.points])
    setBalance(after)
    setMeals(meals + 1)
    setEarnN((k) => k + 1)
    setMessage(
      `${MEAL_POINTS} points added for ${meals === 0 ? 'tonight’s meal' : 'another visit'}. Balance ${fmtPoints(after)} points.` +
        (unlocked.length ? ` Unlocked: ${unlocked.map((r) => r.label).join(', ')}.` : ''),
    )
  }

  function redeem(reward) {
    if (redeemed[reward.points] || balance < reward.points) return
    const after = balance - reward.points
    setBalance(after)
    setRedeemed((r) => ({ ...r, [reward.points]: true }))
    setMessage(`${reward.label} added to your next order. ${fmtPoints(reward.points)} points used, ${fmtPoints(after)} points left.`)
  }

  function reset() {
    setBalance(START_BALANCE)
    setMeals(0)
    setRedeemed({})
    setMessage(`Demo reset. Balance back to ${fmtPoints(START_BALANCE)} points.`)
  }

  return (
    <div className="grid items-center gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:gap-2">
      {/* WebGL coin podium + glass callouts */}
      <div className="relative -mx-2 h-[300px] sm:mx-0 md:h-[440px]">
        <Scene3D load={loadCoins} camera={COIN_CAMERA} className="absolute inset-0" fallback={<CoinFallback />} />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ perspective: '1000px' }}>
          <FloatCard icon={Coins} tint="saffron" title={`1 coin = ${POINTS_PER_COIN} points`} sub="Stacks climb to each gift" z={30} className="absolute top-1 left-1 w-[190px]" />
          <EarnPop n={earnN} />
        </div>
      </div>

      {/* The guest's rewards card, in 3D */}
      <Tilt restX={6} restY={-12} max={6} className="relative mx-auto w-full max-w-[400px]">
        <RewardsCard
          balance={balance}
          shown={shown}
          meals={meals}
          redeemed={redeemed}
          popRef={popRef}
          onEarn={earn}
          onRedeem={redeem}
          onReset={reset}
        />
        {meals > 0 && (
          <div key={meals} aria-hidden="true" className="pointer-events-none absolute -top-9 -right-2 animate-pop-in transform-3d sm:-right-6">
            <FloatCard
              icon={Sparkles}
              tint="tomato"
              title={`+${fmtPoints(meals * MEAL_POINTS)} pts`}
              sub={meals === 1 ? 'Tonight' : `${meals} dinners`}
              z={70}
            />
          </div>
        )}
      </Tilt>

      <p className="sr-only" aria-live="polite">
        {message}
      </p>
    </div>
  )
}

export default function Loyalty() {
  return (
    <FeatureBlock
      featureId="rewards"
      layout="split"
      title={
        <>
          Tonight’s dinner counts <em className="accent">toward the next one.</em>
        </>
      }
      lead="Every meal you pay for at the table earns points. Watch them stack up, and spend them on free food the next time you visit."
      points={POINTS}
      hint="Try it: finish tonight’s meal, then redeem your chai"
    >
      <Demo />
    </FeatureBlock>
  )
}
