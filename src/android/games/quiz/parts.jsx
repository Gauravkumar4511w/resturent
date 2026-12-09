// Shared pieces for the Spice Quiz, Chili Tap and Emoji Dish Guess boards.
// Components only (helpers live in people.js) — full Tailwind class strings, never built.
import { Ban, Check, Hourglass, Lock, PartyPopper, X } from 'lucide-react'
import { Avatar, Pill } from '../../ui/kit.jsx'
import { TILE, cx } from '../../ui/tints.js'
import { initials, nameOf, playerTint, secondsLeft, tableName } from './people.js'

/** Visually hidden live region: screen readers hear phase changes and results. */
export function Announce({ children, assertive = false }) {
  return (
    <p className="sr-only" aria-live={assertive ? 'assertive' : 'polite'} aria-atomic="true">
      {children}
    </p>
  )
}

/** Big 3-2-1 before the first round. */
export function GetReady({ endsAt, now, emoji, title, tint = 'tomato', tips = [] }) {
  const secs = Math.max(1, secondsLeft(endsAt, now))
  return (
    <div className="flex flex-col items-center px-2 py-6 text-center">
      <p className="font-gmono text-[11px] font-bold tracking-[0.16em] text-ink-500 uppercase">Get ready</p>
      <div className="relative mt-5">
        <span className="absolute -top-3 -right-4 text-[34px] animate-float" aria-hidden="true">
          {emoji}
        </span>
        <div key={secs} className={cx('grid size-32 place-items-center rounded-full font-gmono text-[60px] leading-none font-extrabold animate-pop-in', TILE[tint])} aria-hidden="true">
          {secs}
        </div>
      </div>
      <h3 className="mt-6 text-[24px] leading-tight font-extrabold tracking-[-0.03em] text-ink-900">{title}</h3>
      {tips.length > 0 && (
        <ul className="mt-3 flex w-full max-w-80 flex-col gap-2 text-left">
          {tips.map((t) => (
            <li key={t} className="flex items-start gap-2.5 rounded-2xl bg-white px-3.5 py-2.5 text-[14px] leading-snug font-semibold text-ink-700 shadow-clay ring-1 ring-line/70">
              <Check className="mt-0.5 size-4 shrink-0 text-basil-600" aria-hidden="true" />
              {t}
            </li>
          ))}
        </ul>
      )}
      <Announce>
        {title} starts in {secs}
      </Announce>
    </div>
  )
}

const RING = {
  tomato: 'var(--color-tomato-500)',
  saffron: 'var(--color-saffron-400)',
  ocean: 'var(--color-ocean-500)',
  basil: 'var(--color-basil-500)',
  plum: 'var(--color-plum-500)',
}

/** Seconds-left ring (turns red for the last 3 seconds). */
export function TimerRing({ endsAt, total, now, tint = 'saffron' }) {
  const left = Math.max(0, endsAt - now)
  const secs = secondsLeft(endsAt, now)
  const frac = Math.min(1, left / total)
  const urgent = secs <= 3
  const r = 21
  const c = 2 * Math.PI * r
  return (
    <div role="timer" aria-label={`${secs} seconds left`} className="relative grid size-[58px] shrink-0 place-items-center rounded-full bg-white shadow-clay ring-1 ring-line/70">
      <svg viewBox="0 0 50 50" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
        <circle cx="25" cy="25" r={r} fill="none" stroke="var(--color-canvas-3)" strokeWidth="4.5" />
        <circle
          cx="25"
          cy="25"
          r={r}
          fill="none"
          stroke={urgent ? RING.tomato : (RING[tint] ?? RING.saffron)}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - frac)}
          style={{ transition: 'stroke-dashoffset 0.25s linear' }}
        />
      </svg>
      <span className={cx('relative font-gmono text-[18px] leading-none font-bold tabular-nums', urgent ? 'text-tomato-700' : 'text-ink-900')} aria-hidden="true">
        {secs}
      </span>
    </div>
  )
}

/** "Next question in 3" pill shown during a reveal. */
export function NextIn({ endsAt, now, last = false, noun = 'round' }) {
  const secs = Math.max(1, secondsLeft(endsAt, now))
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3 py-2 text-[12.5px] font-bold text-ink-700 shadow-clay ring-1 ring-line/70">
      <Hourglass className="size-3.5 text-ink-500" aria-hidden="true" />
      {last ? 'Final scores next' : `Next ${noun} in ${secs}`}
    </span>
  )
}

const PIP = { right: 'bg-basil-500', wrong: 'bg-tomato-500', missed: 'bg-ink-300', current: 'bg-ink-800', next: 'bg-line-strong' }
const PIP_TEXT = { right: 'you scored', wrong: 'no points', missed: 'no answer', current: 'now playing', next: 'coming up' }

/** "Question 2 of 6" + one pip per round, coloured by how you did (with screen-reader text). */
export function RoundPips({ label, current, results }) {
  return (
    <div className="min-w-0">
      <p className="font-gmono text-[11px] font-bold tracking-[0.12em] text-ink-500 uppercase">{label}</p>
      <ol className="mt-2 flex gap-1" aria-label="Your rounds">
        {results.map((r, i) => {
          const k = r ?? (i === current ? 'current' : i < current ? 'missed' : 'next')
          return (
            <li key={i} className={cx('h-1.5 w-6 rounded-full transition-colors', PIP[k])}>
              <span className="sr-only">
                Round {i + 1}: {PIP_TEXT[k]}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** Tiny initials bubble (who picked what). */
export function Mini({ room, player, me }) {
  const isMe = me && player.id === me.id
  return (
    <span title={nameOf(player, me)} className={cx('grid size-6 shrink-0 place-items-center rounded-full text-[9px] font-extrabold ring-2', isMe ? 'ring-ink-900' : 'ring-white', TILE[playerTint(room, player)])} aria-hidden="true">
      {initials(player.name)}
    </span>
  )
}

/** A row of mini avatars, "+2" when there are more than `max`. Text for screen readers comes from `label`. */
export function Minis({ room, players, me, max = 4, label }) {
  if (!players.length) return null
  return (
    <span className="flex shrink-0 items-center -space-x-1.5">
      {players.slice(0, max).map((p) => (
        <Mini key={p.id} room={room} player={p} me={me} />
      ))}
      {players.length > max && <span className="grid size-6 place-items-center rounded-full bg-ink-900 text-[9px] font-extrabold text-white ring-2 ring-white" aria-hidden="true">+{players.length - max}</span>}
      {label && <span className="sr-only">{label}</span>}
    </span>
  )
}

const BADGE = {
  done: { cls: 'bg-ink-900 text-white', icon: Check, text: 'done' },
  right: { cls: 'bg-basil-600 text-white', icon: Check, text: 'right' },
  wrong: { cls: 'bg-tomato-600 text-white', icon: X, text: 'wrong' },
  out: { cls: 'bg-ink-500 text-white', icon: Ban, text: 'out this round' },
  waiting: { cls: 'bg-white text-ink-500 ring-1 ring-line-strong', icon: Hourglass, text: 'not yet' },
}

/**
 * Everyone in the room with a status badge. items: [{ player, status: done|right|wrong|out|waiting }]
 * In versus mode avatars are tinted by table and a small legend explains the colours.
 */
export function PlayerStatus({ room, me, items, label }) {
  return (
    <div>
      <ul className="flex flex-wrap justify-center gap-x-1.5 gap-y-2.5" aria-label={label}>
        {items.map(({ player, status }) => {
          const b = BADGE[status] ?? BADGE.waiting
          const Icon = b.icon
          return (
            <li key={player.id} className="flex w-[58px] flex-col items-center gap-1">
              <span className={cx('relative transition-opacity', status === 'waiting' && 'opacity-60')}>
                <Avatar name={player.name} tint={playerTint(room, player)} size="sm" bot={player.bot} />
                <span className={cx('absolute -top-1 -right-1.5 grid size-[18px] place-items-center rounded-full ring-2 ring-white', b.cls)} aria-hidden="true">
                  <Icon className="size-2.5" strokeWidth={3} />
                </span>
              </span>
              <span className={cx('w-full truncate text-center text-[11.5px] leading-tight', me && player.id === me.id ? 'font-extrabold text-ink-900' : 'font-semibold text-ink-700')}>{nameOf(player, me)}</span>
              <span className="sr-only">
                {player.name}: {b.text}
              </span>
            </li>
          )
        })}
      </ul>
      <TeamLegend room={room} />
    </div>
  )
}

/** Versus only: which colour is which table. */
export function TeamLegend({ room, className = 'mt-3' }) {
  if (room?.mode !== 'versus' || !(room.teams?.length > 1)) return null
  return (
    <p className={cx('flex flex-wrap items-center justify-center gap-1.5', className)}>
      <Pill tint="ocean" dot>
        {tableName(room.teams[0])}
      </Pill>
      <span className="text-[11px] font-bold text-ink-500">vs</span>
      <Pill tint="plum" dot>
        {tableName(room.teams[1])}
      </Pill>
    </p>
  )
}

/** Small table pill next to a name in versus mode. */
export function TeamPill({ room, player }) {
  if (room?.mode !== 'versus' || !(room.teams?.length > 1)) return null
  const i = room.teams.indexOf(player.team)
  return (
    <Pill tint={i === 1 ? 'plum' : 'ocean'} className="px-2 py-0.5 text-[10.5px]">
      {tableName(player.team)}
    </Pill>
  )
}

/** "Locked in — waiting for others" / "3 of 5 answered" card with everyone's status. */
export function WhoAnswered({ room, me, answered, locked, verb = 'answered' }) {
  const players = room.players
  const count = players.filter((p) => answered(p)).length
  const left = players.length - count
  return (
    <div className="rounded-3xl bg-white p-3.5 shadow-clay ring-1 ring-line/70">
      <p className="mb-3 flex items-center justify-center gap-2 text-center text-[14px] font-bold text-ink-900">
        {locked ? (
          <>
            <Lock className="size-4 text-ink-700" aria-hidden="true" />
            Locked in — {left > 0 ? `waiting for ${left} more` : 'everyone’s in'}
          </>
        ) : (
          `${count} of ${players.length} ${verb}`
        )}
      </p>
      <PlayerStatus room={room} me={me} items={players.map((p) => ({ player: p, status: answered(p) ? 'done' : 'waiting' }))} label={`Who has ${verb}`} />
    </div>
  )
}

/** Shown for the instant between the last round and the results screen. */
export function Finished({ title = 'That’s a wrap!' }) {
  return (
    <div className="flex flex-col items-center py-10 text-center" aria-live="polite">
      <span className={cx('grid size-16 place-items-center rounded-3xl', TILE.saffron)} aria-hidden="true">
        <PartyPopper className="size-8" />
      </span>
      <h3 className="mt-4 text-[22px] font-extrabold tracking-[-0.03em] text-ink-900">{title}</h3>
      <p className="mt-1 text-[14px] text-ink-500">Adding up the final scores…</p>
    </div>
  )
}
