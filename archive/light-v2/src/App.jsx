import Nav from './components/Nav.jsx'
import Footer from './components/Footer.jsx'
import Hero from './components/sections/Hero.jsx'
import FeatureOverview from './components/sections/FeatureOverview.jsx'
import QrOrdering from './components/sections/QrOrdering.jsx'
import MenuBrowse from './components/sections/MenuBrowse.jsx'
import DishCustomize from './components/sections/DishCustomize.jsx'
import OrderTracking from './components/sections/OrderTracking.jsx'
import GuestWifi from './components/sections/GuestWifi.jsx'
import Loyalty from './components/sections/Loyalty.jsx'
import MiniGames from './components/sections/MiniGames.jsx'
import WaiterCall from './components/sections/WaiterCall.jsx'
import BillSplit from './components/sections/BillSplit.jsx'
import Receipt from './components/sections/Receipt.jsx'
import ForRestaurants from './components/sections/ForRestaurants.jsx'
import FinalCTA from './components/sections/FinalCTA.jsx'

// Story order follows one dinner at table T5, from the diner's side:
// scan → browse → customize → track → WiFi / rewards / games while waiting
// → call the waiter → split & pay → receipt & rating → (for restaurants) → demo.
export default function App() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[100] rounded-full bg-tomato-600 px-4 py-2 font-bold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <FeatureOverview />
        <QrOrdering />
        <MenuBrowse />
        <DishCustomize />
        <OrderTracking />
        <GuestWifi />
        <Loyalty />
        <MiniGames />
        <WaiterCall />
        <BillSplit />
        <Receipt />
        <ForRestaurants />
        <FinalCTA />
      </main>
      <Footer />
    </>
  )
}
