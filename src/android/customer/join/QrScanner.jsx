// Live camera QR scanner for the table code (headline feature #1).
// Uses getUserMedia (back camera) + the built-in BarcodeDetector when both exist; the camera is
// stopped as soon as a table is found, when the diner taps Stop, and on unmount.
// Where scanning can't work (no BarcodeDetector, camera blocked, preview iframe) it explains why —
// the typed code and table grid below it always work.

import { useCallback, useEffect, useRef, useState } from 'react'
import { Camera, CameraOff, Loader2, QrCode, RefreshCw, ScanLine } from 'lucide-react'
import { haptic } from '../../ui/hooks.js'
import { Button, Card, Tile } from '../../ui/kit.jsx'
import { scannerSupport } from './scanSupport.js'

const MESSAGES = {
  unsupported: 'This browser can’t read QR codes. Type your table code or pick your table below — it works just the same.',
  frame: 'The camera isn’t available inside this preview. Type your table code or pick your table below.',
  denied: 'Camera access was blocked. You can allow it in your browser settings, or type your table code below.',
  error: 'We couldn’t open the camera (it may be busy in another app). Type your table code or pick your table below.',
}

/** onCode(text) → true when the code was a real table (scanning then stops). */
export default function QrScanner({ onCode }) {
  const support = scannerSupport()
  const [state, setState] = useState(support === 'ok' ? 'idle' : support)
  const [hint, setHint] = useState('')
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const detectorRef = useRef(null)
  const alive = useRef(true)
  const onCodeRef = useRef(onCode)
  useEffect(() => {
    onCodeRef.current = onCode
  }, [onCode])

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }, [])

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      stopCamera()
    }
  }, [stopCamera])

  async function start() {
    setHint('')
    try {
      detectorRef.current = new window.BarcodeDetector({ formats: ['qr_code'] })
    } catch {
      setState('unsupported')
      return
    }
    setState('starting')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      if (!alive.current) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      streamRef.current = stream
      setState('live')
    } catch (e) {
      if (!alive.current) return
      const blocked = e?.name === 'NotAllowedError' || e?.name === 'SecurityError'
      setState(blocked ? (window.self !== window.top ? 'frame' : 'denied') : 'error')
    }
  }

  function stop() {
    stopCamera()
    setState('idle')
  }

  // While live: show the stream and look for a QR code a few times a second.
  useEffect(() => {
    if (state !== 'live') return
    const video = videoRef.current
    if (!video || !streamRef.current) return
    video.srcObject = streamRef.current
    video.play().catch(() => {})
    const detector = detectorRef.current
    if (!detector) return
    let running = true
    let timer = null
    let lastBad = ''
    const loop = async () => {
      if (!running) return
      try {
        if (video.readyState >= 2) {
          const codes = await detector.detect(video)
          for (const code of codes) {
            if (!running) return
            if (onCodeRef.current(code.rawValue)) {
              running = false
              haptic(30)
              stopCamera()
              return
            }
            if (code.rawValue !== lastBad) {
              lastBad = code.rawValue
              setHint('That QR code isn’t one of our tables. Try the code on your table’s stand.')
            }
          }
        }
      } catch {
        /* frame not ready yet */
      }
      if (running) timer = setTimeout(loop, 220)
    }
    loop()
    return () => {
      running = false
      clearTimeout(timer)
    }
  }, [state, stopCamera])

  if (state === 'live' || state === 'starting') {
    return (
      <Card className="overflow-hidden p-0">
        <div className="relative aspect-square w-full overflow-hidden rounded-3xl bg-ink-900">
          <video ref={videoRef} className="absolute inset-0 size-full object-cover" playsInline muted aria-label="Camera viewfinder" />
          {state === 'starting' && (
            <div className="absolute inset-0 grid place-items-center text-white">
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="size-7 animate-spin" aria-hidden="true" />
                <p className="text-[14px] font-semibold">Opening the camera…</p>
              </div>
            </div>
          )}
          <div className="pointer-events-none absolute inset-[16%] rounded-[28px] border-[3px] border-white/90 shadow-[0_0_0_999px_rgb(29_25_21/0.45)]" aria-hidden="true">
            <ScanLine className="absolute top-1/2 left-1/2 size-16 -translate-x-1/2 -translate-y-1/2 text-white/70" />
          </div>
          <p className="absolute inset-x-4 top-4 text-center text-[14px] font-bold text-white drop-shadow">Point at the QR code on your table</p>
          <div className="absolute inset-x-4 bottom-4 flex flex-col items-center gap-2">
            <p aria-live="polite" className={hint ? 'rounded-xl bg-white/95 px-3 py-2 text-center text-[13px] font-semibold text-tomato-700' : 'sr-only'}>
              {hint || (state === 'live' ? 'Camera is on. Looking for a table QR code.' : '')}
            </p>
            <Button variant="light" size="sm" icon={CameraOff} onClick={stop}>
              Stop camera
            </Button>
          </div>
        </div>
      </Card>
    )
  }

  const problem = MESSAGES[state]
  return (
    <Card tint="tomato" className="p-5">
      <div className="flex items-start gap-4">
        <Tile tint="tomato" icon={QrCode} size="lg" />
        <div className="min-w-0 flex-1">
          <h2 className="text-[18px] leading-tight font-extrabold tracking-[-0.02em] text-ink-900">Scan the QR code on your table</h2>
          <p className="mt-1 text-[13.5px] leading-snug text-ink-700">The menu opens straight away — no app store, no sign-up.</p>
        </div>
      </div>
      {problem ? (
        <div className="mt-4 rounded-2xl bg-white/85 p-3.5 ring-1 ring-tomato-200" role="status">
          <p className="text-[13.5px] leading-snug font-semibold text-ink-800">{problem}</p>
          {(state === 'denied' || state === 'error') && (
            <Button variant="ghost" icon={RefreshCw} className="mt-1 -ml-3" onClick={start}>
              Try the camera again
            </Button>
          )}
        </div>
      ) : (
        <Button block size="lg" icon={Camera} className="mt-4" onClick={start}>
          Scan with camera
        </Button>
      )}
    </Card>
  )
}
