// Canvas-drawn textures for the 3D scenes: the table-tent QR face, the guest
// web app screen on the hero phone (with a live countdown) and a receipt.

import * as THREE from 'three'
import { formatINR, LOYALTY, RESTAURANT } from '../../data/menu.js'
import { GUESTS, ORDER_ID, ORDER_ITEMS, ORDER_SUBTOTAL, TABLE, TAX_RATE } from '../../data/table.js'
import { QR_N, qrPath, qrTableById } from '../../components/sections/ordering/qr.js'

const FONT = 'Geist, "Segoe UI", system-ui, sans-serif'
const MONO = '"Geist Mono", ui-monospace, Consolas, monospace'
const EMOJI = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif'

const C = {
  ink900: '#1d1915',
  ink700: '#453d36',
  ink500: '#6e645b',
  line: '#eae2d6',
  paper: '#fbf8f3',
  paper2: '#f5efe6',
  tomato600: '#d3401a',
  tomato700: '#a93115',
  tomato50: '#fff1ec',
  ocean50: '#edf5fd',
  ocean100: '#d4e7fa',
  ocean500: '#2f7fd8',
  ocean700: '#1b4f8a',
  basil500: '#2f9e5a',
  basil700: '#1b6239',
  saffron100: '#ffedb8',
  saffron700: '#8a5a00',
}

const TINT_FILL = { tomato: '#ffe0d5', saffron: '#ffedb8', basil: '#d6edd9', ocean: '#d4e7fa', plum: '#e6ddfb' }
const TINT_SOLID = { tomato: '#d3401a', saffron: '#f7b32b', basil: '#23824a', ocean: '#2267b5', plum: '#6845c7' }

function makeCanvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

function toTexture(canvas, renderer) {
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = renderer?.capabilities?.getMaxAnisotropy?.() ?? 4
  return t
}

function rr(g, x, y, w, h, r) {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
}

/** Redraw once web fonts are in (canvas text falls back to system fonts until then). */
function whenFontsReady(fn) {
  if (typeof document === 'undefined' || !document.fonts) return
  Promise.all([document.fonts.load(`700 20px Geist`), document.fonts.load(`600 20px "Geist Mono"`)])
    .catch(() => {})
    .then(fn)
}

/** Draws the table's QR (from the same pattern the app uses) at x,y with size s. */
function drawQr(g, x, y, s, tableId) {
  const seed = qrTableById[tableId]?.seed ?? 5705
  const unit = s / (QR_N + 2)
  g.save()
  g.fillStyle = '#ffffff'
  g.fillRect(x, y, s, s)
  g.translate(x + unit, y + unit)
  g.scale(unit, unit)
  g.fillStyle = C.ink900
  g.fill(new Path2D(qrPath(seed)))
  g.restore()
  // centre badge
  const b = unit * 6.4
  const bx = x + s / 2 - b / 2
  const by = y + s / 2 - b / 2
  g.fillStyle = '#ffffff'
  rr(g, bx - unit * 0.4, by - unit * 0.4, b + unit * 0.8, b + unit * 0.8, unit * 1.6)
  g.fill()
  g.fillStyle = C.tomato600
  rr(g, bx, by, b, b, unit * 1.4)
  g.fill()
  g.fillStyle = '#ffffff'
  g.font = `800 ${unit * 2.9}px ${FONT}`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(tableId, x + s / 2, y + s / 2 + unit * 0.15)
}

/** Face of the table tent: "Scan to order" + QR + table number. Texture ratio 0.745 (w/h). */
export function tentFaceTexture(renderer, { tableId = TABLE.id } = {}) {
  const W = 512
  const H = 688
  const canvas = makeCanvas(W, H)
  const g = canvas.getContext('2d')
  const draw = () => {
    g.clearRect(0, 0, W, H)
    g.fillStyle = '#ffffff'
    g.fillRect(0, 0, W, H)
    g.textAlign = 'center'
    g.textBaseline = 'alphabetic'
    g.fillStyle = C.tomato700
    g.font = `600 22px ${MONO}`
    g.fillText('SCAN TO ORDER', W / 2, 74)
    g.fillStyle = C.ink900
    g.font = `800 36px ${FONT}`
    g.fillText(RESTAURANT.name, W / 2, 122)
    drawQr(g, (W - 330) / 2, 156, 330, tableId)
    g.fillStyle = C.ink900
    g.font = `800 58px ${FONT}`
    const label = qrTableById[tableId]?.label ?? `Table ${tableId.replace('T', '')}`
    g.fillText(label, W / 2, 566)
    g.fillStyle = C.ink500
    g.font = `600 24px ${FONT}`
    g.fillText('Opens in your browser · no app', W / 2, 612)
    tex.needsUpdate = true
  }
  const tex = toTexture(canvas, renderer)
  draw()
  whenFontsReady(draw)
  return tex
}

const QUICK = [
  { label: 'Menu', emoji: '🍽️', tint: 'saffron' },
  { label: 'Call waiter', emoji: '🛎️', tint: 'basil' },
  { label: 'WiFi', emoji: '📶', tint: 'plum' },
  { label: 'Games', emoji: '🎮', tint: 'tomato' },
  { label: 'Rewards', emoji: '🎁', tint: 'saffron' },
  { label: 'Pay the bill', emoji: '💳', tint: 'ocean' },
]

const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`

/**
 * The guest web app home screen for the hero phone. Returns { texture, draw(left, total) }.
 * Logical size 360 × 774 (ratio of the phone's display); `scale` sets the pixel density.
 */
export function guestScreenTexture(renderer, { scale = 2 } = {}) {
  const W = 360
  const H = 774
  const canvas = makeCanvas(W * scale, H * scale)
  const g = canvas.getContext('2d')
  const tex = toTexture(canvas, renderer)
  let lastArgs = [372, 1080]

  const draw = (left = lastArgs[0], total = lastArgs[1]) => {
    lastArgs = [left, total]
    const ready = left <= 0
    g.setTransform(scale, 0, 0, scale, 0, 0)
    g.clearRect(0, 0, W, H)
    g.fillStyle = '#ffffff'
    g.fillRect(0, 0, W, H)
    g.textBaseline = 'alphabetic'
    g.textAlign = 'left'

    // status bar
    g.fillStyle = C.ink900
    g.font = `700 13px ${MONO}`
    g.fillText('9:41', 26, 30)
    rr(g, W / 2 - 52, 12, 104, 26, 13)
    g.fill()
    rr(g, W - 58, 20, 16, 10, 2)
    g.globalAlpha = 0.6
    g.fill()
    g.globalAlpha = 1
    rr(g, W - 38, 20, 20, 10, 2)
    g.fill()

    // browser URL pill (it's a website, not an app)
    g.fillStyle = C.paper2
    rr(g, 14, 48, W - 28, 30, 15)
    g.fill()
    g.fillStyle = C.ink500
    g.font = `500 11.5px ${MONO}`
    const base = `${RESTAURANT.domain}/${RESTAURANT.slug}`
    g.fillText('🔒', 26, 68)
    g.fillText(base, 44, 68)
    const bw = g.measureText(base).width
    g.fillStyle = C.tomato700
    g.font = `700 11.5px ${MONO}`
    g.fillText(`?table=${TABLE.id}`, 44 + bw, 68)

    // app bar
    g.fillStyle = C.tomato600
    rr(g, 16, 92, 40, 40, 12)
    g.fill()
    g.font = `20px ${EMOJI}`
    g.textAlign = 'center'
    g.fillText('🍛', 36, 119)
    g.textAlign = 'left'
    g.fillStyle = C.ink900
    g.font = `800 15px ${FONT}`
    g.fillText(RESTAURANT.name, 66, 109)
    g.fillStyle = C.ink500
    g.font = `600 11.5px ${FONT}`
    g.fillText(`${TABLE.label} · Dine-in`, 66, 126)
    g.fillStyle = C.tomato50
    rr(g, W - 58, 100, 42, 24, 12)
    g.fill()
    g.fillStyle = C.tomato700
    g.font = `700 12px ${MONO}`
    g.textAlign = 'center'
    g.fillText(TABLE.id, W - 37, 116)
    g.textAlign = 'left'
    g.fillStyle = C.line
    g.fillRect(0, 144, W, 1)

    // greeting
    g.fillStyle = C.ink500
    g.font = `700 12px ${FONT}`
    g.fillText(`Good evening, ${TABLE.label}`, 18, 174)
    g.fillStyle = C.ink900
    g.font = `800 21px ${FONT}`
    g.fillText(ready ? 'Your food is ready' : 'Your food is on the way', 18, 200)

    // live order card
    const cy = 216
    g.fillStyle = C.ocean50
    rr(g, 14, cy, W - 28, 164, 18)
    g.fill()
    g.strokeStyle = C.ocean100
    g.lineWidth = 1.5
    g.stroke()
    g.fillStyle = C.ocean700
    g.font = `700 10.5px ${MONO}`
    g.fillText(`ORDER ${ORDER_ID}`, 30, cy + 26)
    g.fillStyle = C.basil500
    g.beginPath()
    g.arc(W - 72, cy + 22, 4, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = C.basil700
    g.font = `700 10px ${MONO}`
    g.fillText('LIVE', W - 62, cy + 26)
    g.fillStyle = '#ffffff'
    rr(g, 28, cy + 40, 44, 44, 12)
    g.fill()
    g.font = `22px ${EMOJI}`
    g.textAlign = 'center'
    g.fillText('🍛', 50, cy + 70)
    g.textAlign = 'left'
    g.fillStyle = C.ink900
    g.font = `800 14px ${FONT}`
    g.fillText('Butter Chicken', 82, cy + 58)
    g.fillStyle = C.ink500
    g.font = `600 12px ${FONT}`
    g.fillText(`+${ORDER_ITEMS.length - 1} more`, 82 + g.measureText('Butter Chicken ').width + 18, cy + 58)
    g.fillStyle = ready ? C.basil700 : C.ocean700
    g.font = `700 12px ${FONT}`
    g.fillText(ready ? 'Ready' : 'Cooking', 82, cy + 76)
    g.textAlign = 'right'
    g.fillStyle = C.ink900
    g.font = `700 22px ${MONO}`
    g.fillText(mmss(Math.max(0, left)), W - 30, cy + 66)
    g.fillStyle = C.ink500
    g.font = `600 10.5px ${FONT}`
    g.fillText('left', W - 30, cy + 82)
    g.textAlign = 'left'
    const pw = W - 60
    const prog = ready ? 1 : Math.min(1, Math.max(0, (total - left) / total))
    g.fillStyle = '#ffffff'
    rr(g, 30, cy + 104, pw, 8, 4)
    g.fill()
    g.fillStyle = C.ocean500
    rr(g, 30, cy + 104, Math.max(8, pw * prog), 8, 4)
    g.fill()
    g.font = `700 10.5px ${FONT}`
    g.fillStyle = C.basil700
    g.fillText('✓ Ordered', 30, cy + 134)
    g.textAlign = 'center'
    g.fillStyle = C.ocean700
    g.fillText('Cooking', W / 2, cy + 134)
    g.textAlign = 'right'
    g.fillStyle = ready ? C.basil700 : C.ink500
    g.fillText('Ready', W - 30, cy + 134)
    g.textAlign = 'left'

    // quick actions
    g.fillStyle = C.ink500
    g.font = `800 10px ${FONT}`
    g.fillText('QUICK ACTIONS', 18, 410)
    const tw = (W - 28 - 16) / 3
    QUICK.forEach((q, i) => {
      const x = 14 + (i % 3) * (tw + 8)
      const y = 422 + Math.floor(i / 3) * 92
      g.fillStyle = '#ffffff'
      rr(g, x, y, tw, 84, 16)
      g.fill()
      g.strokeStyle = C.line
      g.lineWidth = 1.5
      g.stroke()
      g.fillStyle = TINT_FILL[q.tint]
      rr(g, x + tw / 2 - 17, y + 12, 34, 34, 10)
      g.fill()
      g.font = `17px ${EMOJI}`
      g.textAlign = 'center'
      g.fillText(q.emoji, x + tw / 2, y + 35)
      g.fillStyle = C.ink900
      g.font = `700 11.5px ${FONT}`
      g.fillText(q.label, x + tw / 2, y + 68)
      g.textAlign = 'left'
    })

    // who's at the table
    const sy = 628
    g.fillStyle = C.paper2
    rr(g, 14, sy, W - 28, 64, 18)
    g.fill()
    GUESTS.forEach((p, i) => {
      const x = 40 + i * 22
      g.fillStyle = '#ffffff'
      g.beginPath()
      g.arc(x, sy + 32, 15, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = TINT_SOLID[p.tint]
      g.beginPath()
      g.arc(x, sy + 32, 13, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = p.tint === 'saffron' ? C.ink900 : '#ffffff'
      g.font = `800 9px ${FONT}`
      g.textAlign = 'center'
      g.fillText(p.initials, x, sy + 35.5)
    })
    g.textAlign = 'left'
    g.fillStyle = C.ink900
    g.font = `800 12px ${FONT}`
    g.fillText(`${GUESTS.length} at ${TABLE.label}`, 128, sy + 29)
    g.fillStyle = C.ink500
    g.font = `600 11px ${FONT}`
    g.fillText('One shared order', 128, sy + 45)
    g.fillStyle = C.saffron100
    rr(g, W - 96, sy + 19, 70, 26, 13)
    g.fill()
    g.fillStyle = C.saffron700
    g.font = `700 11.5px ${MONO}`
    g.textAlign = 'center'
    g.fillText(`${LOYALTY.balance} pts`, W - 61, sy + 36)
    g.textAlign = 'left'

    // home indicator
    g.fillStyle = C.ink900
    rr(g, W / 2 - 60, H - 16, 120, 5, 3)
    g.fill()

    tex.needsUpdate = true
  }

  draw()
  whenFontsReady(() => draw())
  return { texture: tex, draw }
}

/** Paper receipt with T5's itemised order; zigzag bottom edge is cut with alpha. Ratio 0.6. */
export function receiptTexture(renderer) {
  const W = 360
  const H = 600
  const canvas = makeCanvas(W, H)
  const g = canvas.getContext('2d')
  const tex = toTexture(canvas, renderer)
  const draw = () => {
    g.clearRect(0, 0, W, H)
    g.fillStyle = '#ffffff'
    g.beginPath()
    g.moveTo(0, 0)
    g.lineTo(W, 0)
    g.lineTo(W, H - 16)
    const teeth = 14
    for (let i = teeth; i >= 0; i--) {
      g.lineTo((i / teeth) * W, H - (i % 2 === 0 ? 16 : 0))
    }
    g.closePath()
    g.fill()
    g.textAlign = 'center'
    g.fillStyle = C.ink900
    g.font = `800 22px ${FONT}`
    g.fillText(RESTAURANT.name, W / 2, 46)
    g.fillStyle = C.ink500
    g.font = `500 13px ${MONO}`
    g.fillText(`${TABLE.label} · ${ORDER_ID}`, W / 2, 70)
    g.strokeStyle = C.line
    g.setLineDash([5, 5])
    g.beginPath()
    g.moveTo(24, 88)
    g.lineTo(W - 24, 88)
    g.stroke()
    g.font = `500 14px ${MONO}`
    ORDER_ITEMS.slice(0, 8).forEach((it, i) => {
      const y = 116 + i * 30
      g.textAlign = 'left'
      g.fillStyle = C.ink700
      g.fillText(`${it.qty}× ${it.name}`.slice(0, 22), 24, y)
      g.textAlign = 'right'
      g.fillText(formatINR(it.total), W - 24, y)
    })
    const y0 = 116 + 8 * 30
    g.beginPath()
    g.moveTo(24, y0 - 8)
    g.lineTo(W - 24, y0 - 8)
    g.stroke()
    g.setLineDash([])
    const tax = Math.round(ORDER_SUBTOTAL * TAX_RATE)
    g.textAlign = 'left'
    g.fillStyle = C.ink500
    g.fillText('GST 5%', 24, y0 + 20)
    g.textAlign = 'right'
    g.fillText(formatINR(tax), W - 24, y0 + 20)
    g.textAlign = 'left'
    g.fillStyle = C.ink900
    g.font = `800 20px ${FONT}`
    g.fillText('Total', 24, y0 + 56)
    g.textAlign = 'right'
    g.fillText(formatINR(ORDER_SUBTOTAL + tax), W - 24, y0 + 56)
    g.textAlign = 'center'
    g.fillStyle = C.tomato700
    g.font = `700 13px ${MONO}`
    g.fillText('THANK YOU · RATE US ★★★★★', W / 2, H - 40)
    tex.needsUpdate = true
  }
  draw()
  whenFontsReady(draw)
  return tex
}
