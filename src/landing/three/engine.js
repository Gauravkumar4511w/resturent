// Low-level three.js setup shared by every 3D scene on the landing page:
// a transparent renderer, a soft "studio" environment for the clay look,
// standard lights, and full disposal.

import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

export function createRenderer(canvas, { maxDpr = 2 } = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  // Neutral tone mapping keeps pastel clay colours true instead of washing them out.
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1
  renderer.setClearColor(0x000000, 0)
  return renderer
}

/** Soft studio reflections (what makes the clay read as 3D). */
export function addStudioEnvironment(renderer, scene, intensity = 0.9) {
  const pmrem = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const env = pmrem.fromScene(room, 0.04).texture
  scene.environment = env
  scene.environmentIntensity = intensity
  room.traverse?.((o) => {
    o.geometry?.dispose?.()
    if (o.material) [].concat(o.material).forEach((m) => m.dispose())
  })
  pmrem.dispose()
  return env
}

/** Warm key light + cool fill + hemisphere bounce, tuned for a light page. */
export function addStudioLights(scene, { key = 1.5, fill = 0.55, hemi = 1.05 } = {}) {
  const h = new THREE.HemisphereLight(0xfff8f0, 0xe6d6c2, hemi)
  const k = new THREE.DirectionalLight(0xfff3e6, key)
  k.position.set(3.5, 6, 5)
  const f = new THREE.DirectionalLight(0xe4efff, fill)
  f.position.set(-5, 2.5, 2)
  const r = new THREE.DirectionalLight(0xffe2d2, 0.45)
  r.position.set(0, 3, -6)
  scene.add(h, k, f, r)
  return { hemi: h, key: k, fill: f, rim: r }
}

/** Dispose every geometry, material and texture under `root`. */
export function disposeObject(root) {
  root.traverse((o) => {
    o.geometry?.dispose?.()
    const mats = o.material ? [].concat(o.material) : []
    mats.forEach((m) => {
      for (const key of Object.keys(m)) {
        const v = m[key]
        if (v && v.isTexture) v.dispose()
      }
      m.dispose()
    })
  })
}

export const isSmallScreen = () => typeof window !== 'undefined' && window.matchMedia?.('(max-width: 640px)').matches

let webglSupport

/** One-time WebGL probe; the probe's context is released straight away so it never counts against the browser's limit. */
export function webglAvailable() {
  if (webglSupport !== undefined) return webglSupport
  try {
    const c = document.createElement('canvas')
    const gl = window.WebGLRenderingContext ? c.getContext('webgl2') || c.getContext('webgl') : null
    webglSupport = !!gl
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    webglSupport = false
  }
  return webglSupport
}
