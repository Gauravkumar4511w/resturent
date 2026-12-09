// Hero scene: the guest web app on a phone, standing on a clay podium with
// dinner around it (butter chicken, lassi, the table's QR tent) and
// ingredients + feature tokens floating in the air. Leans toward the
// pointer, turns as the hero scrolls away, and the phone's order countdown
// ticks in real time.

import { CLAY, makeKit } from '../kit.js'
import { guestScreenTexture, tentFaceTexture } from '../textures.js'
import { ORDER_ETA_MIN } from '../../../data/table.js'

const TOTAL = ORDER_ETA_MIN * 60
const START_LEFT = 6 * 60 + 12

const easeOutBack = (x) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2)

export function buildHeroScene({ THREE, scene, camera, renderer, reduced, small }) {
  const kit = makeKit()
  const world = new THREE.Group()
  scene.add(world)

  const FLOOR = -1.45

  // Podium + soft ground shadow
  const podium = kit.pedestal({ color: CLAY.peach, r: 1.75, h: 0.34, round: 0.12 })
  podium.position.y = FLOOR - 0.34
  world.add(podium)
  const ring = kit.pedestal({ color: '#ffe3d6', r: 2.05, h: 0.16, round: 0.07 })
  ring.position.y = FLOOR - 0.5
  world.add(ring)
  const shadow = kit.blobShadow({ size: 6.2, opacity: 0.2 })
  shadow.position.y = FLOOR - 0.51
  world.add(shadow)

  // The phone with the live guest app
  const screen = guestScreenTexture(renderer, { scale: small ? 1.5 : 2.2 })
  const phone = kit.phone({ screen: screen.texture })
  const phoneHolder = new THREE.Group()
  phoneHolder.add(phone)
  phone.scale.setScalar(1.55)
  phoneHolder.position.set(0.05, FLOOR + 1.3, 0.1)
  phone.rotation.set(-0.04, -0.28, 0.02)
  world.add(phoneHolder)
  const phoneShadow = kit.blobShadow({ size: 1.6, opacity: 0.28 })
  phoneShadow.position.set(0.05, FLOOR + 0.003, 0.15)
  phoneShadow.scale.set(1, 0.45, 1)
  world.add(phoneShadow)

  // Dinner on the podium
  const onPodium = []
  const place = (obj, pos, rotY = 0, s = 1) => {
    obj.position.set(pos[0], FLOOR, pos[1])
    obj.rotation.y = rotY
    obj.scale.setScalar(s)
    obj.userData.s = s
    world.add(obj)
    onPodium.push(obj)
    const sh = kit.blobShadow({ size: 1.5 * s * 1.4, opacity: 0.22 })
    sh.position.set(pos[0], FLOOR + 0.004, pos[1])
    world.add(sh)
    return obj
  }
  const dinner = kit.group(kit.plate({ r: 1.05 }), (() => {
    const b = kit.bowl({ curry: CLAY.makhani })
    b.position.y = 0.05
    b.scale.setScalar(0.92)
    return b
  })())
  place(dinner, [-1.05, 0.55], 0.4, 0.62)
  place(kit.lassi(), [1.12, 0.62], 0, 0.62)
  const tent = kit.tent({ face: tentFaceTexture(renderer) })
  place(tent, [1.0, -0.62], -0.55, 0.74)
  const naanStack = kit.group(kit.naan({ seed: 2 }), (() => {
    const n = kit.naan({ seed: 9 })
    n.position.set(0.05, 0.1, 0.02)
    n.rotation.y = 0.8
    return n
  })())
  place(naanStack, [-1.0, -0.62], 0.3, 0.75)

  // Floating ingredients + feature tokens
  const floaters = [
    { make: () => kit.chili({ color: CLAY.tomato }), pos: [-2.25, 1.35, 0.4], rot: [0, 0.3, 0.75], s: 0.95, spin: 0.25 },
    { make: () => kit.chili({ color: CLAY.basil, bend: -1 }), pos: [2.3, 1.75, -0.3], rot: [0.2, 0, -0.6], s: 0.85, spin: -0.3 },
    { make: () => kit.tomato({ r: 0.3 }), pos: [2.35, 0.2, 0.85], rot: [0.3, 0, 0.2], s: 1, spin: 0.4 },
    { make: () => kit.samosa(), pos: [-2.4, -0.05, 0.9], rot: [0.5, 0.4, 0.3], s: 0.95, tumble: 0.5 },
    { make: () => kit.leaf({ size: 0.42 }), pos: [1.55, 2.35, 0.3], rot: [0.6, 0.4, 0.8], s: 1, tumble: 0.8 },
    { make: () => kit.leaf({ size: 0.36, color: CLAY.basil }), pos: [-1.2, 2.45, -0.4], rot: [-0.4, 0.2, -0.6], s: 1, tumble: 0.7 },
    { make: () => kit.coin(), pos: [2.55, -1.0, -0.4], rot: [0.1, -0.5, 0.1], s: 0.6, spin: 0.9, small: false },
    { make: () => kit.star({ r: 0.32 }), pos: [-2.45, 2.0, -0.9], rot: [0.2, 0.3, 0.1], s: 1, tumble: 0.6, small: false },
    { make: () => kit.dice({ s: 0.36 }), pos: [-1.95, -1.05, 1.3], rot: [0.5, 0.6, 0.2], s: 1, tumble: 0.5, small: false },
    { make: () => kit.naan({ seed: 5 }), pos: [0.9, 2.6, -1.2], rot: [0.9, 0.3, 0.2], s: 0.55, tumble: 0.4, small: false },
  ].map((f, i) => {
    const obj = f.make()
    const holder = new THREE.Group()
    holder.add(obj)
    obj.rotation.set(...f.rot)
    holder.position.set(...f.pos)
    holder.scale.setScalar(f.s)
    world.add(holder)
    return { ...f, obj, holder, base: holder.position.clone(), rot0: obj.rotation.clone(), phase: i * 1.7 }
  })

  // Countdown on the phone, in real seconds
  const t0 = performance.now()
  let lastSecond = -1
  const tickScreen = () => {
    const elapsed = reduced ? 0 : Math.floor((performance.now() - t0) / 1000)
    if (elapsed === lastSecond) return
    lastSecond = elapsed
    const left = START_LEFT - (elapsed % (START_LEFT + 6))
    screen.draw(Math.max(0, left), TOTAL)
  }

  const baseZ = camera.position.z
  const baseY = camera.position.y
  return {
    resize(w, h, state) {
      const aspect = w / h
      // Fit the composition's width; pull back on narrow canvases (phones fit just the podium + near floaters).
      const halfFov = (camera.fov / 2) * (Math.PI / 180)
      const width = state.small ? 4.9 : 6.1
      const need = width / 2 / Math.tan(halfFov) / Math.max(0.45, aspect)
      camera.position.z = Math.max(state.small ? 8 : baseZ, need)
      camera.position.y = baseY
      camera.lookAt(0, state.small ? -0.1 : 0.2, 0)
      floaters.forEach((f) => (f.holder.visible = !(state.small && f.small === false)))
    },
    update(state) {
      const { t, pointer, scroll } = state
      const out = Math.min(1, Math.max(0, (scroll - 0.5) * 2.2))
      world.rotation.y = -0.18 + pointer.x * 0.38 + out * 0.9
      world.rotation.x = -pointer.y * 0.1 + out * 0.12
      world.position.y = out * 0.9

      phoneHolder.position.y = FLOOR + 1.3 + (reduced ? 0 : Math.sin(t * 1.3) * 0.06)
      phone.rotation.y = -0.28 + (reduced ? 0 : Math.sin(t * 0.6) * 0.06)

      floaters.forEach((f) => {
        const bob = reduced ? 0 : Math.sin(t * 1.2 + f.phase) * 0.12
        f.holder.position.set(f.base.x, f.base.y + bob, f.base.z)
        if (!reduced) {
          if (f.spin) f.obj.rotation.y = f.rot0.y + t * f.spin
          if (f.tumble) {
            f.obj.rotation.x = f.rot0.x + Math.sin(t * f.tumble + f.phase) * 0.4
            f.obj.rotation.z = f.rot0.z + Math.cos(t * f.tumble * 0.8 + f.phase) * 0.3
          }
          const k = Math.min(1, Math.max(0, (t - 0.25 - f.phase * 0.05) / 0.8))
          f.holder.scale.setScalar(f.s * (k >= 1 ? 1 : Math.max(0.001, easeOutBack(k))))
        }
      })
      if (!reduced) {
        onPodium.forEach((o, i) => {
          const k = Math.min(1, Math.max(0, (t - 0.1 - i * 0.08) / 0.6))
          o.scale.setScalar(o.userData.s * (k >= 1 ? 1 : Math.max(0.001, easeOutBack(k))))
        })
      }
      tickScreen()
    },
  }
}
