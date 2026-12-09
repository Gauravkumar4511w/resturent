import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { prefersReducedMotion } from '../../lib/motion.js'
import { addStudioEnvironment, addStudioLights, createRenderer, disposeObject, isSmallScreen, webglAvailable } from './engine.js'

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

/**
 * A decorative WebGL scene. The canvas is created lazily (when the box comes
 * within ~300px of the viewport), renders only while visible, pauses in hidden
 * tabs, renders still frames under prefers-reduced-motion, and is torn down —
 * freeing its WebGL context — once it is more than ~2 viewports away (it is
 * rebuilt by calling `build` again when it comes back). A lost context is
 * rebuilt once; if WebGL can't be created the `fallback` is shown.
 *
 *   <ThreeCanvas build={buildMyScene} camera={{ fov: 30, position: [0, 1, 9] }} className="h-[480px]" />
 *
 * `build(ctx)` must be a stable (module-level) function and must be able to run more than
 * once (always build from current state). It receives
 *   { THREE, scene, camera, renderer, canvas, wrap, reduced, small, invalidate, pick }
 * adds its meshes to `scene`, and returns optional hooks:
 *   update(state)   – every frame. state = { t, dt, pointer:{x,y} (-1..1, eased), scroll (0..1 through the viewport),
 *                     reduced, small, width, height }
 *   resize(w, h, state)
 *   dispose()       – extra cleanup (geometries/materials/textures in `scene` are disposed for you)
 * `pick(clientX, clientY, objects)` raycasts into the scene (for clickable 3D objects).
 * `invalidate()` re-renders one frame (useful in reduced-motion mode after a change).
 *
 * The wrapper is aria-hidden: always put the meaning in real HTML next to it.
 */
export default function ThreeCanvas({
  build,
  camera: cam = {},
  pointer = 'window',
  env = 0.9,
  lights = true,
  maxDpr = 2,
  className = '',
  canvasClassName = '',
  fallback = null,
  children,
}) {
  const wrapRef = useRef(null)
  const [failed, setFailed] = useState(() => typeof window !== 'undefined' && !webglAvailable())
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (failed) return
    const wrap = wrapRef.current
    if (!wrap) return
    const reduced = prefersReducedMotion()
    let disposed = false
    let started = false
    let visible = false
    let raf = 0
    let last = 0
    let losses = 0
    let renderer, scene, camera, api, canvas
    const timers = new Set()

    const target = { x: 0, y: 0 }
    const ptr = { x: 0, y: 0 }
    const state = { t: 0, dt: 0, pointer: ptr, scroll: 0, reduced, small: isSmallScreen(), width: 0, height: 0 }

    const later = (fn, ms) => {
      const id = setTimeout(() => {
        timers.delete(id)
        fn()
      }, ms)
      timers.add(id)
    }
    const scrollProgress = () => {
      const r = wrap.getBoundingClientRect()
      const vh = window.innerHeight || 1
      return clamp((vh - r.top) / (vh + r.height), 0, 1)
    }
    const renderOnce = () => {
      if (!started) return
      state.scroll = scrollProgress()
      api?.update?.(state)
      renderer.render(scene, camera)
    }
    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
      last = now
      state.t += dt
      state.dt = dt
      const k = 1 - Math.exp(-dt * 3.5)
      ptr.x += (target.x - ptr.x) * k
      ptr.y += (target.y - ptr.y) * k
      state.scroll = scrollProgress()
      api?.update?.(state)
      renderer.render(scene, camera)
    }
    const play = () => {
      if (reduced || raf || !started || document.hidden || !visible) return
      last = 0
      raf = requestAnimationFrame(loop)
    }
    const pause = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }
    const resize = () => {
      if (!started) return
      const w = wrap.clientWidth
      const h = wrap.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      state.width = w
      state.height = h
      state.small = isSmallScreen()
      api?.resize?.(w, h, state)
      if (!raf) renderOnce()
    }

    const ray = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    const pick = (clientX, clientY, objects) => {
      if (!started) return null
      const r = canvas.getBoundingClientRect()
      ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1)
      ray.setFromCamera(ndc, camera)
      return ray.intersectObjects(objects, true)[0] ?? null
    }

    const teardown = ({ lost = false } = {}) => {
      if (!started) return
      pause()
      started = false
      try {
        api?.dispose?.()
        disposeObject(scene)
        scene.environment?.dispose?.()
        renderer.dispose()
        if (!lost) renderer.forceContextLoss?.()
      } catch {
        /* the context may already be gone */
      }
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.remove()
      renderer = scene = camera = api = canvas = null
      state.t = 0
      if (!disposed) setReady(false)
    }

    function onLost(e) {
      e.preventDefault()
      teardown({ lost: true })
      losses += 1
      // Rebuild once (e.g. the GPU reset); a second loss means WebGL isn't usable here.
      if (losses > 1) setFailed(true)
      else later(() => visible && init(), 600)
    }

    function init() {
      if (started || disposed) return
      canvas = document.createElement('canvas')
      canvas.className = `block size-full ${canvasClassName}`
      try {
        renderer = createRenderer(canvas, { maxDpr })
      } catch {
        canvas = null
        setFailed(true)
        return
      }
      canvas.addEventListener('webglcontextlost', onLost)
      wrap.prepend(canvas)
      started = true
      scene = new THREE.Scene()
      camera = new THREE.PerspectiveCamera(cam.fov ?? 32, 1, 0.1, 100)
      camera.position.set(...(cam.position ?? [0, 0.6, 9]))
      camera.lookAt(...(cam.lookAt ?? [0, 0, 0]))
      if (env) addStudioEnvironment(renderer, scene, env)
      if (lights) addStudioLights(scene)
      api =
        build({
          THREE,
          scene,
          camera,
          renderer,
          canvas,
          wrap,
          reduced,
          small: state.small,
          pick,
          invalidate: () => {
            if (!raf) renderOnce()
          },
        }) || {}
      resize()
      play()
      setReady(true)
      // Canvas textures redraw once web fonts arrive; still frames need a fresh render for that.
      if (reduced) {
        later(renderOnce, 300)
        later(renderOnce, 1500)
        document.fonts?.ready?.then(() => later(renderOnce, 100))
      }
    }

    const onPointer = (e) => {
      if (pointer === 'window') {
        target.x = (e.clientX / window.innerWidth) * 2 - 1
        target.y = -((e.clientY / window.innerHeight) * 2 - 1)
      } else {
        const r = wrap.getBoundingClientRect()
        target.x = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1)
        target.y = clamp(-(((e.clientY - r.top) / r.height) * 2 - 1), -1, 1)
      }
    }
    const onLeave = () => {
      target.x = 0
      target.y = 0
    }
    const onVisibility = () => (document.hidden ? pause() : play())

    // Near: build + animate. Far (beyond ~2 viewports): free the WebGL context.
    const near = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible) {
          init()
          play()
        } else pause()
      },
      { rootMargin: '300px 0px' },
    )
    const far = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) teardown()
      },
      { rootMargin: '200% 0px' },
    )
    near.observe(wrap)
    far.observe(wrap)
    const ro = new ResizeObserver(resize)
    ro.observe(wrap)
    document.addEventListener('visibilitychange', onVisibility)
    const pointerTarget = pointer === 'window' ? window : pointer === 'element' ? wrap : null
    pointerTarget?.addEventListener('pointermove', onPointer, { passive: true })
    if (pointer === 'element') wrap.addEventListener('pointerleave', onLeave)

    return () => {
      disposed = true
      timers.forEach(clearTimeout)
      near.disconnect()
      far.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      pointerTarget?.removeEventListener('pointermove', onPointer)
      wrap.removeEventListener('pointerleave', onLeave)
      teardown()
    }
    // build/camera are module-level constants in every caller; re-running on identity changes would rebuild the scene.
  }, [build, failed]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={`[&>canvas]:transition-opacity [&>canvas]:duration-700 ${ready ? '[&>canvas]:opacity-100' : '[&>canvas]:opacity-0'} ${className}`}
    >
      {failed ? fallback : null}
      {children}
    </div>
  )
}
