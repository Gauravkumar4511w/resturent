import { HandCoins, Percent, ShieldCheck, Users } from 'lucide-react'
import { formatINR } from '../../../data/menu.js'
import { FloatCard, Tilt, TryHint } from '../../ui/primitives.jsx'
import BillPhone from './BillPhone.jsx'
import usePayment from './usePayment.js'

/**
 * The guest phone with the bill, leaning in 3D, with glass cards floating at different
 * depths beside it that follow the live split, tip and table progress. The cards repeat
 * what the phone already says, so they're hidden from assistive tech.
 */
export default function PayDemo() {
  const pay = usePayment()
  const { bill, yours, mode, people, tipPct, paid } = pay
  const paidCount = bill.shares.filter((s) => paid[s.guest.id]).length
  const shareSub = mode === 'full' ? 'You pay for the table' : mode === 'equal' ? `1 of ${people} equal shares` : 'Your dishes + ¼ of shared'

  return (
    <>
      {/* The hint lives here (not FeatureBlock's `hint`) so it sits on its own layer above the
          leaning 3D phone, which would otherwise paint over it at wide sizes. */}
      <div className="relative z-10 flex justify-center">
        <TryHint className="mb-12 text-center">Split, tip, pick how to pay, then tap Pay</TryHint>
      </div>
      <Tilt restX={4} restY={10} max={6} className="relative z-0 mx-auto flex w-full max-w-[560px] items-center justify-center gap-7">
        <BillPhone pay={pay} />
        <div aria-hidden="true" className="hidden w-[196px] shrink-0 flex-col gap-5 md:flex lg:hidden xl:flex" style={{ transformStyle: 'preserve-3d' }}>
          <FloatCard
            icon={Users}
            tint="ocean"
            z={80}
            title={`Your share ${formatINR(yours.amount)}`}
            sub={shareSub}
            className="-ml-4"
          />
          <FloatCard
            icon={Percent}
            tint="saffron"
            z={40}
            delay="-1.8s"
            title={tipPct ? `Tip ${tipPct}% · ${formatINR(bill.tip)}` : 'No tip'}
            sub={tipPct ? 'Split the same way as the bill' : 'Totally up to you'}
            className="ml-4"
          />
          <FloatCard
            icon={HandCoins}
            tint="basil"
            z={100}
            delay="-3.2s"
            title={`${paidCount} of ${bill.shares.length} paid`}
            sub={`Table 5 · ${formatINR(bill.total)} total`}
          />
          <FloatCard icon={ShieldCheck} tint="plum" z={30} delay="-4.6s" title="Demo only" sub="No money moves" className="ml-6" />
        </div>
      </Tilt>
    </>
  )
}
