// WebGL floor plan for "For restaurants": an isometric clay diorama of the dining
// room. Every table stands on a rug and carries a beacon in its floor-map state
// colour (same colours as the staff console's table map). T5 and T7 follow the
// staff demo through the tiny store in floor.js; when T7's order is sent its
// tickets pop onto the kitchen rail, and when T5's water request is acknowledged
// the waiter fetches water from the pass and brings it to the table.
//
// Crisp HTML name tags float over the beacons (inside the aria-hidden canvas
// wrapper — the console's table map carries the meaning for assistive tech).

import { CLAY, makeKit } from '../../three/kit.js'
import { FLOOR, TABLE_STATES, floorRev, subscribeFloor, tableState } from './floor.js'

const AISLE = 0.55 // main aisle between the two rows of tables (room z)
const CORRIDOR = -1.6 // walkway in front of the kitchen pass
const COLUMNS = [-1.1, 1.1] // aisles joining the corridor and the main aisle
const WALK_SPEED = 1.05
const PIN_Y = 1.34

// Camera: looks down at ~36° on a room turned 45° (isometric diorama), fitted so
// the room fills the canvas (MARGIN leaves room for the pointer sway).
const ELEVATION = 0.62
const MARGIN = 0.93
const TURN = Math.PI / 4

/** The room's silhouette in world space: plinth corners, wall tops and the top of each name tag. */
const OUTLINE = [
  [-3.7, -0.45, -3.2],
  [3.7, -0.45, -3.2],
  [3.7, -0.45, 3.2],
  [-3.7, -0.45, 3.2],
  [-3.7, 1.05, -3.2],
  [3.7, 1.05, -3.2],
  [3.7, 1.05, 3.2],
  ...FLOOR.map((t) => [t.x, PIN_Y + 0.75, t.z]),
].map(([x, y, z]) => ({ x: x * Math.cos(TURN) + z * Math.sin(TURN), y, z: -x * Math.sin(TURN) + z * Math.cos(TURN) }))

/** Places the camera so OUTLINE just fits the canvas, centred (exact for this view direction). */
function fitCamera(camera, aspect) {
  const tanV = Math.tan((camera.fov * Math.PI) / 360)
  const tanH = tanV * aspect
  const s = Math.sin(ELEVATION)
  const c = Math.cos(ELEVATION)
  const tgt = { x: 0, y: 0.3, z: 0 }
  // Camera basis: right (1,0,0), up (0,c,-s), back toward the camera (0,s,c).
  const view = (p) => {
    const qy = p.y - tgt.y
    const qz = p.z - tgt.z
    return { x: p.x - tgt.x, y: qy * c - qz * s, d: qy * s + qz * c }
  }
  const distance = () =>
    OUTLINE.reduce((m, p) => {
      const v = view(p)
      return Math.max(m, v.d + Math.abs(v.x) / (MARGIN * tanH), v.d + Math.abs(v.y) / (MARGIN * tanV))
    }, 0)
  let dist = distance()
  for (let i = 0; i < 4; i++) {
    let x0 = Infinity
    let x1 = -Infinity
    let y0 = Infinity
    let y1 = -Infinity
    OUTLINE.forEach((p) => {
      const v = view(p)
      const nx = v.x / ((dist - v.d) * tanH)
      const ny = v.y / ((dist - v.d) * tanV)
      x0 = Math.min(x0, nx)
      x1 = Math.max(x1, nx)
      y0 = Math.min(y0, ny)
      y1 = Math.max(y1, ny)
    })
    const sy = ((y0 + y1) / 2) * dist * tanV
    tgt.x += ((x0 + x1) / 2) * dist * tanH
    tgt.y += sy * c
    tgt.z -= sy * s
    dist = distance()
  }
  camera.position.set(tgt.x, tgt.y + s * dist, tgt.z + c * dist)
  camera.lookAt(tgt.x, tgt.y, tgt.z)
  camera.updateProjectionMatrix()
}

const STOPS = {
  K: { x: -0.6, z: CORRIDOR, lx: -0.6, lz: -2.2, dwell: 1.1 },
  ...Object.fromEntries(FLOOR.map((t) => [t.id, { x: t.x, z: AISLE, lx: t.x, lz: t.z, dwell: 1.5 }])),
}
const PATROL = ['K', 'T5', 'T3', 'T8', 'K', 'T2', 'T7', 'T11']

const GUEST_COLORS = [CLAY.tomato, CLAY.ocean, CLAY.saffron, CLAY.plum, CLAY.basil, CLAY.mango, CLAY.lilac]

const LABEL =
  'pointer-events-none absolute top-0 left-0 inline-flex items-center gap-1.5 rounded-full py-1 pr-2.5 pl-2 text-[11px] leading-none font-bold whitespace-nowrap shadow-clay ring-1 transition-colors duration-500'

const easeOutBack = (x) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2)
const clamp01 = (x) => Math.min(1, Math.max(0, x))
const lerpAngle = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k
const near = (a, b) => Math.abs(a - b) < 1e-3

/** Path along the aisles from `from` to `to` (both on the aisle network). */
function route(from, to) {
  if (near(from.z, to.z)) return [{ x: to.x, z: to.z }]
  const onColumn = COLUMNS.find((c) => near(from.x, c))
  const mid = (from.x + to.x) / 2
  const cx = onColumn ?? COLUMNS.reduce((best, c) => (Math.abs(c - mid) < Math.abs(best - mid) ? c : best))
  const pts = []
  if (onColumn === undefined) pts.push({ x: cx, z: from.z })
  pts.push({ x: cx, z: to.z }, { x: to.x, z: to.z })
  return pts
}

export function buildFloorScene({ THREE, scene, camera, wrap, reduced, invalidate }) {
  const kit = makeKit()
  const { mesh, mat, rbox, group } = kit

  const world = new THREE.Group()
  scene.add(world)
  const room = new THREE.Group()
  room.rotation.y = TURN
  world.add(room)

  /* ---------------------------------------------------------------- room */

  const shadow = kit.blobShadow({ size: 12.5, opacity: 0.16 })
  shadow.position.y = -0.47
  room.add(shadow)
  room.add(mesh(rbox(7.4, 0.36, 6.4, 0.12), mat(CLAY.peach, { roughness: 0.75 }), { pos: [0, -0.27, 0] }))

  // Checkered clay floor tiles
  const tileGeo = rbox(0.96, 0.12, 0.96, 0.04)
  const tileA = mat('#fbf6ef', { roughness: 0.7 })
  const tileB = mat('#f1e5d4', { roughness: 0.7 })
  for (let i = 0; i < 7; i++) {
    for (let j = 0; j < 6; j++) room.add(mesh(tileGeo, (i + j) % 2 ? tileB : tileA, { pos: [i - 3, -0.06, j - 2.5] }))
  }

  // Two back walls (the camera looks in over the open front corner)
  const wallM = mat('#fff4e6', { roughness: 0.8 })
  room.add(mesh(rbox(7.4, 1.15, 0.16, 0.05), wallM, { pos: [0, 0.47, -3.12] }))
  room.add(mesh(rbox(0.16, 1.15, 6.4, 0.05), wallM, { pos: [3.62, 0.47, 0] }))
  const glass = mat(CLAY.sky, { roughness: 0.2, clearcoat: 0.8 })
  ;[-1.4, 1.3].forEach((z) => room.add(mesh(rbox(0.04, 0.5, 1.15, 0.015), glass, { pos: [3.53, 0.6, z] })))

  // Spice shelf above the kitchen
  room.add(mesh(rbox(2.4, 0.05, 0.2, 0.02), mat(CLAY.wood, { roughness: 0.6 }), { pos: [-1.5, 0.9, -2.94] }))
  const jarGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.16, 16)
  ;[CLAY.saffron, CLAY.tomato, CLAY.basil, CLAY.curry].forEach((c, i) =>
    room.add(mesh(jarGeo, mat(c, { roughness: 0.4, clearcoat: 0.4 }), { pos: [-2.4 + i * 0.55, 1.005, -2.94] })),
  )

  // Kitchen pass: counter, two chefs peeking over it, a steaming handi, dishes waiting
  room.add(mesh(rbox(4.6, 0.62, 0.5, 0.06), mat(CLAY.white, { roughness: 0.5 }), { pos: [-0.9, 0.31, -2.15] }))
  room.add(mesh(rbox(4.72, 0.07, 0.62, 0.03), mat(CLAY.sky, { roughness: 0.35, clearcoat: 0.5 }), { pos: [-0.9, 0.655, -2.15] }))
  const chefs = [-2.0, 0.35].map((x) => {
    const hat = kit.chefHat()
    hat.scale.setScalar(0.4)
    hat.position.y = 0.66
    const c = group(kit.person({ color: CLAY.white }), hat)
    c.scale.setScalar(1.15)
    c.position.set(x, 0, -2.66)
    room.add(c)
    return c
  })
  const handi = kit.handi()
  handi.scale.setScalar(0.22)
  handi.position.set(-2.8, 0.69, -2.2)
  room.add(handi)
  const steam = kit.steam({ count: 6, height: 1.3, spread: 0.2 })
  steam.scale.setScalar(0.4)
  steam.position.set(-2.8, 0.92, -2.2)
  room.add(steam)
  ;[0.75, 1.1].forEach((x, i) => {
    const b = kit.bowl({ curry: i ? CLAY.curry : CLAY.makhani, seed: 3 + i })
    b.scale.setScalar(0.17)
    b.position.set(x, 0.69, -2.02)
    room.add(b)
  })

  // Ticket rail over the pass: Table 5's three tickets, then Table 7's (hidden until sent)
  const railM = mat(CLAY.ink, { roughness: 0.4, metalness: 0.3 })
  room.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 3.2, 10), railM, { pos: [-0.6, 1.24, -1.98], rot: [0, 0, Math.PI / 2] }))
  const postGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.56, 8)
  ;[-2.15, 0.95].forEach((x) => room.add(mesh(postGeo, railM, { pos: [x, 0.97, -1.98] })))
  const ticketGeo = rbox(0.17, 0.24, 0.012, 0.005)
  const stripGeo = rbox(0.17, 0.045, 0.016, 0.006)
  const ticket = (x, paper, strip) => {
    const t = group(mesh(ticketGeo, mat(paper, { roughness: 0.8 })), mesh(stripGeo, mat(strip, { roughness: 0.5 }), { pos: [0, 0.1, 0.002] }))
    t.position.set(x, 1.1, -1.96)
    room.add(t)
    return t
  }
  ;[-1.85, -1.6, -1.35].forEach((x) => ticket(x, '#fffaf2', CLAY.tomato))
  const t7Tickets = [-0.85, -0.6, -0.35].map((x) => ticket(x, '#e4effc', CLAY.ocean))

  // Plants in the two open corners
  const potGeo = new THREE.CylinderGeometry(0.17, 0.13, 0.28, 20)
  const leafGeo = new THREE.SphereGeometry(1, 18, 12)
  ;[
    [3.05, -2.6],
    [-3.15, 2.65],
  ].forEach(([x, z]) => {
    const p = group(
      mesh(potGeo, mat(CLAY.terracotta, { roughness: 0.8 }), { pos: [0, 0.14, 0] }),
      mesh(leafGeo, mat(CLAY.leaf, { roughness: 0.6 }), { pos: [0, 0.42, 0], scale: 0.2 }),
      mesh(leafGeo, mat(CLAY.basil, { roughness: 0.6 }), { pos: [0.1, 0.56, 0.04], scale: 0.14 }),
      mesh(leafGeo, mat(CLAY.leaf, { roughness: 0.6 }), { pos: [-0.08, 0.6, -0.05], scale: 0.12 }),
    )
    p.position.set(x, 0, z)
    room.add(p)
  })

  /* ---------------------------------------------------------------- tables */

  const rugGeo = rbox(1.66, 0.04, 1.66, 0.018)
  const plateGeo = new THREE.CylinderGeometry(0.1, 0.085, 0.02, 24)
  const plateM = mat(CLAY.white, { roughness: 0.3, clearcoat: 0.5 })
  const pinHeadGeo = new THREE.SphereGeometry(0.14, 28, 18)
  const pinTipGeo = new THREE.ConeGeometry(0.1, 0.22, 24)
  pinTipGeo.rotateX(Math.PI)
  const pinEyeGeo = new THREE.SphereGeometry(0.055, 16, 10)
  const ringGeo = new THREE.RingGeometry(0.9, 0.98, 64)
  const glassGeo = new THREE.CylinderGeometry(0.04, 0.035, 0.11, 16)
  const waterM = mat(CLAY.sky, { roughness: 0.15, clearcoat: 0.8, opacity: 0.85 })

  const tables = FLOOR.map((t, ti) => {
    const g = new THREE.Group()
    g.position.set(t.x, 0, t.z)
    room.add(g)

    const rugMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 })
    g.add(mesh(rugGeo, rugMat, { pos: [0, 0.02, 0] }))

    const furniture = new THREE.Group()
    furniture.position.y = 0.04
    g.add(furniture)
    furniture.add(kit.diningTable({ r: 0.46 }))
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + (k * Math.PI) / 2
      const ch = kit.chair({ color: k % 2 ? CLAY.peach : CLAY.blush })
      ch.position.set(Math.sin(a) * 0.62, 0, Math.cos(a) * 0.62)
      ch.rotation.y = a
      furniture.add(ch)
      if (k < t.guests) {
        const p = kit.person({ color: GUEST_COLORS[(ti * 3 + k) % GUEST_COLORS.length] })
        p.scale.setScalar(0.64)
        p.position.set(Math.sin(a) * 0.6, 0.37, Math.cos(a) * 0.6)
        furniture.add(p)
        furniture.add(mesh(plateGeo, plateM, { pos: [Math.sin(a) * 0.27, 0.64, Math.cos(a) * 0.27] }))
      }
    }
    if (t.id === 'T8') {
      const card = kit.card({ color: CLAY.plum })
      card.scale.setScalar(0.17)
      card.rotation.set(-Math.PI / 2, 0, 0.4)
      card.position.set(0.02, 0.645, 0.04)
      furniture.add(card)
    }

    // Beacon: a clay map pin in the state colour, with a pulse ring on the floor for alerts
    const pinMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.2 })
    const pin = group(
      mesh(pinHeadGeo, pinMat),
      mesh(pinTipGeo, pinMat, { pos: [0, -0.16, 0] }),
      mesh(pinEyeGeo, mat(CLAY.white, { roughness: 0.4 }), { pos: [0, 0.02, 0.105] }),
    )
    const pinHolder = new THREE.Group()
    pinHolder.position.y = PIN_Y
    pinHolder.add(pin)
    g.add(pinHolder)
    const ringMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, toneMapped: false })
    const ring = mesh(ringGeo, ringMat, { rot: [-Math.PI / 2, 0, 0], pos: [0, 0.05, 0] })
    g.add(ring)
    const anchor = new THREE.Object3D()
    anchor.position.y = PIN_Y + 0.34
    g.add(anchor)

    // HTML name tag over the beacon
    const label = document.createElement('span')
    const dot = document.createElement('span')
    const idEl = document.createElement('span')
    const text = document.createElement('span')
    idEl.className = 'font-gmono text-ink-900'
    idEl.textContent = t.id
    label.append(dot, idEl, text)
    wrap.append(label)

    return {
      id: t.id,
      state: null,
      alert: false,
      changedAt: -10,
      phase: ti * 1.3,
      rugMat,
      pinMat,
      ringMat,
      ring,
      pin,
      pinHolder,
      anchor,
      label,
      dot,
      text,
      lx: null,
      ly: null,
      to: { pin: new THREE.Color(), rug: new THREE.Color() },
    }
  })

  // Water glasses that end up on Table 5 once the waiter delivers them
  const t5 = FLOOR.find((t) => t.id === 'T5')
  const tableGlasses = new THREE.Group()
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + (k * Math.PI) / 2 + 0.45
    tableGlasses.add(mesh(glassGeo, waterM, { pos: [Math.sin(a) * 0.2, 0.725, Math.cos(a) * 0.2] }))
  }
  tableGlasses.position.set(t5.x, 0, t5.z)
  tableGlasses.visible = false
  room.add(tableGlasses)

  /* ---------------------------------------------------------------- waiter */

  const waiter = new THREE.Group()
  const body = kit.person({ color: CLAY.ink })
  body.add(mesh(rbox(0.2, 0.22, 0.04, 0.015), mat(CLAY.white, { roughness: 0.6 }), { pos: [0, 0.2, 0.125] }))
  const tray = group(mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.018, 28), mat('#e6ebf1', { roughness: 0.3, metalness: 0.4 })))
  tray.position.set(0.12, 0.42, 0.2)
  body.add(tray)
  const trayGlasses = new THREE.Group()
  ;[
    [-0.05, -0.05],
    [0.05, -0.05],
    [-0.05, 0.05],
    [0.05, 0.05],
  ].forEach(([x, z]) => trayGlasses.add(mesh(glassGeo, waterM, { pos: [x, 0.055, z], scale: 0.75 })))
  trayGlasses.visible = false
  tray.add(trayGlasses)
  body.scale.setScalar(1.3)
  waiter.add(body)
  const wShadow = kit.blobShadow({ size: 0.75, opacity: 0.24 })
  waiter.add(wShadow)
  room.add(waiter)

  const w = { x: STOPS.K.x, z: STOPS.K.z, face: Math.PI, heading: Math.PI, path: [], entry: null, arrived: false, dwell: 0, plan: [], patrol: 0, phase: 0 }
  const go = (entry) => {
    w.entry = entry
    w.arrived = false
    w.path = route(w, STOPS[entry.stop])
  }
  const next = () => go(w.plan.shift() ?? { stop: PATROL[w.patrol++ % PATROL.length] })
  const walk = (dt) => {
    let left = WALK_SPEED * (w.entry?.fast ? 1.7 : 1) * dt
    while (left > 0 && w.path.length) {
      const p = w.path[0]
      const dx = p.x - w.x
      const dz = p.z - w.z
      const d = Math.hypot(dx, dz)
      if (d > 1e-4) w.face = Math.atan2(dx, dz)
      if (d <= left) {
        w.x = p.x
        w.z = p.z
        w.path.shift()
        left -= d
      } else {
        w.x += (dx / d) * left
        w.z += (dz / d) * left
        left = 0
      }
    }
  }
  const fetchWater = () => {
    w.plan = [
      { stop: 'K', fast: true, dwell: 0.5, onArrive: () => (trayGlasses.visible = true) },
      {
        stop: 'T5',
        fast: true,
        onArrive: () => {
          trayGlasses.visible = false
          tableGlasses.visible = true
        },
      },
    ]
    next()
  }
  /** Reduced motion: no walking — the waiter simply stands where the story is. */
  const placeStill = () => {
    const coming = tableState('T5') === 'coming'
    const s = coming ? STOPS.T5 : STOPS.T3
    w.x = s.x
    w.z = s.z
    w.heading = Math.atan2(s.lx - s.x, s.lz - s.z)
    trayGlasses.visible = false
    tableGlasses.visible = coming
  }

  /* ---------------------------------------------------------------- state */

  const applyState = (tb, key, t, instant) => {
    const look = TABLE_STATES[key]
    tb.state = key
    tb.alert = Boolean(look.alert)
    tb.changedAt = instant ? -10 : t
    tb.to.pin.set(look.pin)
    tb.to.rug.set(look.rug)
    if (instant) {
      tb.pinMat.color.copy(tb.to.pin)
      tb.ringMat.color.copy(tb.to.pin)
      tb.rugMat.color.copy(tb.to.rug)
    }
    tb.label.className = `${LABEL} ${look.cls}`
    tb.dot.className = `size-2 shrink-0 rounded-full ${look.dot}`
    tb.text.className = `hidden sm:inline ${look.text}`
    tb.text.textContent = look.label
  }

  let ticketsAt = -10
  const sync = (t, instant) => {
    tables.forEach((tb) => {
      const key = tableState(tb.id)
      if (key === tb.state) return
      const first = tb.state === null
      applyState(tb, key, t, instant || first)
      if (tb.id === 'T7') {
        const show = key === 'kitchen'
        t7Tickets.forEach((m) => (m.visible = show))
        ticketsAt = show && !instant && !first ? t : -10
      }
      if (tb.id === 'T5' && !first && !reduced) {
        if (key === 'coming') fetchWater()
        else {
          // Demo reset: drop any water run in progress and carry on patrolling.
          w.plan = []
          trayGlasses.visible = false
          tableGlasses.visible = false
          next()
        }
      }
    })
    if (reduced) placeStill()
  }

  sync(0, true)
  if (!reduced) {
    tableGlasses.visible = tableState('T5') === 'coming'
    next()
  }
  let lastRev = floorRev()
  const unsubscribe = subscribeFloor(() => invalidate())

  // Name tags fade in with the canvas
  if (!reduced) {
    tables.forEach((tb, i) => {
      tb.label.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 300 + i * 60, fill: 'backwards' })
    })
  }

  /* ---------------------------------------------------------------- frame */

  const v = new THREE.Vector3()
  const placeLabels = (width, height) => {
    if (!width || !height) return
    scene.updateMatrixWorld()
    camera.updateMatrixWorld()
    tables.forEach((tb) => {
      tb.anchor.getWorldPosition(v)
      v.project(camera)
      const x = Math.round((v.x * 0.5 + 0.5) * width)
      const y = Math.round((-v.y * 0.5 + 0.5) * height)
      if (x === tb.lx && y === tb.ly) return
      tb.lx = x
      tb.ly = y
      tb.label.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -100%)`
    })
  }

  return {
    resize(width, height) {
      fitCamera(camera, width / height)
    },
    update(state) {
      const { t, dt, pointer, scroll, width, height } = state
      const rev = floorRev()
      if (rev !== lastRev) {
        lastRev = rev
        sync(t, reduced)
      }

      world.rotation.y = reduced ? 0 : pointer.x * 0.12 + (scroll - 0.5) * 0.22
      world.rotation.x = reduced ? 0 : -pointer.y * 0.03

      const k = 1 - Math.exp(-dt * 6)
      tables.forEach((tb) => {
        if (reduced) {
          tb.pinHolder.position.y = PIN_Y
          tb.pin.scale.setScalar(1)
          tb.ring.visible = tb.alert
          tb.ring.scale.setScalar(1.12)
          tb.ringMat.opacity = 0.5
          return
        }
        tb.pinMat.color.lerp(tb.to.pin, k)
        tb.ringMat.color.lerp(tb.to.pin, k)
        tb.rugMat.color.lerp(tb.to.rug, k)
        const age = t - tb.changedAt
        const pop = age >= 0 && age < 0.7 ? Math.sin((age / 0.7) * Math.PI) : 0
        const bob = Math.sin(t * (tb.alert ? 3.2 : 1.6) + tb.phase) * (tb.alert ? 0.07 : 0.04)
        tb.pinHolder.position.y = PIN_Y + bob + pop * 0.3
        tb.pin.scale.setScalar(1 + pop * 0.45)
        tb.pin.rotation.y = Math.sin(t * 0.9 + tb.phase) * 0.5
        tb.ring.visible = tb.alert
        if (tb.alert) {
          const u = (t * 0.8 + tb.phase * 0.25) % 1
          tb.ring.scale.setScalar(1 + u * 0.45)
          tb.ringMat.opacity = (1 - u) * 0.6
        }
      })

      // Table 7's tickets pop onto the rail one by one
      t7Tickets.forEach((m, i) => {
        const p = reduced ? 1 : clamp01((t - ticketsAt - i * 0.12) / 0.5)
        m.scale.setScalar(p >= 1 ? 1 : Math.max(0.001, easeOutBack(p)))
      })

      if (!reduced) {
        if (w.path.length) {
          walk(dt)
          w.phase += dt * 9
        } else if (w.entry) {
          if (!w.arrived) {
            w.arrived = true
            const s = STOPS[w.entry.stop]
            w.dwell = w.entry.dwell ?? s.dwell
            w.face = Math.atan2(s.lx - w.x, s.lz - w.z)
            w.entry.onArrive?.()
          }
          w.dwell -= dt
          if (w.dwell <= 0) next()
        } else next()
        w.heading = lerpAngle(w.heading, w.face, 1 - Math.exp(-dt * 10))
        const walking = w.path.length > 0
        body.position.y = walking ? Math.abs(Math.sin(w.phase)) * 0.04 : 0
        body.rotation.z = walking ? Math.sin(w.phase) * 0.05 : 0
        chefs.forEach((c, i) => {
          c.rotation.y = Math.sin(t * 0.7 + i * 2) * 0.5
          c.position.y = Math.abs(Math.sin(t * 2.2 + i)) * 0.015
        })
        steam.userData.tick(t)
      }
      waiter.position.set(w.x, 0, w.z)
      waiter.rotation.y = w.heading

      placeLabels(width, height)
    },
    dispose() {
      unsubscribe()
      tables.forEach((tb) => tb.label.remove())
    },
  }
}
