import { Crown } from 'lucide-react'
import { TABLE } from '../../../data/table.js'
import { useCountUp, usePop } from '../../../lib/motion.js'
import { LiveDot } from '../../ui/primitives.jsx'
import { useEnter, useFlip } from './hooks.js'
import { GAME_BY_ID, TABLE_PLAYERS, ordinal, tableLabel } from './gameData.js'

// One podium step per place. Static class strings (Tailwind needs to see them whole).
// `order` puts 2nd left, 1st centre, 3rd right while the DOM stays 1-2-3 for screen readers.
const STEPS = [
  {
    order: 'order-2',
    h: 'h-24',
    front: 'bg-linear-to-b from-saffron-200 to-saffron-300',
    top: 'bg-saffron-100',
    side: 'bg-saffron-400',
    num: 'text-saffron-700',
  },
  {
    order: 'order-1',
    h: 'h-16',
    front: 'bg-linear-to-b from-ocean-100 to-ocean-200',
    top: 'bg-ocean-50',
    side: 'bg-ocean-300',
    num: 'text-ocean-700',
  },
  {
    order: 'order-3',
    h: 'h-11',
    front: 'bg-linear-to-b from-tomato-100 to-tomato-200',
    top: 'bg-tomato-50',
    side: 'bg-tomato-300',
    num: 'text-tomato-700',
  },
]

/**
 * "Table vs table": every table in the room on one live board. The top three
 * stand on a CSS 3D podium (real boxes: front, top and side faces); the rest
 * follow in a list that slides when the order changes. Table 5's total is its
 * four players added up, so your score moves it.
 */
export default function TablesBoard({ board, activity, t5Bumps }) {
  const top3 = board.slice(0, 3)
  const rest = board.slice(3)
  const register = useFlip(rest.map((r) => r.id).join())
  const max = Math.max(1, board[0].score)
  const bumpsOf = (id) => (id === TABLE.id ? t5Bumps : activity[id].n)

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h3 className="t-title text-lg">Tonight’s tables</h3>
        <LiveDot label="Live" />
      </div>

      {/* Podium */}
      <div className="relative mx-auto mt-3 max-w-[400px] perspective-[520px] perspective-origin-[50%_-90%]">
        <span aria-hidden="true" className="absolute inset-x-6 -bottom-3 h-8 rounded-full bg-ink-900/15 blur-xl" />
        <ol aria-label="Top three tables" className="relative flex items-end gap-3 px-6 pt-20 transform-3d sm:gap-4">
          {top3.map((r, idx) => (
            <PodiumStep key={idx} step={STEPS[idx]} rank={idx + 1} row={r} bumps={bumpsOf(r.id)} />
          ))}
        </ol>
      </div>

      <ol start={4} className="relative mt-6 space-y-1.5" aria-label="Other tables">
        {rest.map((r, idx) => (
          <TableRow key={r.id} ref={register(r.id)} rank={idx + 4} row={r} max={max} act={activity[r.id]} bumps={bumpsOf(r.id)} />
        ))}
      </ol>
      <p className="mt-4 text-xs leading-relaxed text-ink-700">
        {TABLE.label}’s score is everyone at the table added up. Other tables play from their own phones too.
      </p>
    </div>
  )
}

function PodiumStep({ step, rank, row, bumps }) {
  const mine = row.id === TABLE.id
  return (
    <li className={`relative min-w-0 flex-1 transform-3d ${step.order}`}>
      <span className="sr-only">
        {ordinal(rank)}: {tableLabel(row.id)}
        {mine ? ' (your table)' : ''}, {row.score} game points
      </span>
      <div aria-hidden="true" className={`relative w-full transform-3d ${step.h}`}>
        {/* top, sides, front */}
        <span className={`absolute inset-x-0 bottom-full h-10 origin-bottom rotate-x-90 ${step.top}`} />
        <span className={`absolute inset-y-0 right-full w-10 origin-right -rotate-y-90 ${step.side}`} />
        <span className={`absolute inset-y-0 left-full w-10 origin-left rotate-y-90 ${step.side}`} />
        <span className={`absolute inset-0 grid place-items-center ${step.front} [box-shadow:inset_0_1px_0_rgb(255_255_255/0.6)]`}>
          <span className={`font-serif text-4xl leading-none italic ${step.num}`}>{rank}</span>
        </span>
        {/* the table's token stands in the middle of the top face */}
        <span className="absolute bottom-full left-1/2 -translate-x-1/2 -translate-z-5">
          <Token key={row.id} id={row.id} score={row.score} mine={mine} first={rank === 1} bumps={bumps} />
        </span>
      </div>
    </li>
  )
}

/** A table's name card on the podium. Drops in when a table takes the step; pops when it scores. */
function Token({ id, score, mine, first, bumps }) {
  const enterRef = useEnter([{ transform: 'translateY(-44px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 560 })
  const popRef = usePop(bumps)
  const shown = useCountUp(score)
  return (
    <span ref={enterRef} className="mb-1 flex flex-col items-center">
      {first && <Crown className="mb-0.5 size-4 fill-current text-saffron-500" />}
      <span
        ref={popRef}
        className={`flex flex-col items-center rounded-xl px-2.5 py-1 leading-tight shadow-[0_6px_14px_-6px_rgb(29_25_21/0.45)] ring-1 ${
          mine ? 'bg-tomato-600 text-white ring-tomato-700' : 'bg-white text-ink-900 ring-line'
        }`}
      >
        <span className="gmono text-xs font-extrabold whitespace-nowrap">{id}</span>
        <span className={`gmono text-[11px] font-bold ${mine ? 'text-white' : 'text-ink-700'}`}>{shown}</span>
      </span>
      {mine && <span className="mt-0.5 text-[10px] font-extrabold tracking-wide text-tomato-700 uppercase">You</span>}
    </span>
  )
}

function TableRow({ ref, rank, row, max, act, bumps }) {
  const shown = useCountUp(row.score)
  const popRef = usePop(bumps)
  const mine = row.id === TABLE.id
  const status = mine
    ? `4 players · that’s you`
    : act.n
      ? `+${act.pts} in ${GAME_BY_ID[act.game].label}`
      : `${TABLE_PLAYERS[row.id]} players · ${GAME_BY_ID[act.game].label}`

  return (
    <li ref={ref} className={`flex items-center gap-3 rounded-2xl px-3 py-2 ${mine ? 'bg-tomato-50 ring-2 ring-tomato-300' : 'bg-white ring-1 ring-line'}`}>
      <span className="gmono w-5 shrink-0 text-center text-xs font-bold text-ink-700">
        <span aria-hidden="true">{rank}</span>
        <span className="sr-only">{ordinal(rank)}:</span>
      </span>
      <span
        className={`gmono grid size-9 shrink-0 place-items-center rounded-xl text-xs font-extrabold ${
          mine
            ? 'bg-linear-to-b from-tomato-500 to-tomato-700 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_3px_0_var(--color-tomato-800)]'
            : 'bg-canvas-2 text-ink-700 ring-1 ring-line shadow-[0_3px_0_var(--color-line-strong)]'
        }`}
        aria-hidden="true"
      >
        {row.id}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-sm font-bold text-ink-900">
          {tableLabel(row.id)}
          {mine && <span className="pill bg-tomato-600 px-2 py-0.5 text-[10px] text-white">You</span>}
        </p>
        <p className="truncate text-xs text-ink-700">{status}</p>
      </div>
      <div className="hidden h-1.5 w-20 shrink-0 overflow-hidden rounded-full bg-canvas-2 sm:block" aria-hidden="true">
        <div
          className={`h-full rounded-full transition-[width] duration-700 ease-out ${mine ? 'bg-tomato-500' : 'bg-ink-500'}`}
          style={{ width: `${Math.max(4, (row.score / max) * 100)}%` }}
        />
      </div>
      <span ref={popRef} className="gmono inline-block w-11 shrink-0 text-right text-base font-bold text-ink-900">
        {shown}
        <span className="sr-only"> game points</span>
      </span>
    </li>
  )
}
