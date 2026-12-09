// AI menu scan — page photos in the browser: load, rotate, compress, thumbnail (canvas only).
//
// A page: { id, src (object URL or data URL), rotation (0|90|180|270), name, sample, objectUrl }

export const MAX_PAGES = 5
export const MAX_EDGE = 1600
export const JPEG_QUALITY = 0.85
const THUMB_MAX_CHARS = 15_000 // the thumbnail lives in localStorage with the scan record

let seq = 0

export function pageFromFile(file) {
  return { id: `pg${Date.now().toString(36)}${++seq}`, src: URL.createObjectURL(file), rotation: 0, name: file.name || 'Photo', sample: false, objectUrl: true }
}

export function pageFromDataUrl(src, { name = 'Photo', sample = false } = {}) {
  return { id: `pg${Date.now().toString(36)}${++seq}`, src, rotation: 0, name, sample, objectUrl: false }
}

export function releasePage(page) {
  if (page?.objectUrl) URL.revokeObjectURL(page.src)
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error("This file couldn't be opened as a photo. Try a JPEG or PNG."))
    img.src = src
  })
}

/** Draw `img` turned by `rotation` degrees onto a white canvas whose long edge is ≤ maxEdge. */
export function drawRotated(img, rotation = 0, maxEdge = MAX_EDGE) {
  const w0 = img.naturalWidth || img.width
  const h0 = img.naturalHeight || img.height
  const scale = Math.min(1, maxEdge / Math.max(w0, h0))
  const w = Math.max(1, Math.round(w0 * scale))
  const h = Math.max(1, Math.round(h0 * scale))
  const quarter = rotation % 180 !== 0
  const canvas = document.createElement('canvas')
  canvas.width = quarter ? h : w
  canvas.height = quarter ? w : h
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.translate(canvas.width / 2, canvas.height / 2)
  ctx.rotate((rotation * Math.PI) / 180)
  ctx.drawImage(img, -w / 2, -h / 2, w, h)
  return canvas
}

/** Page → { data (base64 JPEG, no data-URL prefix), mediaType } at ≤ 1600 px, quality 0.85. */
export async function compressPage(page) {
  const img = await loadImage(page.src)
  const url = drawRotated(img, page.rotation, MAX_EDGE).toDataURL('image/jpeg', JPEG_QUALITY)
  return { data: url.slice(url.indexOf(',') + 1), mediaType: 'image/jpeg' }
}

/** Tiny JPEG data URL (~160 px, ≤ 15 KB) for the scan history, or null. */
export async function makeThumb(page) {
  const img = await loadImage(page.src)
  for (const [edge, quality] of [[160, 0.7], [160, 0.55], [128, 0.5], [96, 0.45]]) {
    const url = drawRotated(img, page.rotation, edge).toDataURL('image/jpeg', quality)
    if (url.length <= THUMB_MAX_CHARS) return url
  }
  return null
}
