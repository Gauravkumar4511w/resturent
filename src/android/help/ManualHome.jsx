// /help/customer and /help/owner — intro, search, section cards (tap to open), every problem &
// fix, and the FAQ accordion.
import { useId, useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { goBack, navigate } from '../ui/nav.js'
import { AppBar, Card, ListItem, Screen, SectionTitle, Tile } from '../ui/kit.jsx'
import { cx } from '../ui/tints.js'
import { MANUAL_LIST } from './content/index.js'
import { manualPath, searchManual } from './search.js'
import { Faq, FixRow, HelpSearch, ManualResults, NoResults, ResultCount, Rich, RowCard, TopicRow } from './parts.jsx'
import { useHelpSearch } from './useHelpSearch.js'

// Which section cards are open, per manual — kept while the app runs so coming back from a
// topic shows the same cards open.
const OPEN = new Map()

function SectionCard({ manual, section, open, onToggle }) {
  const id = useId()
  const preview = section.topics.map((t) => t.title).join(' · ')
  return (
    <Card tint={open ? (section.tint ?? 'neutral') : 'neutral'} className="overflow-hidden">
      <h3 className="m-0">
        <button type="button" id={`${id}-h`} aria-expanded={open} aria-controls={`${id}-p`} onClick={onToggle} className="flex min-h-16 w-full cursor-pointer items-center gap-3 px-4 py-3 text-left">
          <Tile tint={section.tint ?? 'neutral'} emoji={section.emoji} />
          <span className="min-w-0 flex-1">
            <span className="block text-[16px] font-extrabold tracking-[-0.02em] text-ink-900">{section.title}</span>
            <span className={cx('mt-0.5 block text-[12.5px] leading-snug font-normal text-ink-500', !open && 'line-clamp-1')}>
              {section.topics.length} {section.topics.length === 1 ? 'topic' : 'topics'}
              {!open && ` · ${preview}`}
            </span>
          </span>
          <ChevronDown className={cx('size-5 shrink-0 text-ink-500 transition-transform', open && 'rotate-180')} aria-hidden="true" />
        </button>
      </h3>
      <div id={`${id}-p`} role="region" aria-labelledby={`${id}-h`} hidden={!open} className="border-t border-line/70 bg-white">
        <ul aria-label={`${section.title} topics`} className="divide-y divide-line/70">
          {section.topics.map((t) => (
            <TopicRow key={t.id} manualId={manual.id} topic={t} section={section} />
          ))}
        </ul>
      </div>
    </Card>
  )
}

export default function ManualHome({ manual, initialQuery = '' }) {
  const [q, setQ] = useHelpSearch(manualPath(manual.id), initialQuery)
  const [open, setOpen] = useState(() => OPEN.get(manual.id) ?? [])
  const searching = q.trim().length > 0
  const res = searching ? searchManual(manual, q) : null
  const other = MANUAL_LIST.find((m) => m.id !== manual.id)
  const [first, ...rest] = manual.short.split(' ')

  const toggle = (sectionId) => {
    const next = open.includes(sectionId) ? open.filter((x) => x !== sectionId) : [...open, sectionId]
    OPEN.set(manual.id, next)
    setOpen(next)
  }

  return (
    <>
      <AppBar large kicker={manual.audience} title={first} accent={rest.join(' ')} onBack={() => goBack('/help')} />
      <Screen className="pb-10">
        <p className="px-1 text-[14.5px] leading-relaxed text-ink-700">
          <Rich text={manual.intro} />
        </p>
        <div className="mt-4">
          <HelpSearch value={q} onChange={setQ} />
        </div>

        {searching ? (
          <>
            <ResultCount count={res.total} query={q} partial={res.partial} />
            {res.total ? <ManualResults manual={manual} results={res} headingLevel={2} /> : <NoResults query={q} onClear={() => setQ('')} />}
          </>
        ) : (
          <>
            <SectionTitle>What do you need help with?</SectionTitle>
            <div className="space-y-2.5">
              {manual.sections.map((sec) => (
                <SectionCard key={sec.id} manual={manual} section={sec} open={open.includes(sec.id)} onToggle={() => toggle(sec.id)} />
              ))}
            </div>

            <SectionTitle>Something not working?</SectionTitle>
            <RowCard label="Common problems">
              {manual.troubleshooting.map((f) => (
                <FixRow key={f.id} manualId={manual.id} fix={f} />
              ))}
            </RowCard>

            <SectionTitle>Questions people ask</SectionTitle>
            <Faq items={manual.faq} />

            {other && (
              <>
                <SectionTitle>Other manual</SectionTitle>
                <Card className="overflow-hidden">
                  <ListItem
                    onClick={() => navigate(manualPath(other.id))}
                    leading={<Tile tint={other.tint} emoji={other.emoji} size="sm" />}
                    title={other.audience}
                    subtitle={other.short}
                    trailing={<ChevronRight className="size-5 text-ink-400" aria-hidden="true" />}
                    className="min-h-14"
                  />
                </Card>
              </>
            )}
          </>
        )}
      </Screen>
    </>
  )
}
