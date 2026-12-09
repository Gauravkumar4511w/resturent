import { lazy, Suspense, useEffect, useRef, useState } from 'react'

// three.js stays out of the main bundle: the canvas component and each scene
// module are fetched only when the box comes within about a viewport of the
// screen, so text and demos render (and download) first.
const ThreeCanvas = lazy(() => import('../three/ThreeCanvas.jsx'))

/**
 * Lazy WebGL scene.
 *
 *   const loadBell = () => import('./bellScene.js').then((m) => m.buildBellScene)   // module level!
 *   <Scene3D load={loadBell} className="h-[360px]" camera={{ fov: 30, position: [0, 1.4, 9], lookAt: [0, 0, 0] }} />
 *
 * Props are passed to ThreeCanvas (camera, pointer 'window' | 'element' | 'none', env, maxDpr…).
 * `fallback` renders when WebGL is unavailable (keep it decorative). Always aria-hidden.
 */
export default function Scene3D({ load, className = '', fallback = null, ...props }) {
  const holderRef = useRef(null)
  const [near, setNear] = useState(false)
  const [build, setBuild] = useState(null)

  useEffect(() => {
    if (near) return
    const el = holderRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setNear(true)
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true)
          io.disconnect()
        }
      },
      { rootMargin: '100% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [near])

  useEffect(() => {
    if (!near) return
    let live = true
    load()
      .then((b) => live && setBuild(() => b))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [near, load])

  const placeholder = <div ref={holderRef} aria-hidden="true" className={className} />
  if (!build) return placeholder
  return (
    <Suspense fallback={placeholder}>
      <ThreeCanvas build={build} className={className} fallback={fallback} {...props} />
    </Suspense>
  )
}
