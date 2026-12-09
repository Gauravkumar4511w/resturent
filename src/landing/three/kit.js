// The clay kit: procedural, soft-matte 3D models used by every scene on the
// landing page (food, the phone, the table QR tent, coins, a service bell…).
// Everything is built from three.js primitives — no model files to load.
//
//   const kit = makeKit()               // one per scene (materials are cached per kit)
//   scene.add(kit.bowl(), kit.chili({ color: CLAY.tomato }))
//
// Units: roughly 1 = a dinner plate's radius. Models sit on y = 0 unless noted.

import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

/** Clay palette (hex). Matches the brand tints in index.css. */
export const CLAY = {
  white: '#ffffff',
  porcelain: '#fbf6ef',
  cream: '#fff1dc',
  peach: '#ffcdb6',
  blush: '#ffd9cc',
  tomato: '#ee5228',
  tomatoDeep: '#c93c18',
  saffron: '#f7b32b',
  butter: '#ffe08a',
  basil: '#2f9e5a',
  mint: '#b3dcba',
  leaf: '#46ad62',
  ocean: '#2f7fd8',
  sky: '#b0d3f5',
  plum: '#7c5ce0',
  lilac: '#d3c4f7',
  ink: '#2a241f',
  curry: '#e57a2c',
  makhani: '#d9622b',
  naan: '#ecc58b',
  char: '#9a6332',
  chai: '#b47a4b',
  mango: '#ffb43a',
  gold: '#f4b73a',
  terracotta: '#c9643c',
  wood: '#dcae7c',
  skin: '#f0c4a0',
}

const V2 = (x, y) => new THREE.Vector2(x, y)
const smooth = (pts, n = 48) => new THREE.SplineCurve(pts.map(([x, y]) => V2(x, y))).getPoints(n)

/** Rounded-rectangle shape centred on the origin. */
export function roundedRectShape(w, h, r) {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r)
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h)
  s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  return s
}

/** 5-point star shape. */
export function starShape(outer = 0.5, inner = 0.24, points = 5) {
  const s = new THREE.Shape()
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner
    const a = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    if (i === 0) s.moveTo(x, y)
    else s.lineTo(x, y)
  }
  s.closePath()
  return s
}

/** ShapeGeometry with UVs normalised to 0..1 (so a texture fills it exactly). */
export function shapePlane(shape, segments = 12) {
  const geo = new THREE.ShapeGeometry(shape, segments)
  geo.computeBoundingBox()
  const { min, max } = geo.boundingBox
  const uv = geo.attributes.uv
  const pos = geo.attributes.position
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (pos.getX(i) - min.x) / (max.x - min.x), (pos.getY(i) - min.y) / (max.y - min.y))
  }
  return geo
}

/** A tube whose radius follows rFn(u), u = 0..1 along the curve (chilies, straws). */
function taperedTube(curve, segments, radial, rFn) {
  const geo = new THREE.TubeGeometry(curve, segments, 1, radial, false)
  const pos = geo.attributes.position
  const P = new THREE.Vector3()
  let idx = 0
  for (let i = 0; i <= segments; i++) {
    const u = i / segments
    curve.getPointAt(u, P)
    const N = geo.normals[i]
    const B = geo.binormals[i]
    const r = rFn(u)
    for (let j = 0; j <= radial; j++) {
      const v = (j / radial) * Math.PI * 2
      const sin = Math.sin(v)
      const cos = -Math.cos(v)
      pos.setXYZ(idx++, P.x + r * (cos * N.x + sin * B.x), P.y + r * (cos * N.y + sin * B.y), P.z + r * (cos * N.z + sin * B.z))
    }
  }
  geo.computeVertexNormals()
  return geo
}

function mulberry(seed) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function makeKit() {
  const cache = new Map()

  /**
   * Cached clay material. opts: roughness, metalness, clearcoat, opacity, emissive,
   * emissiveIntensity, map, side, basic (unlit, for screens/labels).
   */
  const mat = (color, opts = {}) => {
    const key = `${color}|${JSON.stringify({ ...opts, map: opts.map?.uuid })}`
    let m = cache.get(key)
    if (m) return m
    const {
      roughness = 0.62,
      metalness = 0,
      clearcoat = 0,
      opacity = 1,
      emissive,
      emissiveIntensity = 1,
      map,
      side,
      basic = false,
    } = opts
    if (basic) {
      m = new THREE.MeshBasicMaterial({ color, map: map ?? null, toneMapped: false })
    } else if (clearcoat) {
      m = new THREE.MeshPhysicalMaterial({ color, roughness, metalness, clearcoat, clearcoatRoughness: 0.18, map: map ?? null })
    } else {
      m = new THREE.MeshStandardMaterial({ color, roughness, metalness, map: map ?? null })
    }
    if (opacity < 1) {
      m.transparent = true
      m.opacity = opacity
      m.depthWrite = false
    }
    if (emissive) {
      m.emissive = new THREE.Color(emissive)
      m.emissiveIntensity = emissiveIntensity
    }
    if (side) m.side = side
    cache.set(key, m)
    return m
  }

  const mesh = (geo, material, { pos, rot, scale } = {}) => {
    const m = new THREE.Mesh(geo, material)
    if (pos) m.position.set(...pos)
    if (rot) m.rotation.set(...rot)
    if (typeof scale === 'number') m.scale.setScalar(scale)
    else if (scale) m.scale.set(...scale)
    return m
  }

  const group = (...children) => {
    const g = new THREE.Group()
    children.flat().forEach((c) => c && g.add(c))
    return g
  }

  /** Rounded box (radius must be < half the smallest side). */
  const rbox = (w, h, d, r = 0.04, seg = 4) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, Math.min(w, h, d) / 2 - 0.001))

  /** Lathe from [x, y] profile points (smoothed). */
  const lathe = (pts, { smoothN = 0, segs = 64 } = {}) =>
    new THREE.LatheGeometry(smoothN ? smooth(pts, smoothN) : pts.map(([x, y]) => V2(x, y)), segs)

  /** Extruded rounded slab (phones, cards, tents) centred on the origin, facing +z. */
  const slab = (w, h, depth, r, bevel = 0.012) => {
    const geo = new THREE.ExtrudeGeometry(roundedRectShape(w - bevel * 2, h - bevel * 2, Math.max(0.001, r - bevel)), {
      depth,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 4,
      curveSegments: 10,
    })
    geo.translate(0, 0, -depth / 2)
    return geo
  }

  // ----------------------------------------------------------------- food

  function plate({ color = CLAY.white, r = 1 } = {}) {
    const geo = lathe(
      [
        [0, 0],
        [0.68, 0],
        [0.76, 0.03],
        [0.96, 0.11],
        [1.06, 0.14],
        [1.05, 0.16],
        [0.95, 0.135],
        [0.74, 0.06],
        [0.001, 0.055],
      ].map(([x, y]) => [x * r, y * r]),
    )
    return mesh(geo, mat(color, { roughness: 0.32, clearcoat: 0.5 }))
  }

  /** Ceramic bowl of curry with a cream swirl, chunks and coriander. */
  function bowl({ curry = CLAY.curry, bowlColor = CLAY.white, chunks = true, seed = 7 } = {}) {
    const rand = mulberry(seed)
    const body = mesh(
      lathe(
        [
          [0.001, 0],
          [0.4, 0],
          [0.46, 0.03],
          [0.64, 0.18],
          [0.78, 0.36],
          [0.85, 0.5],
          [0.86, 0.53],
          [0.82, 0.54],
          [0.77, 0.49],
          [0.69, 0.36],
          [0.55, 0.21],
          [0.36, 0.11],
          [0.001, 0.09],
        ],
      ),
      mat(bowlColor, { roughness: 0.3, clearcoat: 0.6 }),
    )
    const sauce = mesh(new THREE.CylinderGeometry(0.73, 0.7, 0.04, 56), mat(curry, { roughness: 0.28, clearcoat: 0.7 }), {
      pos: [0, 0.43, 0],
    })
    const swirl = mesh(new THREE.TorusGeometry(0.2, 0.024, 10, 48), mat(CLAY.cream, { roughness: 0.4 }), {
      pos: [0.08, 0.455, -0.05],
      rot: [Math.PI / 2, 0, 0],
      scale: [1, 0.75, 1],
    })
    const g = group(body, sauce, swirl)
    if (chunks) {
      for (let i = 0; i < 5; i++) {
        const a = rand() * Math.PI * 2
        const d = 0.25 + rand() * 0.3
        g.add(
          mesh(rbox(0.15, 0.09, 0.13, 0.035), mat('#c75a26', { roughness: 0.5 }), {
            pos: [Math.cos(a) * d, 0.46, Math.sin(a) * d],
            rot: [rand() * 0.4, rand() * 3, rand() * 0.4],
          }),
        )
      }
    }
    const leafGeo = new THREE.SphereGeometry(1, 10, 6)
    for (let i = 0; i < 7; i++) {
      const a = rand() * Math.PI * 2
      const d = 0.1 + rand() * 0.5
      g.add(
        mesh(leafGeo, mat(CLAY.leaf, { roughness: 0.5 }), {
          pos: [Math.cos(a) * d, 0.47, Math.sin(a) * d],
          rot: [0, rand() * 3, 0],
          scale: [0.06, 0.012, 0.035],
        }),
      )
    }
    return g
  }

  /** Teardrop naan with charred blisters. */
  function naan({ seed = 3 } = {}) {
    const rand = mulberry(seed)
    const geo = new THREE.SphereGeometry(1, 48, 24)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i)
      let y = p.getY(i)
      let z = p.getZ(i)
      x *= 0.62 * (1 - 0.26 * z)
      z *= 0.46
      y = y * 0.075 + (y > 0 ? 0.012 * Math.sin(x * 9) * Math.cos(z * 11) : 0)
      p.setXYZ(i, x, y, z)
    }
    geo.computeVertexNormals()
    const g = group(mesh(geo, mat(CLAY.naan, { roughness: 0.82 })))
    const spot = new THREE.SphereGeometry(1, 10, 6)
    for (let i = 0; i < 11; i++) {
      const u = rand() * 2 - 1
      const v = rand() * 2 - 1
      if (u * u + v * v > 0.7) continue
      const x = u * 0.5 * (1 - 0.26 * v)
      const z = v * 0.38
      g.add(
        mesh(spot, mat(CLAY.char, { roughness: 0.9 }), {
          pos: [x, 0.066, z],
          rot: [0, rand() * 3, 0],
          scale: [0.04 + rand() * 0.03, 0.012, 0.03 + rand() * 0.02],
        }),
      )
    }
    return g
  }

  /** Mango lassi in a glass with a straw and a mint leaf. */
  function lassi({ liquid = CLAY.mango } = {}) {
    const glassMat = mat('#ffffff', { roughness: 0.06, clearcoat: 1, opacity: 0.3 })
    const shell = mesh(new THREE.CylinderGeometry(0.34, 0.28, 1.04, 48, 1, true), glassMat, { pos: [0, 0.52, 0] })
    shell.material.side = THREE.DoubleSide
    shell.renderOrder = 2
    const rim = mesh(new THREE.TorusGeometry(0.34, 0.014, 8, 48), mat('#ffffff', { roughness: 0.1, clearcoat: 1, opacity: 0.6 }), {
      pos: [0, 1.04, 0],
      rot: [Math.PI / 2, 0, 0],
    })
    const base = mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 40), mat('#ffffff', { roughness: 0.1, clearcoat: 1, opacity: 0.55 }), {
      pos: [0, 0.03, 0],
    })
    const drink = mesh(new THREE.CylinderGeometry(0.315, 0.27, 0.8, 40), mat(liquid, { roughness: 0.35, clearcoat: 0.4 }), {
      pos: [0, 0.46, 0],
    })
    const foam = mesh(new THREE.CylinderGeometry(0.318, 0.315, 0.06, 40), mat(CLAY.cream, { roughness: 0.7 }), { pos: [0, 0.89, 0] })
    const strawCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.06, 0.35, 0),
      new THREE.Vector3(0.12, 1.2, 0.02),
      new THREE.Vector3(0.2, 1.36, 0.02),
      new THREE.Vector3(0.38, 1.42, 0),
    ])
    const straw = mesh(taperedTube(strawCurve, 40, 12, () => 0.032), mat(CLAY.tomato, { roughness: 0.4, clearcoat: 0.5 }))
    const mint = leaf({ color: CLAY.leaf, size: 0.32 })
    mint.position.set(-0.22, 0.94, 0.12)
    mint.rotation.set(-0.5, 0.4, 0.6)
    return group(base, drink, foam, straw, mint, shell, rim)
  }

  /** Cup of masala chai on a saucer. */
  function chai() {
    const cup = mesh(
      lathe([
        [0.001, 0.04],
        [0.2, 0.04],
        [0.23, 0.07],
        [0.27, 0.18],
        [0.3, 0.34],
        [0.31, 0.4],
        [0.29, 0.4],
        [0.28, 0.34],
        [0.25, 0.18],
        [0.2, 0.09],
        [0.001, 0.085],
      ]),
      mat(CLAY.white, { roughness: 0.3, clearcoat: 0.6 }),
    )
    const band = mesh(new THREE.TorusGeometry(0.285, 0.016, 8, 48), mat(CLAY.tomato, { roughness: 0.4 }), {
      pos: [0, 0.27, 0],
      rot: [Math.PI / 2, 0, 0],
      scale: [1, 1, 1],
    })
    const tea = mesh(new THREE.CylinderGeometry(0.285, 0.285, 0.02, 40), mat(CLAY.chai, { roughness: 0.25, clearcoat: 0.6 }), {
      pos: [0, 0.35, 0],
    })
    const handle = mesh(new THREE.TorusGeometry(0.1, 0.028, 10, 24, Math.PI * 1.25), mat(CLAY.white, { roughness: 0.3, clearcoat: 0.6 }), {
      pos: [0.32, 0.22, 0],
      rot: [0, 0, -Math.PI * 0.62],
    })
    const saucer = plate({ r: 0.46 })
    return group(saucer, cup, band, tea, handle)
  }

  /** Glossy chili pepper (hangs from its stem at the origin). */
  function chili({ color = CLAY.tomato, len = 1, bend = 1 } = {}) {
    const curve = new THREE.CatmullRomCurve3(
      [
        [0, 0, 0],
        [0.07 * bend, -0.25, 0.02],
        [0.05 * bend, -0.55, 0.05],
        [-0.07 * bend, -0.8, 0.02],
        [-0.2 * bend, -0.93, 0],
      ].map(([x, y, z]) => new THREE.Vector3(x * len, y * len, z * len)),
    )
    const r = (u) => 0.105 * len * Math.pow(1 - u, 0.62) * (0.78 + 0.22 * Math.min(1, u / 0.15))
    const body = mesh(taperedTube(curve, 48, 16, r), mat(color, { roughness: 0.25, clearcoat: 0.8 }))
    const cap = mesh(new THREE.SphereGeometry(0.1 * len, 16, 10), mat(CLAY.basil, { roughness: 0.5 }), {
      pos: [0, 0.01, 0],
      scale: [1, 0.45, 1],
    })
    const stem = mesh(new THREE.CylinderGeometry(0.018 * len, 0.024 * len, 0.18 * len, 8), mat(CLAY.basil, { roughness: 0.5 }), {
      pos: [0.02 * len, 0.09 * len, 0],
      rot: [0, 0, -0.35],
    })
    return group(body, cap, stem)
  }

  /** Ribbed tomato with a leafy calyx. */
  function tomato({ r = 0.3, color = CLAY.tomato } = {}) {
    const geo = new THREE.SphereGeometry(1, 40, 24)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const y = p.getY(i)
      const z = p.getZ(i)
      const a = Math.atan2(z, x)
      const k = 1 - 0.035 * (1 + Math.cos(a * 6)) * (1 - Math.abs(y))
      p.setXYZ(i, x * r * k, y * r * 0.82, z * r * k)
    }
    geo.computeVertexNormals()
    const g = group(mesh(geo, mat(color, { roughness: 0.22, clearcoat: 0.8 })))
    const sepal = new THREE.SphereGeometry(1, 10, 6)
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2
      const s = mesh(sepal, mat(CLAY.basil, { roughness: 0.5 }), {
        pos: [Math.cos(a) * r * 0.22, r * 0.8, Math.sin(a) * r * 0.22],
        rot: [0, -a, 0.25],
        scale: [r * 0.36, r * 0.05, r * 0.11],
      })
      g.add(s)
    }
    g.add(
      mesh(new THREE.CylinderGeometry(r * 0.05, r * 0.06, r * 0.28, 8), mat(CLAY.basil, { roughness: 0.5 }), {
        pos: [0, r * 0.92, 0],
      }),
    )
    return g
  }

  /** Curled leaf (mint / coriander / basil). */
  function leaf({ color = CLAY.leaf, size = 1 } = {}) {
    const s = new THREE.Shape()
    s.moveTo(0, 0)
    s.bezierCurveTo(0.26, 0.14, 0.3, 0.56, 0, 0.92)
    s.bezierCurveTo(-0.3, 0.56, -0.26, 0.14, 0, 0)
    const geo = new THREE.ShapeGeometry(s, 16)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const y = p.getY(i)
      p.setZ(i, -0.9 * x * x + 0.06 * Math.sin(y * 3.4))
    }
    geo.computeVertexNormals()
    geo.scale(size, size, size)
    return mesh(geo, mat(color, { roughness: 0.45, side: THREE.DoubleSide }))
  }

  /** Puffy triangular samosa. */
  function samosa({ color = '#e3a24e' } = {}) {
    const geo = new THREE.ConeGeometry(0.36, 0.5, 36, 10)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const y = p.getY(i)
      const z = p.getZ(i)
      const a = Math.atan2(z, x) + Math.PI / 2
      const seg = (2 * Math.PI) / 3
      const local = ((a % seg) + seg) % seg - seg / 2
      const tri = Math.cos(Math.PI / 3) / Math.cos(local)
      const k = 0.82 * (0.22 + 0.78 * tri) + 0.06 * (1 - Math.abs(y) * 2)
      p.setXYZ(i, x * k, y, z * k)
    }
    geo.computeVertexNormals()
    return mesh(geo, mat(color, { roughness: 0.72 }))
  }

  /** Terracotta handi (cooking pot) with its lid and knob. */
  function handi({ color = CLAY.terracotta, band = CLAY.saffron } = {}) {
    const pot = mesh(
      lathe(
        [
          [0.001, 0],
          [0.42, 0],
          [0.66, 0.12],
          [0.8, 0.36],
          [0.76, 0.6],
          [0.6, 0.73],
          [0.57, 0.8],
          [0.64, 0.84],
          [0.6, 0.88],
          [0.48, 0.93],
          [0.28, 1.0],
          [0.08, 1.03],
          [0.001, 1.035],
        ],
        { smoothN: 80 },
      ),
      mat(color, { roughness: 0.78 }),
    )
    const stripe = mesh(new THREE.TorusGeometry(0.795, 0.03, 10, 64), mat(band, { roughness: 0.5 }), {
      pos: [0, 0.4, 0],
      rot: [Math.PI / 2, 0, 0],
    })
    const knob = mesh(new THREE.SphereGeometry(0.085, 20, 12), mat(band, { roughness: 0.4, clearcoat: 0.5 }), { pos: [0, 1.08, 0] })
    const handleGeo = new THREE.TorusGeometry(0.11, 0.03, 10, 24, Math.PI)
    const h1 = mesh(handleGeo, mat(color, { roughness: 0.78 }), { pos: [0.78, 0.6, 0], rot: [Math.PI / 2, 0, Math.PI / 2] })
    const h2 = mesh(handleGeo, mat(color, { roughness: 0.78 }), { pos: [-0.78, 0.6, 0], rot: [Math.PI / 2, 0, -Math.PI / 2] })
    return group(pot, stripe, knob, h1, h2)
  }

  /**
   * Rising steam puffs. Call group.userData.tick(t) each frame.
   */
  function steam({ count = 7, height = 1.4, spread = 0.25 } = {}) {
    const g = new THREE.Group()
    const geo = new THREE.SphereGeometry(1, 16, 10)
    const puffs = []
    for (let i = 0; i < count; i++) {
      const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, transparent: true, opacity: 0.5, depthWrite: false })
      const p = new THREE.Mesh(geo, m)
      g.add(p)
      puffs.push({ p, off: i / count, x: (Math.random() - 0.5) * spread })
    }
    g.userData.tick = (t) => {
      puffs.forEach(({ p, off, x }) => {
        const u = (t * 0.28 + off) % 1
        p.position.set(x + Math.sin(u * 6 + off * 9) * 0.08, u * height, Math.cos(u * 5 + off * 7) * 0.05)
        const s = 0.07 + u * 0.16
        p.scale.setScalar(s)
        p.material.opacity = Math.sin(u * Math.PI) * 0.55
      })
    }
    g.userData.tick(0)
    return g
  }

  // ----------------------------------------------------------------- objects

  /**
   * Phone. `screen` is a texture for the display (unlit so it stays crisp).
   * Facing +z, centred on the origin, 0.8 × 1.64 units.
   */
  function phone({ screen, body = CLAY.ink, w = 0.8, h = 1.64 } = {}) {
    const g = new THREE.Group()
    g.add(mesh(slab(w, h, 0.06, 0.13, 0.02), mat(body, { roughness: 0.32, metalness: 0.25, clearcoat: 0.6 })))
    const screenGeo = shapePlane(roundedRectShape(w - 0.07, h - 0.07, 0.1), 12)
    const display = mesh(screenGeo, screen ? mat('#ffffff', { basic: true, map: screen }) : mat('#f7f4ef', { basic: true }), {
      pos: [0, 0, 0.0525],
    })
    g.add(display)
    const btn = rbox(0.02, 0.16, 0.03, 0.009)
    g.add(mesh(btn, mat(body, { roughness: 0.4, metalness: 0.3 }), { pos: [w / 2 + 0.006, 0.32, 0] }))
    g.add(mesh(rbox(0.02, 0.1, 0.03, 0.009), mat(body, { roughness: 0.4, metalness: 0.3 }), { pos: [-w / 2 - 0.006, 0.38, 0] }))
    g.add(mesh(rbox(0.02, 0.1, 0.03, 0.009), mat(body, { roughness: 0.4, metalness: 0.3 }), { pos: [-w / 2 - 0.006, 0.24, 0] }))
    g.userData.display = display
    return g
  }

  /** Table tent holding the table's QR code (`face` texture), on a wooden base. */
  function tent({ face, color = CLAY.white, base = CLAY.wood } = {}) {
    const card = new THREE.Group()
    card.add(mesh(slab(0.82, 1.08, 0.03, 0.08, 0.01), mat(color, { roughness: 0.4, clearcoat: 0.3 })))
    if (face) {
      card.add(
        mesh(shapePlane(roundedRectShape(0.76, 1.02, 0.06)), mat('#ffffff', { map: face, roughness: 0.55 }), {
          pos: [0, 0, 0.0262],
        }),
      )
    }
    card.position.set(0, 0.6, 0)
    card.rotation.x = -0.08
    const foot = mesh(rbox(0.96, 0.09, 0.36, 0.04), mat(base, { roughness: 0.7 }), { pos: [0, 0.045, 0] })
    return group(foot, card)
  }

  /** Gold loyalty coin with a star on both faces (faces ±z). */
  function coin({ color = CLAY.gold, r = 0.42 } = {}) {
    const gold = mat(color, { roughness: 0.28, metalness: 0.55, clearcoat: 0.5 })
    const disc = mesh(new THREE.CylinderGeometry(r, r, 0.1, 56), gold, { rot: [Math.PI / 2, 0, 0] })
    const rim = mesh(new THREE.TorusGeometry(r, 0.03, 12, 56), gold)
    const sg = new THREE.ExtrudeGeometry(starShape(r * 0.5, r * 0.22), {
      depth: 0.02,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 3,
    })
    const light = mat('#ffd768', { roughness: 0.25, metalness: 0.5, clearcoat: 0.6 })
    const s1 = mesh(sg, light, { pos: [0, 0, 0.045] })
    const s2 = mesh(sg, light, { pos: [0, 0, -0.045], rot: [0, Math.PI, 0] })
    return group(disc, rim, s1, s2)
  }

  /** Puffy extruded star (ratings, rewards). */
  function star({ color = CLAY.saffron, r = 0.5 } = {}) {
    const geo = new THREE.ExtrudeGeometry(starShape(r, r * 0.5), {
      depth: r * 0.22,
      bevelEnabled: true,
      bevelThickness: r * 0.14,
      bevelSize: r * 0.12,
      bevelSegments: 5,
      curveSegments: 6,
    })
    geo.center()
    return mesh(geo, mat(color, { roughness: 0.35, clearcoat: 0.6 }))
  }

  /** Service bell (the one-tap waiter call). */
  function bell({ base = CLAY.tomato, dome = CLAY.gold } = {}) {
    const b = mesh(lathe([[0.001, 0], [0.62, 0], [0.66, 0.04], [0.64, 0.1], [0.56, 0.12], [0.001, 0.12]]), mat(base, { roughness: 0.5 }))
    const d = mesh(
      new THREE.SphereGeometry(0.5, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2),
      mat(dome, { roughness: 0.22, metalness: 0.6, clearcoat: 0.7 }),
      { pos: [0, 0.12, 0] },
    )
    const ring = mesh(new THREE.TorusGeometry(0.5, 0.03, 10, 56), mat(dome, { roughness: 0.3, metalness: 0.5 }), {
      pos: [0, 0.13, 0],
      rot: [Math.PI / 2, 0, 0],
    })
    const stem = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 12), mat(dome, { roughness: 0.3, metalness: 0.5 }), { pos: [0, 0.66, 0] })
    const knob = mesh(new THREE.SphereGeometry(0.08, 20, 12), mat(dome, { roughness: 0.25, metalness: 0.5, clearcoat: 0.7 }), {
      pos: [0, 0.75, 0],
      scale: [1, 0.7, 1],
    })
    const g = group(b, d, ring, stem, knob)
    g.userData.knob = knob
    return g
  }

  /** Payment card (faces +z). */
  function card({ color = CLAY.ocean, mark = [CLAY.tomato, CLAY.saffron] } = {}) {
    const body = mesh(slab(1.1, 0.7, 0.02, 0.07, 0.01), mat(color, { roughness: 0.35, clearcoat: 0.7 }))
    const chip = mesh(rbox(0.17, 0.13, 0.02, 0.02), mat(CLAY.gold, { roughness: 0.3, metalness: 0.6 }), { pos: [-0.33, 0.06, 0.02] })
    const c1 = mesh(new THREE.CircleGeometry(0.085, 32), mat(mark[0], { roughness: 0.4 }), { pos: [0.33, -0.2, 0.0205] })
    const c2 = mesh(new THREE.CircleGeometry(0.085, 32), mat(mark[1], { roughness: 0.4, opacity: 0.9 }), { pos: [0.43, -0.2, 0.021] })
    const strip = mesh(rbox(0.5, 0.04, 0.01, 0.004), mat('#ffffff', { roughness: 0.5, opacity: 0.7 }), { pos: [-0.2, -0.18, 0.02] })
    return group(body, chip, c1, c2, strip)
  }

  /** Rounded dice with pips (1 faces +z). */
  function dice({ color = CLAY.white, pip = CLAY.tomato, s = 0.5 } = {}) {
    const g = group(mesh(rbox(s, s, s, s * 0.2, 5), mat(color, { roughness: 0.4, clearcoat: 0.4 })))
    const pipGeo = new THREE.SphereGeometry(s * 0.085, 14, 10)
    const pm = mat(pip, { roughness: 0.35 })
    const o = s * 0.25
    const layouts = {
      1: [[0, 0]],
      2: [[-o, -o], [o, o]],
      3: [[-o, -o], [0, 0], [o, o]],
      4: [[-o, -o], [o, o], [-o, o], [o, -o]],
      5: [[-o, -o], [o, o], [-o, o], [o, -o], [0, 0]],
      6: [[-o, -o], [-o, 0], [-o, o], [o, -o], [o, 0], [o, o]],
    }
    const faces = [
      [1, (a, b) => [a, b, s / 2]],
      [6, (a, b) => [a, b, -s / 2]],
      [3, (a, b) => [s / 2, a, b]],
      [4, (a, b) => [-s / 2, a, b]],
      [2, (a, b) => [a, s / 2, b]],
      [5, (a, b) => [a, -s / 2, b]],
    ]
    faces.forEach(([n, place]) => layouts[n].forEach(([a, b]) => g.add(mesh(pipGeo, pm, { pos: place(a, b), scale: 1 }))))
    return g
  }

  /** WiFi symbol made of clay arcs (faces +z, sits on its dot). */
  function wifi({ color = CLAY.plum } = {}) {
    const m = mat(color, { roughness: 0.4, clearcoat: 0.4 })
    const g = group(mesh(new THREE.SphereGeometry(0.1, 20, 14), m))
    ;[0.3, 0.55, 0.8].forEach((r) => {
      g.add(mesh(new THREE.TorusGeometry(r, 0.065, 14, 40, Math.PI / 2), m, { rot: [0, 0, Math.PI / 4] }))
    })
    return g
  }

  /** Gift box with ribbon and bow. */
  function gift({ color = CLAY.tomato, ribbon = CLAY.saffron } = {}) {
    const box = mesh(rbox(0.7, 0.52, 0.7, 0.06), mat(color, { roughness: 0.5 }), { pos: [0, 0.26, 0] })
    const lid = mesh(rbox(0.78, 0.16, 0.78, 0.05), mat(color, { roughness: 0.5 }), { pos: [0, 0.6, 0] })
    const rm = mat(ribbon, { roughness: 0.35, clearcoat: 0.5 })
    const r1 = mesh(rbox(0.14, 0.7, 0.72, 0.02), rm, { pos: [0, 0.34, 0] })
    const r2 = mesh(rbox(0.72, 0.7, 0.14, 0.02), rm, { pos: [0, 0.34, 0] })
    const loop = new THREE.TorusGeometry(0.13, 0.04, 10, 24)
    const b1 = mesh(loop, rm, { pos: [-0.12, 0.76, 0], rot: [0, 0, 0.5], scale: [1, 0.75, 1] })
    const b2 = mesh(loop, rm, { pos: [0.12, 0.76, 0], rot: [0, 0, -0.5], scale: [1, 0.75, 1] })
    return group(box, lid, r1, r2, b1, b2)
  }

  /** Chef's toque. */
  function chefHat() {
    const w = mat(CLAY.white, { roughness: 0.55 })
    const band = mesh(new THREE.CylinderGeometry(0.34, 0.32, 0.3, 40), w, { pos: [0, 0.15, 0] })
    const puffGeo = new THREE.SphereGeometry(1, 24, 16)
    const g = group(band)
    ;[
      [0, 0.52, 0, 0.3],
      [0.2, 0.42, 0.08, 0.22],
      [-0.2, 0.42, 0.06, 0.22],
      [0.06, 0.42, -0.2, 0.22],
      [-0.06, 0.42, 0.22, 0.2],
    ].forEach(([x, y, z, r]) => g.add(mesh(puffGeo, w, { pos: [x, y, z], scale: r })))
    return g
  }

  /** Itemised paper receipt (faces +z). `face` is its texture (alpha cuts the zigzag edge). */
  function receipt({ face, w = 0.78, h = 1.3 } = {}) {
    const geo = new THREE.PlaneGeometry(w, h, 1, 40)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i)
      const curl = y < -h * 0.25 ? Math.pow((-y - h * 0.25) / (h * 0.25), 2) * 0.22 : 0
      p.setZ(i, 0.04 * Math.sin(y * 3) + curl)
    }
    geo.computeVertexNormals()
    const m = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: face ?? null,
      roughness: 0.85,
      side: THREE.DoubleSide,
      alphaTest: face ? 0.5 : 0,
      transparent: false,
    })
    return mesh(geo, m)
  }

  /** Rounded clay pedestal / podium (top at y = h). */
  function pedestal({ color = CLAY.peach, r = 1.4, h = 0.3, round = 0.1 } = {}) {
    const pts = [[0.001, 0]]
    for (let i = 0; i <= 6; i++) {
      const a = -Math.PI / 2 + (i / 6) * (Math.PI / 2)
      pts.push([r - round + Math.cos(a) * round, round + Math.sin(a) * round])
    }
    for (let i = 0; i <= 6; i++) {
      const a = (i / 6) * (Math.PI / 2)
      pts.push([r - round + Math.cos(a) * round, h - round + Math.sin(a) * round])
    }
    pts.push([0.001, h])
    return mesh(lathe(pts, { segs: 96 }), mat(color, { roughness: 0.7 }))
  }

  /** Round dining table (top at y ≈ 0.62). */
  function diningTable({ top = CLAY.wood, r = 0.5 } = {}) {
    const t = mesh(new THREE.CylinderGeometry(r, r, 0.06, 40), mat(top, { roughness: 0.6 }), { pos: [0, 0.6, 0] })
    const leg = mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.58, 12), mat(CLAY.ink, { roughness: 0.5 }), { pos: [0, 0.3, 0] })
    const foot = mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.03, 24), mat(CLAY.ink, { roughness: 0.5 }), { pos: [0, 0.015, 0] })
    return group(t, leg, foot)
  }

  /** Simple chair facing -z (rotate to face the table). */
  function chair({ color = CLAY.peach } = {}) {
    const m = mat(color, { roughness: 0.6 })
    const seat = mesh(rbox(0.32, 0.06, 0.32, 0.025), m, { pos: [0, 0.4, 0] })
    const back = mesh(rbox(0.32, 0.34, 0.05, 0.022), m, { pos: [0, 0.6, 0.14] })
    const legGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.4, 8)
    const lm = mat(CLAY.ink, { roughness: 0.5 })
    const legs = [
      [0.12, 0.12],
      [-0.12, 0.12],
      [0.12, -0.12],
      [-0.12, -0.12],
    ].map(([x, z]) => mesh(legGeo, lm, { pos: [x, 0.2, z] }))
    return group(seat, back, legs)
  }

  /** Little clay person (staff / guest marker). */
  function person({ color = CLAY.basil, skin = CLAY.skin } = {}) {
    const body = mesh(new THREE.CapsuleGeometry(0.13, 0.26, 6, 16), mat(color, { roughness: 0.55 }), { pos: [0, 0.27, 0] })
    const head = mesh(new THREE.SphereGeometry(0.11, 20, 14), mat(skin, { roughness: 0.6 }), { pos: [0, 0.6, 0] })
    return group(body, head)
  }

  /** Soft contact shadow (radial gradient plane) lying on y = 0. */
  function blobShadow({ size = 2, opacity = 0.22, color = '#6b4a2f', texture } = {}) {
    const m = new THREE.MeshBasicMaterial({
      color,
      map: texture ?? radialTexture(),
      transparent: true,
      opacity,
      depthWrite: false,
      toneMapped: false,
    })
    return mesh(new THREE.PlaneGeometry(size, size), m, { rot: [-Math.PI / 2, 0, 0], pos: [0, 0.002, 0] })
  }

  return {
    mat,
    mesh,
    group,
    rbox,
    lathe,
    slab,
    plate,
    bowl,
    naan,
    lassi,
    chai,
    chili,
    tomato,
    leaf,
    samosa,
    handi,
    steam,
    phone,
    tent,
    coin,
    star,
    bell,
    card,
    dice,
    wifi,
    gift,
    chefHat,
    receipt,
    pedestal,
    diningTable,
    chair,
    person,
    blobShadow,
  }
}

/** White→transparent radial gradient (used for contact shadows and glows). */
export function radialTexture(size = 128) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grd.addColorStop(0, 'rgba(255,255,255,1)')
  grd.addColorStop(0.45, 'rgba(255,255,255,0.55)')
  grd.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, size, size)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
