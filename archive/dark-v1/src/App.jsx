import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import Footer from './components/Footer.jsx'
import LiveEventTicker from './components/LiveEventTicker.jsx'
import HowItWorks from './components/sections/HowItWorks.jsx'
import GuestOrdering from './components/sections/GuestOrdering.jsx'
import StaffConsole from './components/sections/StaffConsole.jsx'
import KitchenDisplay from './components/sections/KitchenDisplay.jsx'
import WhileYouWait from './components/sections/WhileYouWait.jsx'
import Checkout from './components/sections/Checkout.jsx'
import ManagerOps from './components/sections/ManagerOps.jsx'
import TechStack from './components/sections/TechStack.jsx'
import FinalCTA from './components/sections/FinalCTA.jsx'

// Story order follows one dinner at table T5:
// scan & order → staff console → kitchen → waiting → pay & rate → manager view → how it's built.
export default function App() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[100] rounded-full bg-ember-500 px-4 py-2 font-semibold text-char-950 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <HowItWorks />
        <GuestOrdering />
        <StaffConsole />
        <KitchenDisplay />
        <WhileYouWait />
        <Checkout />
        <ManagerOps />
        <TechStack />
        <FinalCTA />
      </main>
      <Footer />
      <LiveEventTicker />
    </>
  )
}
