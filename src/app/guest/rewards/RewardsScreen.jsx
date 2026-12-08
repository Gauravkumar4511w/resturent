import { useState } from 'react'
import { useStore } from '../../store/store.js'
import GuestHeader from '../GuestHeader.jsx'
import { useGuest } from '../guestContext.js'
import JoinForm from './JoinForm.jsx'
import MemberView from './MemberView.jsx'
import { fmtPoints } from './rewardsModel.js'

/** Loyalty: join with a phone number, see points, redeem rewards into the cart. */
export default function RewardsScreen() {
  const { memberId, setMemberId } = useGuest()
  const member = useStore((s) => (memberId ? s.loyalty.members[memberId] : null))
  // Which heading to focus after the view swaps (join ↔ member), so focus isn't lost.
  const [focus, setFocus] = useState(null)

  return (
    <>
      <GuestHeader
        title="Rewards"
        subtitle={member ? `${fmtPoints(member.points)} points · ${member.phone}` : 'Join with your phone number'}
      />
      <div className="px-4 pt-4">
        {member ? (
          <MemberView
            key={member.id}
            member={member}
            focusHeading={focus === 'member'}
            onLogout={() => {
              setMemberId(null)
              setFocus('join')
            }}
          />
        ) : (
          <JoinForm
            expired={!!memberId}
            focusHeading={focus === 'join'}
            onJoined={(id) => {
              setMemberId(id)
              setFocus('member')
            }}
          />
        )}
      </div>
    </>
  )
}
