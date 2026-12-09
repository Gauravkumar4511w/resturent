// AI menu scan — step 2: reading. Animated progress while the photos upload and the AI reads
// them: Uploading → Reading the menu → Finding prices → Sorting into categories.
import { useEffect, useState } from 'react'
import { CircleCheck } from 'lucide-react'
import { Button, ProgressBar, Screen, Spinner } from '../ui/kit.jsx'
import { cx } from '../ui/tints.js'
import { BottomBar, StepHeading } from './parts.jsx'

const READING_STEPS = ['Uploading', 'Reading the menu', 'Finding prices', 'Sorting into categories']
const STARTS = [900, 2600, 4600] // ms after start when steps 2, 3 and 4 begin

export default function ReadingStep({ pages, finished, onDone, onCancel }) {
  const [step, setStep] = useState(0)

  // Walk through the steps while waiting (the last one stays until the answer arrives).
  useEffect(() => {
    if (finished) return
    const timers = STARTS.map((ms, i) => setTimeout(() => setStep((s) => Math.max(s, i + 1)), ms))
    return () => timers.forEach(clearTimeout)
  }, [finished])

  // Answer arrived: tick off the remaining steps quickly, then hand over.
  useEffect(() => {
    if (!finished) return
    const t = step >= READING_STEPS.length ? setTimeout(onDone, 420) : setTimeout(() => setStep((s) => s + 1), 170)
    return () => clearTimeout(t)
  }, [finished, step, onDone])

  const first = pages[0]
  const current = READING_STEPS[Math.min(step, READING_STEPS.length - 1)]
  return (
    <>
      <style>{'@keyframes et-scan-sweep{0%,100%{top:5%}50%{top:93%}}'}</style>
      <Screen padded={false} className="px-4 pt-5 pb-8">
        <div className="mx-auto w-44">
          <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-ink-900/[0.06] shadow-clay-lg ring-1 ring-line">
            {first && (
              <img
                src={first.src}
                alt=""
                className="absolute inset-0 h-full w-full object-contain"
                style={{ transform: `rotate(${first.rotation}deg)${first.rotation % 180 ? ' scale(0.75)' : ''}` }}
              />
            )}
            <div className="absolute inset-0 bg-linear-to-b from-tomato-500/5 to-tomato-500/15" aria-hidden="true" />
            {!finished && <div className="absolute inset-x-2 top-[5%] h-1 rounded-full bg-tomato-500 shadow-[0_0_18px_4px_rgb(238_82_40/0.5)] animate-[et-scan-sweep_2.4s_ease-in-out_infinite] motion-reduce:animate-none" aria-hidden="true" />}
          </div>
          {pages.length > 1 && <p className="mt-2 text-center text-[12.5px] font-semibold text-ink-500">+ {pages.length - 1} more page{pages.length > 2 ? 's' : ''}</p>}
        </div>

        <div className="mt-6 text-center">
          <StepHeading>
            Reading your <em className="accent text-tomato-700">menu</em>…
          </StepHeading>
          <p className="mt-1 text-[14px] text-ink-500">This usually takes a few seconds per page.</p>
        </div>

        <ProgressBar value={finished ? 1 : (step + 0.5) / READING_STEPS.length} label="Scan progress" className="mt-5" />
        <ol className="mt-5 space-y-1 rounded-3xl bg-white p-2 shadow-clay ring-1 ring-line/70">
          {READING_STEPS.map((label, i) => {
            const done = i < step
            const active = i === step && !finished
            return (
              <li key={label} className={cx('flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[15px] font-semibold transition', active ? 'bg-tomato-50 text-ink-900' : done ? 'text-ink-800' : 'text-ink-400')}>
                {done ? <CircleCheck className="size-5 text-basil-600" aria-hidden="true" /> : active ? <Spinner className="size-5" label="" /> : <span className="size-5 rounded-full border-2 border-ink-300" aria-hidden="true" />}
                {label}
                <span className="sr-only">{done ? ' — done' : active ? ' — in progress' : ''}</span>
              </li>
            )
          })}
        </ol>
        <p className="sr-only" aria-live="polite">
          {finished ? 'Done. Opening the dishes for review.' : `${current}…`}
        </p>
      </Screen>
      <BottomBar>
        <Button variant="ghost" block onClick={onCancel} disabled={finished}>
          Cancel
        </Button>
      </BottomBar>
    </>
  )
}
