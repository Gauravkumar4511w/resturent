// WebGL moment for the loyalty section (T5): a clay podium with two stacks of
// gold coins (one coin per 50 points) climbing toward three gifts on pillars,
// one per reward. Each pillar is exactly as tall as the stacks must grow to
// unlock that reward. Earning points drops new coins onto the stacks;
// redeeming flies coins away; an unlocked gift hops, spins and gets a star;
// a redeemed one lifts off and leaves a green star.
//
// The rewards card publishes the balance through coinBus; under reduced
// motion this scene jumps straight to the final state on invalidate().

import { CLAY, makeKit } from '../../three/kit.js'
import { coinBus } from './coinBus.js'
import { COIN_STACKS, POINTS_PER_COIN, REWARDS, coinsFor } from './loyalty.js'

const FLOOR = -0.95
const COIN_SCALE = 0.62
const STEP = 0.068 // height of one coin in a stack
const STACKS = [
  [-1.02, 0.32],
  [-0.44, 0.46],
]
const PILLARS = [
  [0.2, 0.02],
  [0.72, -0.24],
  [1.24, 0.04],
]
const GIFT_COLORS = [
  [CLAY.tomato, CLAY.saffron],
  [CLAY.plum, CLAY.butter],
  [CLAY.ocean, CLAY.saffron],
]
const GIFT_SCALE = 0.5
const GIFT_H = 0.86 * GIFT_SCALE
const DROP = { h: 2.4, dur: 0.62, stagger: 0.075 }
/** The opening coin rain plays once per page load, not on every rebuild. */
let introPlayed = false
const LEAVE = { h: 1.4, dur: 0.55, stagger: 0.045 }

/** Height of the stacks when the balance reaches `points`. */
const levelFor = (points) => Math.ceil(points / POINTS_PER_COIN / COIN_STACKS) * STEP

const clamp01 = (x) => Math.min(1, Math.max(0, x))
const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3)
const easeOutBack = (x) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2)
function easeOutBounce(x) {
  const n = 7.5625
  const d = 2.75
  if (x < 1 / d) return n * x * x
  if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75
  if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375
  return n * (x -= 2.625 / d) * x + 0.984375
}

// Deterministic per-coin jitter so stacks look hand-placed, not machined.
const jitter = (i, k) => {
  const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453
  return s - Math.floor(s) - 0.5
}

export function buildCoinScene({ THREE, scene, camera, reduced, invalidate }) {
  const kit = makeKit()
  const world = new THREE.Group()
  scene.add(world)

  // Podium
  const podium = kit.pedestal({ color: CLAY.butter, r: 1.78, h: 0.26, round: 0.1 })
  podium.position.set(0.12, FLOOR - 0.26, 0.05)
  const ring = kit.pedestal({ color: '#fff1c9', r: 2.02, h: 0.12, round: 0.05 })
  ring.position.set(0.12, FLOOR - 0.38, 0.05)
  const shadow = kit.blobShadow({ size: 5.6, opacity: 0.2 })
  shadow.position.set(0.12, FLOOR - 0.39, 0.05)
  world.add(podium, ring, shadow)

  // Contact shadows under the stacks
  STACKS.forEach(([x, z]) => {
    const s = kit.blobShadow({ size: 0.95, opacity: 0.26 })
    s.position.set(x, FLOOR + 0.003, z)
    world.add(s)
  })

  // One pillar + gift per reward; the pillar top is where the stacks must reach.
  const gifts = REWARDS.map((r, i) => {
    const [x, z] = PILLARS[i]
    const top = FLOOR + levelFor(r.points)
    const pillar = kit.pedestal({ color: CLAY.cream, r: 0.24, h: levelFor(r.points), round: 0.05 })
    pillar.position.set(x, FLOOR, z)
    const cast = kit.blobShadow({ size: 0.8, opacity: 0.22 })
    cast.position.set(x, FLOOR + 0.003, z)
    const locked = kit.gift({ color: '#efe5d6', ribbon: '#ddd0bd' })
    const open = kit.gift({ color: GIFT_COLORS[i][0], ribbon: GIFT_COLORS[i][1] })
    const star = kit.star({ r: 0.13, color: CLAY.saffron })
    const done = kit.star({ r: 0.13, color: CLAY.basil })
    ;[locked, open].forEach((g) => {
      g.position.set(x, top, z)
      g.scale.setScalar(GIFT_SCALE)
      g.rotation.y = -0.35 + i * 0.3
    })
    ;[star, done].forEach((s) => {
      s.position.set(x, top + GIFT_H + 0.24, z)
      s.visible = false
    })
    open.visible = false
    world.add(pillar, cast, locked, open, star, done)
    // Start in the current state (the scene may be rebuilt mid-demo), with no animation pending.
    const now = coinBus.rewards[i] ?? 'locked'
    return { locked, open, star, done, top, x, z, state: now, t0: -10, from: now, rot0: open.rotation.y }
  })

  // Coins (clones share one coin's geometry + materials)
  const proto = kit.coin()
  proto.visible = false
  world.add(proto)
  const coins = [] // stacked or dropping, index = position in the stack order
  const leaving = []
  const slotOf = (i) => {
    const [x, z] = STACKS[i % COIN_STACKS]
    const level = Math.floor(i / COIN_STACKS)
    return { x: x + jitter(i, 1) * 0.035, y: FLOOR + (level + 0.5) * STEP, z: z + jitter(i, 2) * 0.035 }
  }
  const addCoin = (t0) => {
    const i = coins.length
    const mesh = proto.clone()
    mesh.visible = true
    mesh.scale.setScalar(COIN_SCALE)
    const yaw = jitter(i, 3) * Math.PI * 2
    mesh.rotation.set(Math.PI / 2 + jitter(i, 4) * 0.05, jitter(i, 5) * 0.05, yaw)
    const slot = slotOf(i)
    mesh.position.set(slot.x, slot.y, slot.z)
    world.add(mesh)
    coins.push({ mesh, slot, yaw, t0, state: 'drop' })
  }

  // Floating décor: a couple of coins and a star turning in the air
  const floaters = [
    { obj: kit.coin(), pos: [-1.55, 1.05, -0.6], s: 0.5, spin: 1.1, phase: 0 },
    { obj: kit.coin(), pos: [1.75, 1.45, -0.8], s: 0.4, spin: -0.9, phase: 2.1 },
    { obj: kit.star({ r: 0.2, color: CLAY.saffron }), pos: [-0.2, 1.75, -1.1], s: 1, spin: 0.6, phase: 4.2 },
  ].map((f) => {
    f.obj.position.set(...f.pos)
    f.obj.scale.setScalar(f.s)
    f.obj.rotation.set(0.25, 0.4, 0.1)
    world.add(f.obj)
    return f
  })

  // Start from the current balance. With motion, coins rain in the first time the scene is built;
  // a rebuild (after the scene was disposed off screen) shows them already stacked.
  const startCount = coinsFor(coinBus.points)
  const rain = !reduced && !introPlayed
  introPlayed = true
  for (let k = 0; k < startCount; k++) addCoin(rain ? 0.35 + k * 0.06 : -10)

  const reconcile = (t) => {
    const want = coinsFor(coinBus.points)
    let k = 0
    while (coins.length < want) addCoin(t + 0.05 + DROP.stagger * k++)
    k = 0
    while (coins.length > want) {
      const c = coins.pop()
      c.state = 'leave'
      c.t0 = t + LEAVE.stagger * k++
      c.y0 = c.mesh.position.y
      leaving.push(c)
    }
    coinBus.rewards.forEach((s, i) => {
      const g = gifts[i]
      if (g.state === s) return
      g.from = g.state
      g.state = s
      // Unlocks wait for the new coins to land.
      g.t0 = t + (s === 'unlocked' && g.from === 'locked' ? 0.5 : 0.1)
    })
  }

  const animateCoins = (t) => {
    coins.forEach((c) => {
      const { mesh, slot } = c
      if (reduced || c.state === 'rest') {
        mesh.visible = true
        mesh.position.set(slot.x, slot.y, slot.z)
        mesh.rotation.z = c.yaw
        c.state = 'rest'
        return
      }
      const p = (t - c.t0) / DROP.dur
      mesh.visible = p >= 0
      if (p < 0) return
      const e = easeOutBounce(clamp01(p))
      mesh.position.set(slot.x, slot.y + (1 - e) * DROP.h, slot.z)
      mesh.rotation.z = c.yaw + (1 - easeOutCubic(clamp01(p))) * 5
      if (p >= 1) c.state = 'rest'
    })
    for (let i = leaving.length - 1; i >= 0; i--) {
      const c = leaving[i]
      const p = reduced ? 1 : (t - c.t0) / LEAVE.dur
      if (p >= 1) {
        world.remove(c.mesh)
        leaving.splice(i, 1)
        continue
      }
      if (p < 0) continue
      const e = easeOutCubic(p)
      c.mesh.position.y = c.y0 + e * LEAVE.h
      c.mesh.rotation.z = c.yaw + e * 6
      c.mesh.scale.setScalar(COIN_SCALE * (1 - e))
    }
  }

  const animateGifts = (t) => {
    gifts.forEach((g, i) => {
      const p = reduced ? 1 : clamp01((t - g.t0) / 0.9)
      const bob = reduced ? 0 : Math.sin(t * 2 + i) * 0.04
      const pending = !reduced && t < g.t0
      // Before an animation starts, keep showing the previous state.
      const s = pending ? g.from : g.state
      g.locked.visible = s === 'locked'
      g.open.visible = s === 'unlocked' || (s === 'redeemed' && p < 1 && !pending)
      g.star.visible = s === 'unlocked'
      g.done.visible = s === 'redeemed'
      if (s === 'unlocked') {
        const hop = g.from === 'locked' && !pending ? Math.sin(Math.PI * p) * 0.35 : 0
        g.open.position.y = g.top + hop
        g.open.scale.setScalar(GIFT_SCALE * (1 + (g.from === 'locked' ? Math.sin(Math.PI * p) * 0.25 : 0)))
        g.open.rotation.y = g.rot0 + (g.from === 'locked' ? easeOutCubic(p) * Math.PI * 2 : 0)
        g.star.scale.setScalar(Math.max(0.001, easeOutBack(p)))
        g.star.position.y = g.top + GIFT_H + 0.24 + bob
        g.star.rotation.y = reduced ? 0.5 : t * 1.4
      } else if (s === 'redeemed') {
        // The gift lifts off to "your next order"; a green star stays behind.
        const e = easeOutCubic(p)
        g.open.position.y = g.top + e * 1.1
        g.open.scale.setScalar(Math.max(0.001, GIFT_SCALE * (1 - e)))
        g.open.rotation.y = g.rot0 + e * Math.PI
        g.done.scale.setScalar(Math.max(0.001, easeOutBack(p)))
        g.done.position.y = g.top + 0.24 + bob
        g.done.rotation.y = reduced ? 0.5 : t * 1.1
      } else {
        g.open.position.y = g.top
        g.open.rotation.y = g.rot0
        g.open.scale.setScalar(GIFT_SCALE)
      }
    })
  }

  coinBus.invalidate = invalidate

  const baseZ = camera.position.z
  const baseY = camera.position.y
  return {
    resize(w, h) {
      // Fit ~4.5 units of width; pull back on narrow (portrait) boxes.
      const aspect = w / h
      const need = 4.5 / 2 / Math.tan(((camera.fov / 2) * Math.PI) / 180) / Math.max(0.45, aspect)
      const z = Math.max(baseZ, need)
      camera.position.set(0, baseY * (z / baseZ), z)
      camera.lookAt(0, -0.1, 0)
      camera.updateProjectionMatrix()
    },
    update(state) {
      const { t, pointer } = state
      reconcile(t)
      animateCoins(t)
      animateGifts(t)
      world.rotation.y = -0.22 + (reduced ? 0 : pointer.x * 0.28)
      world.rotation.x = reduced ? 0 : -pointer.y * 0.05
      floaters.forEach((f) => {
        const bob = reduced ? 0 : Math.sin(t * 1.3 + f.phase) * 0.12
        f.obj.position.y = f.pos[1] + bob
        if (!reduced) f.obj.rotation.y = 0.4 + t * f.spin
      })
    },
    dispose() {
      if (coinBus.invalidate === invalidate) coinBus.invalidate = null
      // Coins already removed from the scene share geometry with `proto`, which is still in it.
    },
  }
}
