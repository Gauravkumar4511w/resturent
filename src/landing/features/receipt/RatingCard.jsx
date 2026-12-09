import { Check, Star } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { prefersReducedMotion } from '../../../lib/motion.js'
import { FOCUS_WITHIN, MINI_LABEL, RATING_TAGS, RATING_WORDS } from './receipt.js'

const STARS = [1, 2, 3, 4, 5]
const REST_Z = 14 // how far chosen stars stand off the card (px)

/**
 * "How was your meal?" — five stars as a native radio group, so one tap (or arrow keys)
 * saves the rating straight away. The chosen star pops out of the card toward you and
 * spins; the stars up to it stay raised. Quick tags are optional.
 */
export default function RatingCard() {
  const name = useId()
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [tags, setTags] = useState([])
  const stars = useRef([])
  const shown = hover || rating

  function rate(n) {
    setRating(n)
    if (prefersReducedMotion()) return
    stars.current.forEach((el, i) => {
      if (!el || typeof el.animate !== 'function' || i > n) return
      const own = i === n
      el.animate(
        own
          ? [
              { transform: `translateZ(${REST_Z}px) rotateY(0deg) scale(1)` },
              { transform: 'translateZ(90px) rotateY(180deg) scale(1.35)', offset: 0.45 },
              { transform: `translateZ(${REST_Z}px) rotateY(360deg) scale(1)` },
            ]
          : [
              { transform: `translateZ(${REST_Z}px)` },
              { transform: `translateZ(${REST_Z + 26}px) translateY(-4px)`, offset: 0.4 },
              { transform: `translateZ(${REST_Z}px)` },
            ],
        { duration: own ? 720 : 420, delay: own ? 0 : (i - 1) * 55, easing: 'cubic-bezier(.2,.8,.2,1)' },
      )
    })
  }

  const toggleTag = (tag) => setTags((t) => (t.includes(tag) ? t.filter((x) => x !== tag) : [...t, tag]))

  return (
    <div className="rounded-3xl bg-white p-4 shadow-clay ring-1 ring-line">
      <fieldset role="radiogroup" aria-labelledby={`${name}-legend`} aria-describedby={`${name}-help`}>
        <legend id={`${name}-legend`} className="text-xl leading-tight font-extrabold tracking-tight text-ink-900">
          How was your meal?
        </legend>
        <p id={`${name}-help`} className="mt-1 text-[12px] leading-snug text-ink-700">
          {rating ? 'Saved. Tap another star to change it.' : 'One tap is enough. No form to fill in.'}
        </p>
        <div className="mt-3 flex justify-between" style={{ perspective: '520px' }} onMouseLeave={() => setHover(0)}>
          {STARS.map((n) => {
            const lit = n <= shown
            const raised = n <= rating
            return (
              <label
                key={n}
                onMouseEnter={() => setHover(n)}
                className={`relative grid size-10 cursor-pointer place-items-center rounded-full ${FOCUS_WITHIN}`}
                style={{ transformStyle: 'preserve-3d' }}
              >
                <input type="radio" name={name} value={n} checked={rating === n} onChange={() => rate(n)} className="sr-only" />
                <span
                  ref={(el) => {
                    stars.current[n] = el
                  }}
                  className="grid place-items-center transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)]"
                  style={{ transform: `translateZ(${raised ? REST_Z : 0}px)` }}
                >
                  <Star
                    aria-hidden="true"
                    strokeWidth={1.6}
                    className={`size-8 transition-colors ${
                      lit ? 'fill-saffron-400 text-saffron-500 drop-shadow-[0_5px_4px_rgb(229_154_11/0.45)]' : 'fill-white text-ink-500'
                    }`}
                  />
                </span>
                <span className="sr-only">
                  {n === 1 ? '1 star' : `${n} stars`}: {RATING_WORDS[n]}
                </span>
              </label>
            )
          })}
        </div>
        <p aria-hidden="true" className="mt-1.5 h-4 text-center text-[12px] font-bold text-saffron-700">
          {shown ? `${RATING_WORDS[shown]} · ${shown}/5` : ''}
        </p>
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
            Thanks! {RATING_WORDS[rating]} · <span className="gmono">{rating}/5</span>
          </p>
          <p className="mt-0.5 text-[12px] leading-snug text-ink-700">The kitchen sees your rating tonight.</p>
          <p className={`mt-3 ${MINI_LABEL}`} id={`${name}-tags`}>
            Anything stand out? <span className="tracking-normal normal-case">(optional)</span>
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
                  className={`pill cursor-pointer py-1.5 ring-1 transition ${
                    on ? 'bg-plum-600 text-white ring-plum-600' : 'bg-white text-ink-700 ring-line-strong hover:bg-canvas'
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
