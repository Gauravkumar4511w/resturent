// Real, scannable QR codes for the table cards (qrcode-generator → one SVG path).
// Pure — covered by owner/owner.test.js.

import qrcode from 'qrcode-generator'

/** Boolean module matrix (true = dark) for `text`. Error correction M survives a little wear. */
export function qrMatrix(text, level = 'M') {
  const qr = qrcode(0, level)
  qr.addData(String(text))
  qr.make()
  const n = qr.getModuleCount()
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => qr.isDark(r, c)))
}

/**
 * Dark modules as one SVG path in module units, offset by `margin` (the quiet zone).
 * Horizontal runs are merged into single rectangles to keep the path short.
 */
export function matrixToPath(matrix, margin = 0) {
  let d = ''
  matrix.forEach((row, r) => {
    let c = 0
    while (c < row.length) {
      if (!row[c]) {
        c++
        continue
      }
      const start = c
      while (c < row.length && row[c]) c++
      d += `M${start + margin} ${r + margin}h${c - start}v1h-${c - start}z`
    }
  })
  return d
}

/** { size, path } ready for <svg viewBox={`0 0 ${size} ${size}`}><path d={path} /></svg>. */
export function qrSvg(text, { margin = 2, level = 'M' } = {}) {
  const m = qrMatrix(text, level)
  return { size: m.length + margin * 2, path: matrixToPath(m, margin), modules: m.length }
}
