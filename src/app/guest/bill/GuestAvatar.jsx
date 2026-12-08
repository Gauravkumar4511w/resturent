import { TINTS } from '../../../lib/tints.js'

/** Initials in a tinted circle. Decorative: the name is always written next to it. */
export default function GuestAvatar({ guest, size = 'md' }) {
  const s = size === 'xs' ? 'size-5 text-[9px]' : size === 'sm' ? 'size-7 text-[10px]' : 'size-9 text-xs'
  const tint = TINTS[guest?.tint] ?? TINTS.ocean
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full font-extrabold ${s} ${tint.solid}`}>
      {guest?.initials ?? '?'}
    </span>
  )
}

/** Avatar for a line nobody claimed (shared plates). */
export function SharedAvatar({ size = 'md' }) {
  const s = size === 'xs' ? 'size-5 text-[9px]' : size === 'sm' ? 'size-7 text-[10px]' : 'size-9 text-xs'
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full bg-paper-2 font-extrabold text-ink-700 ring-1 ring-line-strong ${s}`}>
      All
    </span>
  )
}
