// AI menu scan — the owner's flow at #/o/menu/scan (rendered by the owner app, no bottom nav).
//
//   capture → reading → review → publish → "dishes are live"
//
// A new scan lives in component state until the AI answers; then the URL becomes
// #/o/menu/scan?scan=SC2 and review / success render from the store, so a scan can be resumed
// from the history (or after a reload) at any time.
import { useCallback, useEffect, useRef, useState } from 'react'
import { ScanText, Trash2 } from 'lucide-react'
import { Button, EmptyState, Screen } from '../ui/kit.jsx'
import { navigate, useRoute } from '../ui/nav.js'
import { toast } from '../ui/toast.js'
import { haptic } from '../ui/hooks.js'
import { getState, useStore } from '../store/store.js'
import { createScan, deleteScan, failScan, finishScan } from '../store/actions.js'
import { ScanError, requestScan } from './api.js'
import { MAX_PAGES, compressPage, loadImage, makeThumb, pageFromDataUrl, pageFromFile, releasePage } from './images.js'
import { drawSampleMenu } from './sampleCanvas.js'
import { restartScan } from './scanStore.js'
import { useScannerStatus } from './status.js'
import { ScanBar } from './parts.jsx'
import CaptureStep from './CaptureStep.jsx'
import ReadingStep from './ReadingStep.jsx'
import ReviewStep from './ReviewStep.jsx'
import { DoneView, ProblemPanel } from './Outcome.jsx'

export default function ScanFlow() {
  const { query } = useRoute()
  return query.scan ? <ResumeScan key={query.scan} id={query.scan} /> : <NewScan />
}

function NewScan() {
  const { status } = useScannerStatus()
  const [pages, setPages] = useState([])
  const [phase, setPhase] = useState('capture') // capture | reading | error
  const [finished, setFinished] = useState(false)
  const [error, setError] = useState(null)
  const scanId = useRef(null)
  const ctrl = useRef(null)
  const pagesRef = useRef(pages)

  useEffect(() => {
    pagesRef.current = pages
  }, [pages])
  useEffect(
    () => () => {
      ctrl.current?.abort()
      pagesRef.current.forEach(releasePage)
    },
    [],
  )

  const addFiles = (files) => {
    const photos = files.filter((f) => !f.type || f.type.startsWith('image/'))
    if (photos.length < files.length) toast('Only photos can be scanned.', { tone: 'error' })
    const room = MAX_PAGES - pages.length
    if (photos.length > room) toast(`Up to ${MAX_PAGES} pages per scan — ${photos.length - room} not added.`)
    const added = photos.slice(0, Math.max(0, room)).map(pageFromFile)
    if (!added.length) return
    haptic(10)
    setPages((cur) => [...cur, ...added])
    // Drop anything this phone can't open (e.g. some HEIC photos).
    for (const p of added) {
      loadImage(p.src).catch(() => {
        releasePage(p)
        setPages((cur) => cur.filter((x) => x.id !== p.id))
        toast(`“${p.name}” couldn’t be opened. Try a JPEG or PNG photo.`, { tone: 'error' })
      })
    }
  }

  const addSample = () => {
    if (pages.length >= MAX_PAGES) return
    try {
      const page = pageFromDataUrl(drawSampleMenu(), { name: 'Sample menu', sample: true })
      setPages((cur) => [...cur, page])
      toast('Sample menu photo added')
    } catch {
      toast('Couldn’t draw the sample menu on this phone.', { tone: 'error' })
    }
  }

  const rotate = (id) => setPages((cur) => cur.map((p) => (p.id === id ? { ...p, rotation: (p.rotation + 90) % 360 } : p)))
  const remove = (id) => {
    releasePage(pages.find((p) => p.id === id))
    setPages((cur) => cur.filter((p) => p.id !== id))
  }

  const read = async () => {
    if (!pages.length) return
    ctrl.current?.abort()
    const c = new AbortController()
    ctrl.current = c
    setPhase('reading')
    setFinished(false)
    setError(null)
    let id = scanId.current
    try {
      const [images, thumb] = await Promise.all([Promise.all(pages.map(compressPage)), makeThumb(pages[0]).catch(() => null)])
      if (c.signal.aborted) return
      if (!id || restartScan(id, { pages: pages.length, thumb }) === false) {
        id = createScan({ pages: pages.length, thumb })
        scanId.current = id
      }
      const result = await requestScan({ images, sample: pages.some((p) => p.sample), categories: getState().menu.categories }, { signal: c.signal })
      if (c.signal.aborted) return
      finishScan(id, result)
      setFinished(true)
    } catch (err) {
      if (c.signal.aborted || err?.name === 'AbortError') return
      const e = err instanceof ScanError ? err : new ScanError('photo', err?.message || 'The photos couldn’t be prepared. Try taking them again.')
      if (id) failScan(id, e.message)
      setError(e)
      setPhase('error')
    }
  }

  const cancel = () => {
    ctrl.current?.abort()
    if (scanId.current) deleteScan(scanId.current)
    scanId.current = null
    setPhase('capture')
  }

  const toReview = useCallback(() => {
    haptic(20)
    navigate(`/o/menu/scan?scan=${scanId.current}`, { replace: true })
  }, [])

  if (phase === 'reading') {
    return (
      <>
        <ScanBar title="Reading" history={false} />
        <ReadingStep pages={pages} finished={finished} onDone={toReview} onCancel={cancel} />
      </>
    )
  }
  if (phase === 'error' && error) {
    return (
      <>
        <ScanBar />
        <ProblemPanel kind={error.kind} message={error.message} onRetry={read} onChangePhotos={() => setPhase('capture')} />
      </>
    )
  }
  return (
    <>
      <ScanBar />
      <CaptureStep pages={pages} status={status} onAddFiles={addFiles} onSample={addSample} onRemove={remove} onRotate={rotate} onRead={read} />
    </>
  )
}

function ResumeScan({ id }) {
  const scan = useStore((s) => s.menuScans.find((x) => x.id === id) ?? null)
  const again = (
    <Button variant="light" block icon={ScanText} onClick={() => navigate('/o/menu/scan', { replace: true })}>
      Scan again
    </Button>
  )

  if (!scan) {
    return (
      <>
        <ScanBar />
        <Screen>
          <EmptyState emoji="🔎" title="Scan not found" body="It may have been deleted. Only the 12 most recent scans are kept." action={<Button onClick={() => navigate('/o/menu/scan', { replace: true })}>Scan a menu</Button>} />
        </Screen>
      </>
    )
  }
  if (scan.status === 'review') {
    return (
      <>
        <ScanBar title="Review" accent="dishes" />
        <ReviewStep key={scan.id} scan={scan} />
      </>
    )
  }
  if (scan.status === 'published') {
    return (
      <>
        <ScanBar title="Menu" accent="updated" />
        <DoneView scan={scan} />
      </>
    )
  }
  if (scan.status === 'failed') {
    return (
      <>
        <ScanBar />
        <ProblemPanel kind="server" title="This scan didn’t work" message={scan.error || 'The AI couldn’t read this menu.'} extra={again} />
      </>
    )
  }
  return (
    <>
      <ScanBar />
      <ProblemPanel
        kind="stale"
        message="It’s still being read on another phone, or the app closed before it finished. If nothing changes, scan the page again."
        extra={
          <>
            {again}
            <Button
              variant="danger"
              block
              icon={Trash2}
              onClick={() => {
                deleteScan(scan.id)
                navigate('/o/menu/scans', { replace: true })
              }}
            >
              Delete this scan
            </Button>
          </>
        }
      />
    </>
  )
}
