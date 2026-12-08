import { ArrowRight, QrCode } from 'lucide-react'
import { Avatar, LiveDot } from '../../ui.jsx'
import { GUESTS, TABLE } from '../../../data/table.js'
import { TINTS } from '../../../lib/tints.js'
import { useCountUp, usePop } from '../../../lib/motion.js'
import { useFlip } from './hooks.js'
import { ALL_TABLES, GAME_BY_ID, ordinal } from './gameData.js'

/**
 * "With my table": the four guests at Table 5 on one scoreboard. You play on
 * this phone; the others' scores move as they play on their own phones.
 */
export default function TableScoreboard({ scores, activity, game, t5, t5Rank, onSeeRoom }) {
  const rows = GUESTS.map((g, i) => ({ ...g, i, score: scores[g.id] })).sort((a, b) => b.score - a.score || a.i - b.i)
  const max = Math.max(1, rows[0].score)
  const register = useFlip(rows.map((r) => r.id).join())

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h3 className="h-card text-lg">{TABLE.label} scoreboard</h3>
        <LiveDot label={`${GUESTS.length} playing`} />
      </div>

      <p className="mt-3 flex items-start gap-3 rounded-2xl bg-tomato-50 p-3.5 text-sm leading-snug text-ink-700 ring-1 ring-tomato-100">
        <QrCode className="mt-0.5 size-5 shrink-0 text-tomato-700" aria-hidden="true" />
        <span>
          <strong className="font-bold text-ink-900">Everyone at {TABLE.label} joins from their own phone</strong> — same QR, no
          app.
        </span>
      </p>

      <ol className="relative mt-4 space-y-2" aria-label={`Scores at ${TABLE.label}`}>
        {rows.map((r, idx) => (
          <GuestRow key={r.id} ref={register(r.id)} rank={idx + 1} guest={r} max={max} act={activity[r.id]} game={game} />
        ))}
      </ol>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-paper-2 px-4 py-3 ring-1 ring-line">
        <p className="text-sm text-ink-700">
          {TABLE.label} game score <span className="mono font-bold text-ink-900">{t5}</span> ·{' '}
          <strong className="font-bold text-ink-900">{ordinal(t5Rank)}</strong> of {ALL_TABLES.length} tables
        </p>
        <button type="button" onClick={onSeeRoom} className="btn-secondary px-4 py-2">
          See the room
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

function GuestRow({ ref, rank, guest, max, act, game }) {
  const shown = useCountUp(guest.score)
  const popRef = usePop(act.n)
  const you = guest.id === 'you'
  const status = you
    ? `Playing ${GAME_BY_ID[game].label}${act.n ? ` · last +${act.pts}` : ''}`
    : `${GAME_BY_ID[act.game].label} · ${act.text}${act.pts ? ` +${act.pts}` : ''}`

  return (
    <li
      ref={ref}
      className={`rounded-2xl px-3 py-2.5 ${you ? 'bg-tomato-50 ring-2 ring-tomato-200' : 'bg-white ring-1 ring-line'}`}
    >
      <div className="flex items-center gap-3">
        <span className="mono w-4 shrink-0 text-center text-xs font-bold text-ink-500">{rank}</span>
        <span className="relative shrink-0">
          <Avatar initials={guest.initials} tint={guest.tint} />
          <span className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full bg-basil-500 ring-2 ring-white" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-sm font-bold text-ink-900">
            {guest.name}
            {you && <span className="chip bg-white px-2 py-0.5 text-[10px] text-tomato-700 ring-1 ring-tomato-200">this phone</span>}
          </p>
          <p className="truncate text-xs text-ink-500">{status}</p>
        </div>
        <span ref={popRef} className="mono inline-block shrink-0 text-base font-bold text-ink-900">
          {shown}
          <span className="sr-only"> game points</span>
        </span>
      </div>
      <div className="mt-2 ml-7 h-1 overflow-hidden rounded-full bg-paper-2" aria-hidden="true">
        <div
          className={`h-full rounded-full transition-[width] duration-700 ease-out ${TINTS[guest.tint].dot}`}
          style={{ width: `${Math.max(3, (guest.score / max) * 100)}%` }}
        />
      </div>
    </li>
  )
}
