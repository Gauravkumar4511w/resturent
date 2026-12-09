// One-tap star rating (re-tapping updates it) with optional quick tags.
import { Star } from 'lucide-react'
import { rate } from '../../store/actions.js'
import { haptic } from '../../ui/hooks.js'
import { toast } from '../../ui/toast.js'
import { Card, Chip } from '../../ui/kit.jsx'
import { cx } from '../../ui/tints.js'

const TAGS = ['Great food', 'Fast service', 'Friendly staff', 'Fun games', 'Good value']
const WORDS = ['', 'Sorry it wasn’t great', 'Could be better', 'Good', 'Really good', 'Loved it!']

export default function RatingCard({ c }) {
  const { s, me, table, session } = c
  const mine = s.ratings.find((r) => r.sessionId === session.id && r.guestId === me.guestId)
  const stars = mine?.stars ?? 0
  const tags = mine?.tags ?? []

  const setStars = (n) => {
    haptic(15)
    rate({ table, sessionId: session.id, guestId: me.guestId, stars: n, tags })
    if (!mine) toast('Thanks for rating your meal!', { tone: 'success' })
  }
  const toggle = (t) => {
    rate({ table, sessionId: session.id, guestId: me.guestId, stars: stars || 5, tags: tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t] })
  }

  return (
    <Card className="p-4">
      <h2 className="text-[16px] font-extrabold tracking-[-0.02em] text-ink-900">
        How was <em className="accent text-tomato-700">everything?</em>
      </h2>
      <p className="text-[13px] text-ink-500">One tap is enough — it helps the kitchen a lot.</p>
      <div className="mt-3 flex items-center justify-between" role="group" aria-label="Rate your meal">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setStars(n)}
            aria-pressed={stars === n}
            aria-label={`${n} ${n === 1 ? 'star' : 'stars'}`}
            className="grid size-14 cursor-pointer place-items-center rounded-2xl transition hover:bg-saffron-50 active:scale-90"
          >
            <Star className={cx('size-10 transition', n <= stars ? 'fill-saffron-400 text-saffron-500' : 'text-ink-300')} strokeWidth={1.8} aria-hidden="true" />
          </button>
        ))}
      </div>
      <p className="mt-1 h-5 text-center text-[14px] font-bold text-ink-800" aria-live="polite">
        {WORDS[stars]}
      </p>
      {stars > 0 && (
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="What did you like?">
          {TAGS.map((t) => (
            <Chip key={t} selected={tags.includes(t)} onClick={() => toggle(t)}>
              {t}
            </Chip>
          ))}
        </div>
      )}
    </Card>
  )
}
