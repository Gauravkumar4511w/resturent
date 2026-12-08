import { useMemo } from 'react'

/**
 * Decorative QR-style pattern (deterministic from `seed`). It is NOT a real,
 * scannable payment code — purely a visual for the UPI tile.
 */
export default function DemoQR({ seed = 'embertable', size = 25, className = '' }) {
  const d = useMemo(() => {
    let h = 2166136261
    for (const ch of seed) {
      h ^= ch.charCodeAt(0)
      h = Math.imul(h, 16777619)
    }
    const rnd = () => {
      h ^= h << 13
      h ^= h >>> 17
      h ^= h << 5
      return (h >>> 0) / 4294967296
    }
    const finder = (x, y) => (x < 8 && y < 8) || (x >= size - 8 && y < 8) || (x < 8 && y >= size - 8)
    let path = ''
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!finder(x, y) && rnd() > 0.52) path += `M${x} ${y}h1v1h-1z`
      }
    }
    return path
  }, [seed, size])

  const eyes = [
    [0, 0],
    [size - 7, 0],
    [0, size - 7],
  ]

  return (
    <svg viewBox={`-1 -1 ${size + 2} ${size + 2}`} className={className} aria-hidden="true" shapeRendering="crispEdges">
      <rect x="-1" y="-1" width={size + 2} height={size + 2} rx="1.5" fill="#fffbf5" />
      <path d={d} fill="#15120f" />
      {eyes.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width="7" height="7" fill="#15120f" />
          <rect x={x + 1} y={y + 1} width="5" height="5" fill="#fffbf5" />
          <rect x={x + 2} y={y + 2} width="3" height="3" fill="#c2531a" />
        </g>
      ))}
    </svg>
  )
}
