// The three act banners' 3D centrepieces.
//   Act I  · Order  — the table's QR tent being scanned by a phone
//   Act II · Wait   — a steaming handi with WiFi, coins and dice floating around it
//   Act III· Settle — a service bell with a payment card, receipt and rating stars

import * as THREE from 'three'
import { CLAY } from '../kit.js'
import { makeShowcase } from '../showcase.js'
import { guestScreenTexture, receiptTexture, tentFaceTexture } from '../textures.js'

export const buildOrderAct = makeShowcase({
  baseRotY: -0.25,
  fitWidth: 5.7,
  pedestal: { color: CLAY.peach, r: 1.7, y: -1.5 },
  items: [
    {
      make: (kit, { renderer }) => kit.tent({ face: tentFaceTexture(renderer) }),
      pos: [-0.35, -1.2, -0.1],
      scale: 1.45,
      bob: 0,
    },
    {
      make: (kit, { renderer }) => {
        const p = kit.phone({ screen: guestScreenTexture(renderer, { scale: 1.4 }).texture })
        return p
      },
      pos: [1.55, 0.35, 0.9],
      rot: [-0.1, -0.75, 0.08],
      scale: 1.05,
      bob: 0.08,
    },
    {
      // scan beam between phone and tent
      make: (kit) => {
        const beam = kit.mesh(new THREE.PlaneGeometry(1.5, 1.7), kit.mat(CLAY.tomato, { basic: true, opacity: 0.16, side: THREE.DoubleSide }))
        beam.rotation.y = -0.75
        return beam
      },
      pos: [0.6, 0.25, 0.45],
      bob: 0,
      tick: (obj, t) => {
        obj.material.opacity = 0.1 + 0.08 * (0.5 + 0.5 * Math.sin(t * 3))
      },
    },
    { make: (kit) => kit.bowl({ curry: CLAY.makhani }), pos: [-1.6, -1.2, 0.85], scale: 0.55, bob: 0 },
    { make: (kit) => kit.chili(), pos: [-2.3, 1.3, 0.2], rot: [0, 0, 0.7], scale: 0.9, tumble: 0.5 },
    { make: (kit) => kit.leaf({ size: 0.4 }), pos: [0.4, 1.8, -0.6], rot: [0.5, 0.2, 0.6], tumble: 0.7 },
    { make: (kit) => kit.tomato(), pos: [2.5, -0.9, -0.3], scale: 0.9, spin: 0.4, hideOnSmall: true },
  ],
})

export const buildWaitAct = makeShowcase({
  baseRotY: 0.15,
  fitWidth: 5.7,
  pedestal: { color: CLAY.sky, r: 1.6, y: -1.5 },
  items: [
    { make: (kit) => kit.handi(), pos: [0, -1.2, 0], scale: 1.35, bob: 0 },
    { make: (kit) => kit.steam({ count: 9, height: 1.7 }), pos: [0, 0.35, 0], bob: 0 },
    { make: (kit) => kit.wifi({ color: CLAY.plum }), pos: [-2.0, 1.2, -0.2], rot: [0, 0.4, 0], scale: 1, bob: 0.12 },
    { make: (kit) => kit.coin(), pos: [2.0, 1.1, 0.2], scale: 0.85, spin: 1.2 },
    { make: (kit) => kit.coin(), pos: [2.5, 0.0, -0.6], scale: 0.6, spin: -1, hideOnSmall: true },
    { make: (kit) => kit.dice({ s: 0.5 }), pos: [-2.1, -0.4, 0.8], rot: [0.4, 0.5, 0.2], tumble: 0.6 },
    { make: (kit) => kit.dice({ s: 0.4, pip: CLAY.ocean }), pos: [1.6, -0.6, 1.2], rot: [0.9, 0.2, 0.4], tumble: 0.5 },
    { make: (kit) => kit.gift(), pos: [-1.2, 1.7, -0.9], scale: 0.5, spin: 0.35, hideOnSmall: true },
  ],
})

export const buildSettleAct = makeShowcase({
  baseRotY: -0.1,
  fitWidth: 5.7,
  pedestal: { color: CLAY.mint, r: 1.6, y: -1.5 },
  items: [
    {
      make: (kit) => kit.bell(),
      pos: [0, -1.2, 0.1],
      scale: 1.45,
      bob: 0,
      tick: (obj, t) => {
        // the knob dips every few seconds: ding!
        const k = obj.userData.knob
        const phase = t % 3.2
        k.position.y = 0.75 - (phase < 0.18 ? Math.sin((phase / 0.18) * Math.PI) * 0.06 : 0)
      },
    },
    { make: (kit) => kit.card({ color: CLAY.ocean }), pos: [-2.0, 0.9, 0.3], rot: [0.1, 0.6, -0.25], scale: 1.05, bob: 0.1, tumble: 0.25 },
    {
      make: (kit, { renderer }) => kit.receipt({ face: receiptTexture(renderer) }),
      pos: [1.75, 0.55, 0],
      rot: [0.05, -0.45, 0.12],
      scale: 1.15,
      bob: 0.1,
    },
    { make: (kit) => kit.star({ r: 0.3 }), pos: [-0.6, 1.55, 0.4], tumble: 0.7 },
    { make: (kit) => kit.star({ r: 0.24 }), pos: [0.3, 1.95, -0.2], tumble: 0.8 },
    { make: (kit) => kit.star({ r: 0.28 }), pos: [1.1, 1.5, 0.5], tumble: 0.6 },
    { make: (kit) => kit.coin(), pos: [-2.4, -0.7, 0.6], scale: 0.6, spin: 1, hideOnSmall: true },
  ],
})
