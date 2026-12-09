// Config-driven "floating clay objects" scene. Most 3D moments on the page
// (act banners, section accents) are a handful of kit models that bob, spin
// and lean toward the pointer — this builds one from a list.
//
//   export const buildBellScene = makeShowcase({
//     items: [
//       { make: (kit) => kit.bell(), pos: [0, -0.6, 0], scale: 1.2, bob: 0.06, spin: 0.2 },
//       { make: (kit) => kit.star(), pos: [1.4, 0.8, -0.4], scale: 0.5, bob: 0.12, tumble: 0.6 },
//     ],
//     pedestal: { color: CLAY.mint, r: 1.5, y: -1.2 },
//   })
//   <ThreeCanvas build={buildBellScene} camera={{ fov: 30, position: [0, 1.2, 9], lookAt: [0, 0, 0] }} />
//
// Item options: pos, rot, scale, bob (amplitude), speed, phase, spin (rad/s around y),
// tumble (rad/s around x+z), hideOnSmall, delay (s, for the pop-in), tick(obj, t) for custom motion.
// make(kit, ctx) may return an object whose userData.tick(t) is called every frame (e.g. kit.steam()).
//
// Must be called at module level so the returned build function is stable.

import { makeKit } from './kit.js'

const easeOutBack = (x) => {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2)
}

export function makeShowcase({ items, pedestal, shadow = true, sway = 0.32, tiltX = 0.1, baseRotY = 0, scrollSpin = 0.5, fitWidth = 6 }) {
  return function build(ctx) {
    const { THREE, scene, camera, reduced } = ctx
    const kit = makeKit()
    const world = new THREE.Group()
    world.rotation.y = baseRotY
    scene.add(world)

    if (pedestal) {
      const p = kit.pedestal({ color: pedestal.color, r: pedestal.r ?? 1.5, h: pedestal.h ?? 0.3 })
      p.position.y = pedestal.y ?? -1.3
      world.add(p)
      if (shadow) {
        const s = kit.blobShadow({ size: (pedestal.r ?? 1.5) * 3.2, opacity: 0.2 })
        s.position.y = (pedestal.y ?? -1.3) - 0.01
        world.add(s)
      }
    }

    const live = items.map((it, i) => {
      const obj = it.make(kit, ctx)
      const holder = new THREE.Group()
      holder.add(obj)
      if (it.pos) holder.position.set(...it.pos)
      if (it.rot) obj.rotation.set(...it.rot)
      const s = it.scale ?? 1
      holder.userData.scale = typeof s === 'number' ? [s, s, s] : s
      holder.scale.set(...holder.userData.scale)
      world.add(holder)
      return {
        it,
        obj,
        holder,
        base: holder.position.clone(),
        rot0: obj.rotation.clone(),
        phase: it.phase ?? i * 1.37,
        delay: it.delay ?? i * 0.08,
      }
    })

    const baseZ = camera.position.z
    return {
      resize(w, h, state) {
        // Pull the camera back on narrow boxes so the composition still fits.
        const aspect = w / h
        const need = fitWidth / 2 / Math.tan(((camera.fov / 2) * Math.PI) / 180) / Math.max(0.35, aspect)
        camera.position.z = Math.max(baseZ, need)
        camera.updateProjectionMatrix()
        live.forEach(({ it, holder }) => (holder.visible = !(it.hideOnSmall && state.small)))
      },
      update(state) {
        const { t, pointer, scroll } = state
        world.rotation.y = baseRotY + pointer.x * sway + (scroll - 0.5) * scrollSpin
        world.rotation.x = -pointer.y * tiltX
        live.forEach(({ it, obj, holder, base, rot0, phase, delay }) => {
          const speed = it.speed ?? 1
          const bob = reduced ? 0 : (it.bob ?? 0.08) * Math.sin(t * 1.4 * speed + phase)
          holder.position.set(base.x, base.y + bob, base.z)
          if (!reduced) {
            if (it.spin) obj.rotation.y = rot0.y + t * it.spin
            if (it.tumble) {
              obj.rotation.x = rot0.x + Math.sin(t * it.tumble + phase) * 0.35
              obj.rotation.z = rot0.z + Math.cos(t * it.tumble * 0.8 + phase) * 0.25
            }
            // pop-in
            const k = Math.min(1, Math.max(0, (t - delay) / 0.7))
            const e = k >= 1 ? 1 : Math.max(0.001, easeOutBack(k))
            const [sx, sy, sz] = holder.userData.scale
            holder.scale.set(sx * e, sy * e, sz * e)
          }
          obj.userData.tick?.(t)
          it.tick?.(obj, t, state)
        })
      },
    }
  }
}
