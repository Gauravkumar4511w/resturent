import { useId, useState } from 'react'
import { Star } from 'lucide-react'

const WORDS = ['', 'Not great', 'Could be better', 'Good', 'Great', 'Outstanding']

/** One-tap rating: a single tap on a star submits — no confirm step. */
export default function StarRating({ value, onRate }) {
  const [hover, setHover] = useState(0)
  const labelId = useId()
  const submitted = value > 0
  const shown = submitted ? value : hover

  return (
    <div className="text-center">
      <p id={labelId} className="font-display text-xl font-semibold text-cream-50">
        How was dinner?
      </p>
      <div
        role="group"
        aria-labelledby={labelId}
        className="mt-3 inline-flex gap-1"
        onMouseLeave={() => setHover(0)}
      >
        {[1, 2, 3, 4, 5].map((n) => {
          const on = n <= shown
          return (
            <button
              key={n}
              type="button"
              aria-label={`Rate ${n} star${n > 1 ? 's' : ''}`}
              aria-pressed={value === n}
              aria-disabled={submitted}
              onMouseEnter={() => !submitted && setHover(n)}
              onFocus={() => !submitted && setHover(n)}
              onBlur={() => setHover(0)}
              onClick={() => !submitted && onRate(n)}
              className={`grid size-11 place-items-center rounded-full transition ${
                submitted ? 'cursor-default' : 'cursor-pointer hover:scale-110 active:scale-95'
              }`}
            >
              <Star
                aria-hidden="true"
                className={`size-8 transition-colors ${on ? 'fill-ember-400 text-ember-400' : 'text-cream-200/30'}`}
              />
            </button>
          )
        })}
      </div>
      <p className="mt-2 min-h-5 text-sm text-cream-200/70">
        <span aria-live="polite">
          {submitted && (
            <>
              <span className="font-semibold text-cream-50">Thank you!</span> Your {value}-star rating went straight to
              the manager.
            </>
          )}
        </span>
        {!submitted && (hover ? WORDS[hover] : 'One tap sends it — no forms.')}
      </p>
    </div>
  )
}
