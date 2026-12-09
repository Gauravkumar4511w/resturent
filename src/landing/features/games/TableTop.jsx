import { useEffect, useRef } from 'react'
import { ArrowRight, Crown, QrCode } from 'lucide-react'
import { GUESTS, TABLE } from '../../../data/table.js'
import { useCountUp, usePop } from '../../../lib/motion.js'
import { Avatar, LiveDot } from '../../ui/primitives.jsx'
import { TINTS } from '../../ui/tints.js'
import { play, useFlip } from './hooks.js'
import { ALL_TABLES, GAME_BY_ID, ordinal } from './gameData.js'

// Where each guest sits around the 3D table (token base, in % of the table top).
// You sit nearest the viewer.
const SEATS = {
  priya: 'left-1/2 -top-[4%]',
  arjun: 'left-[104%] top-1/2',
  sam: '-left-[4%] top-1/2',
  you: 'left-1/2 top-[106%]',
}
// Plates on the table in front of each seat.
const PLATES = ['left-1/2 top-[17%]', 'left-[83%] top-1/2', 'left-[17%] top-1/2', 'left-1/2 top-[83%]']

/**
 * "With my table": the four guests at Table 5 seated around a 3D table (their
 * name cards stand up off the table and hop when they score), then a ranked
 * scoreboard with what each of them is playing on their own phone.
 */
export default function TableTop({ scores, activity, game, t5, t5Rank, onSeeRoom }) {
  const rows = GUESTS.map((g, i) => ({ ...g, i, score: scores[g.id] })).sort((a, b) => b.score - a.score || a.i - b.i)
  const leader = rows[0].id
  const max = Math.max(1, rows[0].score)
  const register = useFlip(rows.map((r) => r.id).join())

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h3 className="t-title text-lg">{TABLE.label} scoreboard</h3>
        <LiveDot label={`${GUESTS.length} playing`} />
      </div>
      <p className="mt-2 flex items-start gap-2 text-sm leading-snug text-ink-700">
        <QrCode className="mt-0.5 size-4 shrink-0 text-tomato-700" aria-hidden="true" />
        <span>Everyone at {TABLE.label} joins from their own phone. Same QR, no app.</span>
      </p>

      {/* 3D table with the four guests. Decorative: the list below has the same scores. */}
      <div aria-hidden="true" className="relative mx-auto mt-2 h-[224px] max-w-[380px] perspective-[760px] perspective-origin-[50%_10%]">
        <span className="absolute top-[60%] left-1/2 h-16 w-64 -translate-x-1/2 rounded-full bg-ink-900/15 blur-2xl" />
        <div className="absolute top-[54%] left-1/2 size-[148px] -translate-x-1/2 -translate-y-1/2 rotate-x-[58deg] transform-3d sm:size-[168px]">
          {/* table: thickness, top, a painted table number, plates */}
          <span className="absolute inset-0 -translate-z-3 rounded-full bg-[#a87543]" />
          <span className="absolute inset-0 -translate-z-2 rounded-full bg-[#b9844f]" />
          <span className="absolute inset-0 -translate-z-1 rounded-full bg-[#c9945f]" />
          <span className="absolute inset-0 rounded-full bg-radial from-[#f8e3c3] to-[#e7c08e] ring-1 ring-[#d6a970]" />
          <span className="absolute inset-3 rounded-full ring-1 ring-white/60" />
          <span className="absolute top-[32%] left-1/2 -translate-x-1/2 -translate-y-1/2 font-serif text-4xl text-[#b07a43]/70 italic">
            {TABLE.id}
          </span>
          {PLATES.map((p) => (
            <span key={p} className={`absolute size-7 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white ring-1 ring-line ${p}`}>
              <span className="absolute inset-1.5 rounded-full ring-1 ring-canvas-3" />
            </span>
          ))}
          {GUESTS.map((g) => (
            <Seat key={g.id} guest={g} score={scores[g.id]} act={activity[g.id]} lead={g.id === leader} pos={SEATS[g.id]} />
          ))}
        </div>
      </div>

      <ol className="relative mt-1 space-y-2" aria-label={`Scores at ${TABLE.label}`}>
        {rows.map((r, idx) => (
          <GuestRow key={r.id} ref={register(r.id)} rank={idx + 1} guest={r} max={max} act={activity[r.id]} game={game} />
        ))}
      </ol>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-canvas-2 px-4 py-3 ring-1 ring-line">
        <p className="text-sm text-ink-700">
          {TABLE.label} total <span className="gmono font-bold text-ink-900">{t5}</span> ·{' '}
          <strong className="font-bold text-ink-900">{ordinal(t5Rank)}</strong> of {ALL_TABLES.length} tables
        </p>
        <button type="button" onClick={onSeeRoom} className="btn-clay-light btn-sm">
          See the room
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

/** A guest's name card standing up off the table top (billboard), hopping when they score. */
function Seat({ guest, score, act, lead, pos }) {
  const hopRef = useRef(null)
  const plusRef = useRef(null)
  const shown = useCountUp(score)
  const you = guest.id === 'you'

  useEffect(() => {
    if (!act.n || !act.pts) return
    const a = play(hopRef.current, [{ transform: 'translateY(0)' }, { transform: 'translateY(-16px)', offset: 0.4 }, { transform: 'translateY(0)' }], {
      duration: 560,
    })
    const b = play(
      plusRef.current,
      [
        { transform: 'translateY(6px)', opacity: 0 },
        { transform: 'translateY(-6px)', opacity: 1, offset: 0.25 },
        { transform: 'translateY(-22px)', opacity: 0 },
      ],
      { duration: 1300, easing: 'ease-out' },
    )
    return () => {
      a?.cancel()
      b?.cancel()
    }
  }, [act.n, act.pts])

  return (
    <div className={`absolute origin-bottom [transform:translate(-50%,-100%)_rotateX(-58deg)] ${pos}`}>
      <div ref={hopRef} className="relative flex flex-col items-center">
        <span ref={plusRef} className="gmono absolute -top-4 text-xs font-extrabold text-basil-700 opacity-0">
          +{act.pts}
        </span>
        <span className={`mb-0.5 h-3.5 ${lead ? 'text-saffron-500' : 'text-transparent'}`}>
          <Crown className="size-3.5 fill-current" />
        </span>
        <span className={`rounded-full p-0.5 ${you ? 'bg-tomato-500' : 'bg-white'} shadow-[0_4px_10px_-4px_rgb(29_25_21/0.45)]`}>
          <Avatar initials={guest.initials} tint={guest.tint} />
        </span>
        <span
          className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] leading-tight font-bold whitespace-nowrap shadow-[0_3px_8px_-4px_rgb(29_25_21/0.4)] ring-1 ${
            you ? 'bg-tomato-600 text-white ring-tomato-700' : 'bg-white text-ink-900 ring-line'
          }`}
        >
          {guest.name}
          <span className="gmono">{shown}</span>
        </span>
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
    <li ref={ref} className={`rounded-2xl px-3 py-2 ${you ? 'bg-tomato-50 ring-2 ring-tomato-200' : 'bg-white ring-1 ring-line'}`}>
      <div className="flex items-center gap-3">
        <span className="gmono w-4 shrink-0 text-center text-xs font-bold text-ink-700">
          <span aria-hidden="true">{rank}</span>
          <span className="sr-only">{ordinal(rank)}:</span>
        </span>
        <Avatar initials={guest.initials} tint={guest.tint} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-sm font-bold text-ink-900">
            {guest.name}
            {you && <span className="pill bg-white px-2 py-0.5 text-[10px] text-tomato-700 ring-1 ring-tomato-200">this phone</span>}
          </p>
          <p className="truncate text-xs text-ink-700">{status}</p>
        </div>
        <span ref={popRef} className="gmono inline-block shrink-0 text-base font-bold text-ink-900">
          {shown}
          <span className="sr-only"> game points</span>
        </span>
      </div>
      <div className="mt-1.5 ml-7 h-1 overflow-hidden rounded-full bg-canvas-2" aria-hidden="true">
        <div
          className={`h-full rounded-full transition-[width] duration-700 ease-out ${TINTS[guest.tint].dot}`}
          style={{ width: `${Math.max(3, (guest.score / max) * 100)}%` }}
        />
      </div>
    </li>
  )
}
