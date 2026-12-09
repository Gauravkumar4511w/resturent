// AI menu scan — step 1: capture. Camera (opens the phone camera, also inside the APK WebView),
// gallery (several at once) or a drawn sample menu; up to 5 pages with rotate + remove.
import { useRef } from 'react'
import { Camera, FileImage, Images, Layers, Lightbulb, Maximize, RotateCw, ScanText, Sparkles, Sun, X } from 'lucide-react'
import { Button, Card, Pill, Screen, SectionTitle, Tile } from '../ui/kit.jsx'
import { MAX_PAGES } from './images.js'
import { BottomBar, StatusLine, StepHeading } from './parts.jsx'

const TIPS = [
  [Maximize, 'Lay the menu flat and fit the whole page in the frame.'],
  [Sun, 'Use bright, even light — avoid glare and shadows.'],
  [Layers, 'One page per photo. Add up to 5 pages in one scan.'],
]

function ThumbButton({ icon: Icon, label, onClick, className }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className={`absolute grid size-11 cursor-pointer place-items-center rounded-full bg-white/95 text-ink-800 shadow-clay ring-1 ring-line transition active:scale-95 ${className}`}>
      <Icon className="size-5" aria-hidden="true" />
    </button>
  )
}

function PageThumb({ page, index, onRemove, onRotate }) {
  const quarter = page.rotation % 180 !== 0
  return (
    <li className="relative">
      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-ink-900/[0.06] shadow-clay ring-1 ring-line">
        <img
          src={page.src}
          alt={`Page ${index + 1}${page.sample ? ', sample menu' : ''}${page.rotation ? `, turned ${page.rotation}°` : ''}`}
          className="absolute inset-0 h-full w-full object-contain transition-transform duration-300"
          style={{ transform: `rotate(${page.rotation}deg)${quarter ? ' scale(0.75)' : ''}` }}
        />
        <span className="absolute bottom-2 left-2 rounded-full bg-ink-900/75 px-2 py-0.5 text-[11.5px] font-bold text-white">Page {index + 1}</span>
        {page.sample && (
          <Pill tint="saffron" className="absolute top-2 left-2">
            Sample
          </Pill>
        )}
        <ThumbButton icon={X} label={`Remove page ${index + 1}`} onClick={() => onRemove(page.id)} className="top-1.5 right-1.5" />
        <ThumbButton icon={RotateCw} label={`Rotate page ${index + 1}`} onClick={() => onRotate(page.id)} className="right-1.5 bottom-1.5" />
      </div>
    </li>
  )
}

export default function CaptureStep({ pages, status, onAddFiles, onSample, onRemove, onRotate, onRead }) {
  const camera = useRef(null)
  const gallery = useRef(null)
  const full = pages.length >= MAX_PAGES
  const hasSample = pages.some((p) => p.sample)
  const pick = (e) => {
    if (e.target.files?.length) onAddFiles([...e.target.files])
    e.target.value = ''
  }

  return (
    <>
      <Screen padded={false} className="px-4 pt-4 pb-8">
        <Card tint="tomato" className="p-5">
          <div className="flex items-start gap-3">
            <Tile tint="tomato" icon={ScanText} />
            <div className="min-w-0">
              <StepHeading>
                Photograph your <em className="accent text-tomato-700">menu</em>
              </StepHeading>
              <p className="mt-1 text-[14px] leading-relaxed text-ink-700">AI reads every dish and price. You check them before anything goes live.</p>
            </div>
          </div>
          <StatusLine status={status} className="mt-4" />
        </Card>

        <div className="mt-5 grid gap-3">
          <Button size="lg" block icon={Camera} disabled={full} onClick={() => camera.current?.click()}>
            Take a photo
          </Button>
          <Button variant="light" block icon={Images} disabled={full} onClick={() => gallery.current?.click()}>
            Choose from gallery
          </Button>
          <Button variant="tonal" block icon={FileImage} disabled={full || hasSample} onClick={onSample}>
            Use a sample menu photo
          </Button>
        </div>
        <input ref={camera} type="file" accept="image/*" capture="environment" className="hidden" tabIndex={-1} aria-hidden="true" onChange={pick} />
        <input ref={gallery} type="file" accept="image/*" multiple className="hidden" tabIndex={-1} aria-hidden="true" onChange={pick} />
        {full && <p className="mt-2 text-center text-[12.5px] font-semibold text-ink-500">That’s the maximum of {MAX_PAGES} pages for one scan.</p>}

        <SectionTitle action={<span className="font-gmono text-[12px] font-semibold text-ink-500">{pages.length} / {MAX_PAGES}</span>}>Pages</SectionTitle>
        {pages.length === 0 ? (
          <div className="rounded-3xl border-2 border-dashed border-line-strong px-5 py-7 text-center">
            <p className="text-[14px] font-semibold text-ink-700">No pages yet</p>
            <p className="mt-1 text-[13px] leading-snug text-ink-500">Take a photo of each menu page, or try the sample menu first.</p>
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-3" aria-label="Menu pages">
            {pages.map((p, i) => (
              <PageThumb key={p.id} page={p} index={i} onRemove={onRemove} onRotate={onRotate} />
            ))}
          </ul>
        )}

        <Card className="mt-5 p-4">
          <h3 className="flex items-center gap-2 text-[15px] font-bold text-ink-900">
            <Lightbulb className="size-[18px] text-saffron-700" aria-hidden="true" />
            Tips for a good photo
          </h3>
          <ul className="mt-2.5 space-y-2">
            {TIPS.map(([Icon, text]) => (
              <li key={text} className="flex gap-2.5 text-[13.5px] leading-snug text-ink-700">
                <Icon className="mt-0.5 size-4 shrink-0 text-ink-500" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </Card>
      </Screen>
      <BottomBar>
        <Button size="lg" block icon={Sparkles} disabled={!pages.length} onClick={onRead}>
          {pages.length ? `Read ${pages.length} page${pages.length === 1 ? '' : 's'} with AI` : 'Add a page to start'}
        </Button>
      </BottomBar>
    </>
  )
}
