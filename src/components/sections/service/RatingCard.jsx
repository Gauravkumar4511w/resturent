import { Check, Star } from 'lucide-react'
import { useId, useState } from 'react'
import { RATING_TAGS, RATING_WORDS } from './receipt.js'
import { FOCUS_RING_WITHIN, MINI_LABEL } from './styles.js'

const STARS = [1, 2, 3, 4, 5]

/**
 * "How was your meal?" — five stars as a native radio group, so one tap (or arrow
 * keys) records the rating straight away. No submit button. Quick tags are optional.
 */
export default function RatingCard() {
  const name = useId()
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [tags, setTags] = useState([])
  const shown = hover || rating

  const toggleTag = (tag) => setTags((t) => (t.includes(tag) ? t.filter((x) => x !== tag) : [...t, tag]))

  return (
    <div className="rounded-3xl bg-white p-4 shadow-soft ring-1 ring-line">
      <fieldset role="radiogroup" aria-labelledby={`${name}-legend`}>
        <legend id={`${name}-legend`} className="font-display text-xl leading-tight font-bold text-ink-900">
          How was your meal?
        </legend>
        <p className="mt-1 text-[12px] leading-snug text-ink-700">
          {rating ? 'Saved. Tap another star to change it.' : 'One tap is enough. No form to fill in.'}
        </p>
        <div className="mt-3 flex justify-between" onMouseLeave={() => setHover(0)}>
          {STARS.map((n) => (
            <label
              key={n}
              onMouseEnter={() => setHover(n)}
              className={`relative grid size-11 cursor-pointer place-items-center rounded-full transition hover:scale-110 motion-reduce:hover:scale-100 ${FOCUS_RING_WITHIN}`}
            >
              <input
                type="radio"
                name={name}
                value={n}
                checked={rating === n}
                onChange={() => setRating(n)}
                className="sr-only"
              />
              <Star
                aria-hidden="true"
                strokeWidth={1.6}
                className={`size-9 transition-colors ${n <= shown ? 'fill-saffron-400 text-saffron-500' : 'fill-white text-ink-500'}`}
              />
              <span className="sr-only">{n === 1 ? '1 star' : `${n} stars`}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <p className="sr-only" aria-live="polite">
        {rating ? `Thanks! You rated your meal ${rating} out of 5: ${RATING_WORDS[rating]}.` : ''}
      </p>

      {rating > 0 && (
        <div className="mt-3 animate-pop-in rounded-2xl bg-plum-50 p-3 ring-1 ring-plum-100">
          <p className="flex items-center gap-2 text-[13px] font-bold text-ink-900">
            <span className="grid size-5 place-items-center rounded-full bg-basil-600 text-white">
              <Check className="size-3" aria-hidden="true" />
            </span>
            Thanks! {RATING_WORDS[rating]} · <span className="mono">{rating}/5</span>
          </p>
          <p className="mt-0.5 text-[12px] leading-snug text-ink-700">The kitchen sees your rating tonight.</p>
          <p className={`mt-3 ${MINI_LABEL}`} id={`${name}-tags`}>
            Anything stand out? <span className="normal-case tracking-normal">(optional)</span>
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-labelledby={`${name}-tags`}>
            {RATING_TAGS.map((tag) => {
              const on = tags.includes(tag)
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleTag(tag)}
                  className={`chip cursor-pointer py-1.5 ring-1 transition ${
                    on ? 'bg-plum-600 text-white ring-plum-600' : 'bg-white text-ink-700 ring-line-strong hover:bg-paper-2'
                  }`}
                >
                  {on && <Check className="size-3" aria-hidden="true" />}
                  {tag}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
