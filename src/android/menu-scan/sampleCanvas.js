// AI menu scan — draws SAMPLE_MENU as a realistic photo of a printed menu page on a table:
// warm paper with speckle, a double border, the restaurant's name, section headings, veg marks,
// dotted leaders to prices, italic descriptions and a coffee stain over one price.
// Returns a JPEG data URL (1200 × 1600, like a phone photo).

import { SAMPLE_MENU } from './demoMenus.js'

const W = 1200
const H = 1600
const PW = 1080
const PH = 1500
const SERIF = 'Georgia, "Noto Serif", "Times New Roman", serif'
const INK = '#2b1d12'
const MAROON = '#7a2614'
const MUTED = '#5a4836'

/** Deterministic noise so the sample looks the same every time. */
function random(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function table(ctx, rand) {
  const wood = ctx.createLinearGradient(0, 0, W, H)
  wood.addColorStop(0, '#6a4428')
  wood.addColorStop(1, '#3a2414')
  ctx.fillStyle = wood
  ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = 'rgba(0,0,0,0.12)'
  for (let i = 0; i < 46; i++) {
    const y = rand() * H
    ctx.lineWidth = 1 + rand() * 3
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.bezierCurveTo(W * 0.3, y + rand() * 40 - 20, W * 0.7, y + rand() * 40 - 20, W, y + rand() * 30 - 15)
    ctx.stroke()
  }
}

function paper(ctx, rand) {
  ctx.shadowColor = 'rgba(0,0,0,0.5)'
  ctx.shadowBlur = 44
  ctx.shadowOffsetY = 16
  ctx.fillStyle = '#f4ead3'
  ctx.fillRect(0, 0, PW, PH)
  ctx.shadowColor = 'transparent'
  const light = ctx.createRadialGradient(PW * 0.3, PH * 0.2, 80, PW * 0.5, PH * 0.5, PH * 0.8)
  light.addColorStop(0, 'rgba(255,255,255,0.4)')
  light.addColorStop(1, 'rgba(120,85,35,0.2)')
  ctx.fillStyle = light
  ctx.fillRect(0, 0, PW, PH)
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = `rgba(110,80,40,${(0.04 + rand() * 0.09).toFixed(3)})`
    ctx.fillRect(rand() * PW, rand() * PH, 1 + rand() * 2, 1 + rand() * 2)
  }
}

function vegMark(ctx, x, y, veg) {
  const c = veg ? '#2f7d3a' : '#a3271b'
  ctx.strokeStyle = c
  ctx.lineWidth = 2.5
  ctx.strokeRect(x, y, 22, 22)
  ctx.fillStyle = c
  ctx.beginPath()
  ctx.arc(x + 11, y + 11, 5.5, 0, Math.PI * 2)
  ctx.fill()
}

function ornament(ctx, cx, y) {
  ctx.strokeStyle = MAROON
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(cx - 190, y)
  ctx.lineTo(cx - 18, y)
  ctx.moveTo(cx + 18, y)
  ctx.lineTo(cx + 190, y)
  ctx.stroke()
  ctx.fillStyle = MAROON
  ctx.beginPath()
  ctx.moveTo(cx, y - 9)
  ctx.lineTo(cx + 9, y)
  ctx.lineTo(cx, y + 9)
  ctx.lineTo(cx - 9, y)
  ctx.closePath()
  ctx.fill()
}

function stain(ctx, x, y) {
  const ring = ctx.createRadialGradient(x, y, 34, x, y, 64)
  ring.addColorStop(0, 'rgba(125,72,22,0.10)')
  ring.addColorStop(0.8, 'rgba(125,72,22,0.16)')
  ring.addColorStop(0.92, 'rgba(100,55,15,0.42)')
  ring.addColorStop(1, 'rgba(100,55,15,0)')
  ctx.fillStyle = ring
  ctx.beginPath()
  ctx.arc(x, y, 64, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(110,62,18,0.4)'
  ctx.beginPath()
  ctx.ellipse(x + 10, y + 4, 36, 19, 0.45, 0, Math.PI * 2)
  ctx.fill()
}

function content(ctx) {
  ctx.strokeStyle = MAROON
  ctx.lineWidth = 4
  ctx.strokeRect(36, 36, PW - 72, PH - 72)
  ctx.lineWidth = 1.5
  ctx.strokeRect(48, 48, PW - 96, PH - 96)

  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'center'
  ctx.fillStyle = MAROON
  ctx.font = `bold 78px ${SERIF}`
  ctx.fillText(SAMPLE_MENU.restaurant, PW / 2, 165)
  ctx.fillStyle = MUTED
  ctx.font = `italic 26px ${SERIF}`
  ctx.fillText(SAMPLE_MENU.tagline, PW / 2, 212)
  ornament(ctx, PW / 2, 248)

  const left = 110
  const right = PW - 110
  let y = 320
  for (const sec of SAMPLE_MENU.sections) {
    const label = sec.heading.toUpperCase().split('').join(' ')
    ctx.textAlign = 'center'
    ctx.fillStyle = MAROON
    ctx.font = `bold 34px ${SERIF}`
    ctx.fillText(label, PW / 2, y)
    const half = ctx.measureText(label).width / 2 + 26
    ctx.strokeStyle = MAROON
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(left, y - 11)
    ctx.lineTo(PW / 2 - half, y - 11)
    ctx.moveTo(PW / 2 + half, y - 11)
    ctx.lineTo(right, y - 11)
    ctx.stroke()
    y += 62

    for (const it of sec.items) {
      vegMark(ctx, left, y - 22, it.veg)
      ctx.textAlign = 'left'
      ctx.fillStyle = INK
      ctx.font = `bold 31px ${SERIF}`
      ctx.fillText(it.name, left + 36, y)
      const nameEnd = left + 36 + ctx.measureText(it.name).width
      const price = it.half_price ? `Half ₹${it.half_price}  ·  Full ₹${it.price}` : `₹${it.price}`
      ctx.textAlign = 'right'
      ctx.font = `bold 30px ${SERIF}`
      ctx.fillText(price, right, y)
      const priceStart = right - ctx.measureText(price).width
      ctx.fillStyle = 'rgba(43,29,18,0.45)'
      for (let x = nameEnd + 16; x < priceStart - 14; x += 12) ctx.fillRect(x, y - 6, 3, 3)
      ctx.textAlign = 'left'
      ctx.fillStyle = MUTED
      ctx.font = `italic 23px ${SERIF}`
      ctx.fillText(it.description, left + 36, y + 35)
      if (it.stain) stain(ctx, (priceStart + right) / 2, y - 10)
      y += 100
    }
    y += 40
  }

  ctx.textAlign = 'center'
  ctx.fillStyle = MUTED
  ctx.font = `italic 21px ${SERIF}`
  ctx.fillText(SAMPLE_MENU.footer, PW / 2, PH - 84)
}

/** → JPEG data URL of the sample menu photo. */
export function drawSampleMenu() {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  const rand = random(20261209)
  table(ctx, rand)
  ctx.save()
  ctx.translate(W / 2, H / 2)
  ctx.rotate(-0.012)
  ctx.translate(-PW / 2, -PH / 2)
  paper(ctx, rand)
  content(ctx)
  ctx.restore()
  return canvas.toDataURL('image/jpeg', 0.9)
}
