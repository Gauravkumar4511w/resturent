import { useId, useState } from 'react'
import { Check, Star } from 'lucide-react'
import { rate } from '../../store/actions.js'
import { useStore } from '../../store/store.js'
import { CARD, FOCUS_RING_WITHIN, MINI_LABEL, RATING_TAGS, RATING_WORDS } from './billCopy.js'

const STARS = [1, 2, 3, 4, 5]

/**
 * "How was your meal?" — five stars as a native radio group: one tap (or arrow
 * keys) saves the rating straight away with rate(). No submit button. Quick
 * tags are optional and update the same rating. The rating is read back from
 * the store, so it survives switching tabs.
 */
export default function RatingCard({ table, sessionId, guestId }) {
  const name = useId()
  const rating = useStore((s) => s.ratings.find((r) => r.sessionId === sessionId && r.guestId === guestId))
  const stars = rating?.stars ?? 0
  const tags = rating?.tags ?? []
  const [hover, setHover] = useState(0)
  const shown = hover || stars

  const setStars = (n) => rate({ table, sessionId, guestId, stars: n, tags })
  const toggleTag = (tag) =>
    rate({ table, sessionId, guestId, stars, tags: tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag] })

  return (
    <section className={CARD}>
      <fieldset role="radiogroup" aria-labelledby={`${name}-legend`} aria-describedby={`${name}-hint`}>
        <legend id={`${name}-legend`} className="font-display text-xl leading-tight font-bold text-ink-900">
          How was your meal?
        </legend>
        <p id={`${name}-hint`} className="mt-1 text-[13px] leading-snug text-ink-700">
          {stars ? 'Saved. Tap another star to change it.' : 'One tap is enough. There’s no form to fill in.'}
        </p>
        <div className="mt-3 flex justify-between" onMouseLeave={() => setHover(0)}>
          {STARS.map((n) => (
            <label
              key={n}
              onMouseEnter={() => setHover(n)}
              className={`relative grid size-12 cursor-pointer place-items-center rounded-full transition hover:scale-110 motion-reduce:hover:scale-100 ${FOCUS_RING_WITHIN}`}
            >
              <input type="radio" name={name} value={n} checked={stars === n} onChange={() => setStars(n)} className="sr-only" />
              <Star
                aria-hidden="true"
                strokeWidth={1.6}
                className={`size-10 transition-colors ${n <= shown ? 'fill-saffron-400 text-saffron-500' : 'fill-white text-ink-500'}`}
              />
              <span className="sr-only">
                {n === 1 ? '1 star' : `${n} stars`}: {RATING_WORDS[n]}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <p className="sr-only" aria-live="polite">
        {stars ? `Thanks! You rated your meal ${stars} out of 5: ${RATING_WORDS[stars]}.` : ''}
      </p>

      {stars > 0 && (
        <div className="mt-3 animate-pop-in rounded-2xl bg-plum-50 p-3.5 ring-1 ring-plum-100">
          <p className="flex items-center gap-2 text-sm font-bold text-ink-900">
            <span className="grid size-5 shrink-0 place-items-center rounded-full bg-basil-600 text-white">
              <Check className="size-3" aria-hidden="true" />
            </span>
            Thanks! {RATING_WORDS[stars]} · <span className="mono">{stars}/5</span>
          </p>
          <p className="mt-0.5 text-[13px] leading-snug text-ink-700">The kitchen and the manager see your rating tonight.</p>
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
    </section>
  )
}
