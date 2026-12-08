import { Bot, Hand } from 'lucide-react'
import { setSettings } from '../store/actions.js'
import { BTN } from './staffData.js'

/**
 * Explains the demo autopilot (sim.js), which does staff work after a short delay
 * when nobody acts, and lets the user switch it off to run the floor by hand.
 */
export default function AutopilotNote({ on }) {
  return on ? (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl bg-ocean-50 px-4 py-2.5 text-sm text-ocean-700 ring-1 ring-ocean-200">
      <Bot className="size-4 shrink-0" aria-hidden="true" />
      <p className="min-w-0 flex-1 basis-64">
        <strong className="font-bold">Autopilot is on.</strong> Anything left for about 20 seconds is handled for you (dispatching, answering requests, serving, confirming cash), and the kitchen cooks on its own.
      </p>
      <button type="button" onClick={() => setSettings({ autopilot: false })} className={`${BTN.secondary} ${BTN.sm}`}>
        <Hand className="size-3.5" aria-hidden="true" />
        Turn off and run the floor yourself
      </button>
    </div>
  ) : (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl bg-white px-4 py-2.5 text-sm text-ink-700 ring-1 ring-line">
      <Hand className="size-4 shrink-0 text-ink-500" aria-hidden="true" />
      <p className="min-w-0 flex-1 basis-64">
        <strong className="font-bold text-ink-900">You are running the floor.</strong> Autopilot is off: orders, requests and payments wait for you, and dishes only cook when someone works the kitchen display.
      </p>
      <button type="button" onClick={() => setSettings({ autopilot: true })} className={`${BTN.secondary} ${BTN.sm}`}>
        <Bot className="size-3.5" aria-hidden="true" />
        Turn autopilot on
      </button>
    </div>
  )
}
