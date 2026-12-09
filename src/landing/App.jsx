// EmberTable landing page — v3, "clay 3D" light redesign.
// One dinner at table T5 told in three acts, from the diner's side:
//   I  Order  — scan the QR → browse & search → customize
//   II Wait   — live tracking → WiFi → rewards → games
//   III Settle — waiter call → split, tip & pay → receipt & rating
// then the restaurant side and the demo form.

import Nav from './sections/Nav.jsx'
import Hero from './sections/Hero.jsx'
import Overview from './sections/overview/Overview.jsx'
import ActIntro from './sections/ActIntro.jsx'
import QrOrdering from './features/qr/QrOrdering.jsx'
import MenuBrowse from './features/menu/MenuBrowse.jsx'
import DishCustomize from './features/customize/DishCustomize.jsx'
import OrderTracking from './features/tracking/OrderTracking.jsx'
import GuestWifi from './features/wifi/GuestWifi.jsx'
import Loyalty from './features/rewards/Loyalty.jsx'
import MiniGames from './features/games/MiniGames.jsx'
import WaiterCall from './features/service/WaiterCall.jsx'
import BillSplit from './features/pay/BillSplit.jsx'
import Receipt from './features/receipt/Receipt.jsx'
import ForRestaurants from './sections/restaurants/ForRestaurants.jsx'
import FinalCTA from './sections/demo/FinalCTA.jsx'
import Footer from './sections/Footer.jsx'

export default function App() {
  return (
    <div className="landing overflow-x-clip">
      <a
        href="#main"
        className="sr-only z-[100] rounded-full bg-tomato-600 px-4 py-2 font-bold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <Overview />

        <ActIntro act="order" />
        <QrOrdering />
        <MenuBrowse />
        <DishCustomize />

        <ActIntro act="wait" />
        <OrderTracking />
        <GuestWifi />
        <Loyalty />
        <MiniGames />

        <ActIntro act="settle" />
        <WaiterCall />
        <BillSplit />
        <Receipt />

        <ForRestaurants />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  )
}
