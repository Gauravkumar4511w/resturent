// Decorative, QR-style table code. Purely visual (aria-hidden) — the
// surrounding card carries the real text ("Table T5", "?table=T5").
// Built once at module load from a seeded PRNG so it renders identically
// on every visit (no hydration / re-render jitter).

import { Flame } from 'lucide-react'

const N = 25 // modules per side (QR "version 2" size)

function mulberry32(seed) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function buildPath(seed) {
  const rand = mulberry32(seed)
  const dark = Array.from({ length: N }, () => Array(N).fill(false))
  const fixed = Array.from({ length: N }, () => Array(N).fill(false))
  const set = (x, y, on) => {
    if (x < 0 || y < 0 || x >= N || y >= N) return
    fixed[y][x] = true
    dark[y][x] = on
  }

  // Three finder patterns (with their light separator ring).
  for (const [ox, oy] of [
    [0, 0],
    [N - 7, 0],
    [0, N - 7],
  ]) {
    for (let y = -1; y <= 7; y++) {
      for (let x = -1; x <= 7; x++) {
        const inside = x >= 0 && x <= 6 && y >= 0 && y <= 6
        const ring = inside && (x === 0 || x === 6 || y === 0 || y === 6)
        const core = x >= 2 && x <= 4 && y >= 2 && y <= 4
        set(ox + x, oy + y, ring || core)
      }
    }
  }
  // Alignment pattern centred at (18, 18).
  for (let y = -2; y <= 2; y++) {
    for (let x = -2; x <= 2; x++) set(18 + x, 18 + y, Math.max(Math.abs(x), Math.abs(y)) !== 1)
  }
  // Timing patterns.
  for (let i = 8; i < N - 8; i++) {
    set(i, 6, i % 2 === 0)
    set(6, i, i % 2 === 0)
  }
  // Quiet hole in the centre for the logo.
  for (let y = 9; y <= 15; y++) for (let x = 9; x <= 15; x++) set(x, y, false)

  let d = ''
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const on = fixed[y][x] ? dark[y][x] : rand() < 0.5
      if (on) d += `M${x} ${y}h1v1h-1z`
    }
  }
  return d
}

const PATH = buildPath(5)

/** Square QR-style pattern with an EmberTable flame in the centre. */
export default function QrPattern({ className = '' }) {
  return (
    <div className={`relative aspect-square ${className}`} aria-hidden="true">
      <svg viewBox="0 0 25 25" className="size-full text-char-900" shapeRendering="crispEdges">
        <path d={PATH} fill="currentColor" />
      </svg>
      <span className="absolute top-1/2 left-1/2 grid size-[22%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-[22%] bg-char-900 text-ember-400 ring-[3px] ring-white">
        <Flame className="size-[58%]" strokeWidth={2.4} />
      </span>
    </div>
  )
}
