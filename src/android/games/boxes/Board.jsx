// Roti Boxes board — dots and boxes on an SVG grid (~340 px). Board contract: games/README.md.
// Drawing: the SVG. Input: a real <button> over every undrawn line (≥ 32 px thick hit area,
// hover / press preview, keyboard focus + Enter, labelled "Line between row 2 column 3 and …").
import { haptic } from '../../ui/hooks.js'
import { DOT, cx } from '../../ui/tints.js'
import TurnBanner from '../hub/TurnBanner.jsx'
import { BOX_FILL, BOX_TEXT, STROKE, initials, nameOf, playerOf, playerTint } from '../hub/colors.js'
import { DOTS, SIZE, TOTAL_LINES, TURN_MS, allEdges, parseEdge } from './logic.js'

const VB = 340
const M = 26 // margin around the dots
const S = (VB - 2 * M) / SIZE // 72 — distance between dots
const HIT = 34 // hit-area thickness (viewBox units ≈ px at full size)
const pct = (v) => `${(v / VB) * 100}%`
const EDGES = allEdges().map((id) => ({ id, ...parseEdge(id) }))

function geometry({ d, r, c }) {
  const x = M + c * S
  const y = M + r * S
  return d === 'h' ? { x1: x, y1: y, x2: x + S, y2: y } : { x1: x, y1: y, x2: x, y2: y + S }
}

function edgeLabel({ d, r, c }) {
  const to = d === 'h' ? `row ${r + 1} column ${c + 2}` : `row ${r + 2} column ${c + 1}`
  return `Line between row ${r + 1} column ${c + 1} and ${to}`
}

function hitStyle({ d, r, c }) {
  const x = M + c * S
  const y = M + r * S
  return d === 'h'
    ? { left: pct(x + 10), top: pct(y - HIT / 2), width: pct(S - 20), height: pct(HIT) }
    : { left: pct(x - HIT / 2), top: pct(y + 10), width: pct(HIT), height: pct(S - 20) }
}

function bannerNote(room, state, meId) {
  const l = state.last
  if (!l) return 'Close a box to score 5 and go again.'
  const who = nameOf(room, l.by, meId)
  if (l.timeout) return `${who} ran out of time.`
  const n = l.boxes?.length ?? 0
  if (n) return `${who} closed ${n === 1 ? 'a box' : `${n} boxes`} +${n * 5}`
  return `${who} drew a line.`
}

export default function Board({ room, state, me, move, now }) {
  const turnId = state.order[state.turn]
  const playing = state.phase === 'play'
  const myTurn = playing && turnId === me?.id
  const myTint = playerTint(room, me?.id)
  const drawn = Object.keys(state.lines).length
  const myBoxes = Object.values(state.boxes).filter((id) => id === me?.id).length
  const last = state.last && !state.last.timeout ? state.last : null
  const mine = last?.by === me?.id && last.boxes?.length ? 'Box! Go again — draw another line' : 'Your turn — draw a line'

  function draw(edge) {
    if (!myTurn || state.lines[edge]) return
    haptic(10)
    move({ type: 'line', edge })
  }

  return (
    <div className="flex flex-col gap-3">
      <TurnBanner room={room} state={state} me={me} now={now} turnMs={TURN_MS} mine={mine} theirs={(name) => `${name} is drawing…`} note={bannerNote(room, state, me?.id)} done={playing ? null : 'All lines drawn!'} />

      <div className="flex items-center justify-between px-1">
        <p className="font-gmono text-[11px] font-bold tracking-wider text-ink-500 uppercase">
          Lines {drawn}/{TOTAL_LINES}
        </p>
        <span className="rounded-full bg-basil-50 px-2.5 py-1 font-gmono text-[11.5px] font-bold text-basil-700 ring-1 ring-basil-200">Your boxes {myBoxes}</span>
      </div>
      <p className="sr-only" aria-live="polite">
        {drawn} of {TOTAL_LINES} lines drawn. You have {myBoxes} {myBoxes === 1 ? 'box' : 'boxes'}.
      </p>

      <div className="rounded-3xl bg-white p-1.5 shadow-clay ring-1 ring-line/70">
        <div className="relative mx-auto aspect-square w-full max-w-[340px]">
          <svg viewBox={`0 0 ${VB} ${VB}`} className="absolute inset-0 size-full" aria-hidden="true">
            {Object.entries(state.boxes).map(([k, by]) => {
              const [r, c] = k.split('-').map(Number)
              const tint = playerTint(room, by)
              const fresh = last?.boxes?.includes(k)
              return (
                <g key={k} className={fresh ? 'animate-pop-in' : undefined} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
                  <rect x={M + c * S + 6} y={M + r * S + 6} width={S - 12} height={S - 12} rx={12} className={BOX_FILL[tint]} />
                  <text x={M + (c + 0.5) * S} y={M + (r + 0.5) * S} textAnchor="middle" dominantBaseline="central" className={cx('text-[19px] font-extrabold', BOX_TEXT[tint])}>
                    {initials(playerOf(room, by)?.name)}
                  </text>
                </g>
              )
            })}
            {EDGES.map((e) => {
              const g = geometry(e)
              const by = state.lines[e.id]
              if (!by) return <line key={e.id} {...g} strokeWidth={2} strokeDasharray="1 8" strokeLinecap="round" className="stroke-ink-300" />
              const isLast = last?.edge === e.id
              return (
                <g key={e.id}>
                  {isLast && <line {...g} strokeWidth={15} strokeLinecap="round" className="stroke-saffron-300" opacity={0.75} />}
                  <line {...g} strokeWidth={6.5} strokeLinecap="round" className={STROKE[playerTint(room, by)]} />
                </g>
              )
            })}
            {Array.from({ length: DOTS * DOTS }, (_, i) => (
              <circle key={i} cx={M + (i % DOTS) * S} cy={M + Math.floor(i / DOTS) * S} r={6} className="fill-ink-800" />
            ))}
          </svg>

          <div role="group" aria-label="Lines you can draw" className="absolute inset-0">
            {EDGES.filter((e) => !state.lines[e.id]).map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => draw(e.id)}
                aria-label={edgeLabel(e)}
                aria-disabled={!myTurn}
                style={hitStyle(e)}
                className={cx('group absolute rounded-xl focus-visible:outline-2 focus-visible:outline-tomato-600', myTurn ? 'cursor-pointer' : 'cursor-default')}
              >
                {myTurn && (
                  <span
                    aria-hidden="true"
                    className={cx(
                      'absolute rounded-full opacity-0 transition-opacity group-hover:opacity-45 group-focus-visible:opacity-70 group-active:opacity-90',
                      e.d === 'h' ? 'inset-x-0 top-1/2 h-[6px] -translate-y-1/2' : 'inset-y-0 left-1/2 w-[6px] -translate-x-1/2',
                      DOT[myTint] ?? DOT.neutral,
                    )}
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
      {!myTurn && playing && <p className="px-1 text-center text-[12.5px] font-semibold text-ink-500">Tip: avoid drawing the third side of a box.</p>}
    </div>
  )
}
