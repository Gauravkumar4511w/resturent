// A decorative 21×21 QR-style pattern (three finder squares, timing lines and
// deterministic "data" cells). It is not a scannable code — it only has to read
// as "the QR sticker on the table". Rendered as one SVG path.

const N = 21

function buildMatrix() {
  const m = Array.from({ length: N }, () => Array(N).fill(false))
  const reserved = Array.from({ length: N }, () => Array(N).fill(false))

  // Finder squares (7×7) plus a one-cell separator, in three corners.
  for (const [r0, c0] of [
    [0, 0],
    [0, N - 7],
    [N - 7, 0],
  ]) {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = r0 + r
        const cc = c0 + c
        if (rr < 0 || cc < 0 || rr >= N || cc >= N) continue
        reserved[rr][cc] = true
        const inside = r >= 0 && r <= 6 && c >= 0 && c <= 6
        const ring = r === 0 || r === 6 || c === 0 || c === 6
        const core = r >= 2 && r <= 4 && c >= 2 && c <= 4
        m[rr][cc] = inside && (ring || core)
      }
    }
  }

  // Timing patterns.
  for (let i = 8; i < N - 8; i++) {
    m[6][i] = i % 2 === 0
    m[i][6] = i % 2 === 0
    reserved[6][i] = true
    reserved[i][6] = true
  }

  // Deterministic pseudo-random data cells (small LCG, fixed seed).
  let seed = 51
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648
    return seed / 2147483648
  }
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (!reserved[r][c]) m[r][c] = rand() < 0.48
    }
  }
  return m
}

const MATRIX = buildMatrix()

/** SVG path data for the dark cells (draw with fill="currentColor"). */
export const QR_PATH = MATRIX.flatMap((row, r) => row.map((dark, c) => (dark ? `M${c} ${r}h1v1h-1z` : ''))).join('')

/** viewBox with a one-cell quiet zone. */
export const QR_VIEWBOX = `-1 -1 ${N + 2} ${N + 2}`
