// Closing CTA accent (T5): Table 5's QR tent and a service bell on a clay
// pedestal, with a coin, a star and a few ingredients floating around them.
// The bell dings now and then; when the demo form is completed (cheer.js) it
// rings three times and the tent and tokens hop.

import { CLAY } from '../../three/kit.js'
import { makeShowcase } from '../../three/showcase.js'
import { tentFaceTexture } from '../../three/textures.js'
import { cheer } from './cheer.js'

let seenRev = cheer.rev
let cheerAt = -100

/** Seconds since the last completed request, in the scene's own clock (negative = none). */
function cheerAge(t) {
  if (cheer.rev !== seenRev) {
    seenRev = cheer.rev
    cheerAt = t
  }
  return t - cheerAt
}

/** A hop (and a twirl around `axis`) after a completed request. */
const hop =
  ({ delay = 0, height = 0.45, axis = 'y', turns = 1 } = {}) =>
  (obj, t, state) => {
    if (state.reduced) return
    const p = (cheerAge(t) - delay) / 0.8
    if (p < 0 || p > 1) {
      obj.position.y = 0
      return
    }
    obj.position.y = Math.sin(p * Math.PI) * height
    obj.rotation[axis] += p * Math.PI * 2 * turns
  }

function ringBell(obj, t, state) {
  const knob = obj.userData.knob
  if (state.reduced) {
    knob.position.y = 0.75
    return
  }
  const age = cheerAge(t)
  const cheering = age >= 0 && age < 0.9
  const ph = cheering ? age % 0.3 : t % 4.2
  const dip = ph < 0.16 ? Math.sin((ph / 0.16) * Math.PI) : 0
  knob.position.y = 0.75 - dip * 0.06
  obj.rotation.z = cheering ? Math.sin(age * 38) * 0.05 * (1 - age / 0.9) : 0
}

function wiggleTent(obj, t, state) {
  if (state.reduced) return
  const p = cheerAge(t) / 0.9
  if (p < 0 || p > 1) {
    obj.position.y = 0
    obj.rotation.z = 0
    return
  }
  obj.position.y = Math.sin(p * Math.PI) * 0.18
  obj.rotation.z = Math.sin(p * Math.PI * 3) * 0.07 * (1 - p)
}

const buildShowcase = makeShowcase({
  baseRotY: -0.22,
  fitWidth: 5.2,
  sway: 0.3,
  pedestal: { color: CLAY.peach, r: 1.6, y: -1.35 },
  items: [
    {
      make: (kit, { renderer }) => kit.tent({ face: tentFaceTexture(renderer) }),
      pos: [-0.5, -1.05, -0.2],
      rot: [0, 0.2, 0],
      scale: 1.45,
      bob: 0,
      tick: wiggleTent,
    },
    { make: (kit) => kit.bell(), pos: [0.9, -1.05, 0.35], scale: 0.9, bob: 0, tick: ringBell },
    { make: (kit) => kit.coin(), pos: [1.95, 0.75, 0.2], scale: 0.7, spin: 1.1, tick: hop({ delay: 0.1 }) },
    { make: (kit) => kit.coin(), pos: [-2.05, 0.55, -0.2], scale: 0.55, spin: -0.9, tick: hop({ delay: 0.22, height: 0.38 }) },
    { make: (kit) => kit.star({ r: 0.3 }), pos: [0.5, 1.05, 0.3], tumble: 0.7, tick: hop({ delay: 0, axis: 'x', height: 0.25 }) },
    { make: (kit) => kit.leaf({ size: 0.38 }), pos: [-1.15, 1.2, -0.5], rot: [0.5, 0.2, 0.6], tumble: 0.7 },
    { make: (kit) => kit.dice({ s: 0.42 }), pos: [-1.8, -0.5, 1.0], rot: [0.4, 0.5, 0.2], tumble: 0.5, hideOnSmall: true },
    { make: (kit) => kit.chili(), pos: [2.2, -0.45, -0.5], rot: [0, 0, 0.6], scale: 0.8, tumble: 0.4, hideOnSmall: true },
  ],
})

/**
 * Scene entry. ThreeCanvas may dispose the scene off screen and build it again, and
 * each build starts its clock at 0, so the cheer state is reset here: a request
 * completed before this build never replays.
 */
export function buildDemoScene(ctx) {
  seenRev = cheer.rev
  cheerAt = -100
  return buildShowcase(ctx)
}
