import { Copy, EyeOff, MessageCircleOff, Wifi } from 'lucide-react'
import { FeatureSection, TryHint } from '../ui.jsx'
import WifiPhone from './table/WifiPhone.jsx'

const POINTS = [
  {
    icon: MessageCircleOff,
    title: 'No asking, no hunting',
    text: 'No waving at the waiter. No looking for a tent card under the salt shaker.',
  },
  {
    icon: Wifi,
    title: 'On the screen you already have open',
    text: 'The network name and password sit on your order screen, next to your food status.',
  },
  {
    icon: Copy,
    title: 'One tap to copy',
    text: 'Copy the password, paste it in your WiFi settings, and you are online.',
  },
  {
    icon: EyeOff,
    title: 'Hidden until you want it',
    text: 'The password stays masked until you tap Show, so it is not on display for the room.',
  },
]

export default function GuestWifi() {
  return (
    <FeatureSection
      featureId="wifi"
      band="white"
      reverse
      title="The WiFi password is already on your screen."
      lead="Spice Route Kitchen shows the network name and password on the order screen, so you can get online without asking anyone."
      points={POINTS}
      visual={<WifiPhone />}
    >
      <TryHint className="mt-8">Try it: copy the password, or tap the eye to show it</TryHint>
    </FeatureSection>
  )
}
