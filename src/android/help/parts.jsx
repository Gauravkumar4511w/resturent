// Building blocks for the Help center: rich text (**bold** labels), the search field, result
// lists, topic / fix rows, numbered steps and the FAQ accordion. Kit components only.
import { useId, useState } from 'react'
import { ChevronDown, ChevronRight, Search, Wrench, X } from 'lucide-react'
import { Button, Card, EmptyState, IconButton, ListItem, Pill, TextField, Tile } from '../ui/kit.jsx'
import { navigate } from '../ui/nav.js'
import { cx } from '../ui/tints.js'
import { fixPath, resultCountText, richRuns, topicPath } from './search.js'

/** Text with **bold** runs rendered as <strong> (exact button / screen labels). */
export function Rich({ text }) {
  return richRuns(text).map((r, i) =>
    r.bold ? (
      <strong key={i} className="font-bold text-ink-900">
        {r.text}
      </strong>
    ) : (
      <span key={i}>{r.text}</span>
    ),
  )
}

/** Labelled search field with a clear button. */
export function HelpSearch({ value, onChange, label = 'Search this manual', placeholder = 'e.g. split the bill, QR code, sold out' }) {
  return (
    <div className="relative">
      <TextField
        type="search"
        label={label}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        prefix={<Search className="size-4" aria-hidden="true" />}
        enterKeyHint="search"
        autoComplete="off"
        inputClassName="pr-9 [&::-webkit-search-cancel-button]:hidden"
        maxLength={80}
      />
      {value && <IconButton icon={X} label="Clear search" onClick={() => onChange('')} className="absolute right-1 bottom-[5px]" />}
    </div>
  )
}

/** A topic as a tappable row. */
export function TopicRow({ manualId, topic, section, subtitle, showSection = false }) {
  return (
    <li>
      <ListItem
        onClick={() => navigate(topicPath(manualId, topic.id))}
        leading={showSection && section ? <Tile tint={section.tint ?? 'neutral'} emoji={section.emoji} size="sm" /> : null}
        title={<span className="whitespace-normal">{topic.title}</span>}
        subtitle={
          subtitle !== undefined ? (
            subtitle && <Rich text={subtitle} />
          ) : (
            <>
              {showSection && section && <span className="font-semibold text-ink-700">{section.title} · </span>}
              <Rich text={topic.summary} />
            </>
          )
        }
        trailing={<ChevronRight className="size-5 text-ink-400" aria-hidden="true" />}
        className="min-h-14"
      />
    </li>
  )
}

/** A troubleshooting entry as a tappable row. */
export function FixRow({ manualId, fix, subtitle }) {
  return (
    <li>
      <ListItem
        onClick={() => navigate(fixPath(manualId, fix.id))}
        leading={<Tile tint="tomato" icon={Wrench} size="sm" />}
        title={<span className="whitespace-normal">{fix.problem}</span>}
        subtitle={subtitle ? <Rich text={subtitle} /> : null}
        trailing={<ChevronRight className="size-5 text-ink-400" aria-hidden="true" />}
        className="min-h-14"
      />
    </li>
  )
}

/** A white clay card holding a divided list of rows. */
export function RowCard({ label, children, className = '' }) {
  return (
    <Card className={cx('overflow-hidden', className)}>
      <ul aria-label={label} className="divide-y divide-line/70">
        {children}
      </ul>
    </Card>
  )
}

/** Numbered steps. */
export function Steps({ steps, label = 'Steps' }) {
  return (
    <ol aria-label={label} className="space-y-3">
      {steps.map((st, i) => (
        <li key={i} className="flex gap-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-linear-to-b from-tomato-500 to-tomato-700 font-gmono text-[14px] font-bold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_2px_0_var(--color-tomato-800)]" aria-hidden="true">
            {i + 1}
          </span>
          <p className="min-w-0 flex-1 pt-1 text-[15px] leading-relaxed text-ink-800">
            <span className="sr-only">Step {i + 1}: </span>
            <Rich text={st} />
          </p>
        </li>
      ))}
    </ol>
  )
}

/** One FAQ question that opens and closes (accordion). */
export function FaqItem({ item, defaultOpen = false, headingLevel = 3 }) {
  const [open, setOpen] = useState(defaultOpen)
  const id = useId()
  const H = headingLevel === 4 ? 'h4' : 'h3'
  return (
    <li>
      <H className="m-0">
        <button
          type="button"
          id={`${id}-q`}
          aria-expanded={open}
          aria-controls={`${id}-a`}
          onClick={() => setOpen((v) => !v)}
          className="flex min-h-14 w-full cursor-pointer items-center gap-3 px-4 py-3 text-left text-[15px] font-semibold text-ink-900 transition hover:bg-canvas-2/70"
        >
          <span className="min-w-0 flex-1">
            <Rich text={item.q} />
          </span>
          <ChevronDown className={cx('size-5 shrink-0 text-ink-500 transition-transform', open && 'rotate-180')} aria-hidden="true" />
        </button>
      </H>
      <div id={`${id}-a`} role="region" aria-labelledby={`${id}-q`} hidden={!open} className="px-4 pb-4 text-[14.5px] leading-relaxed text-ink-700">
        <Rich text={item.a} />
      </div>
    </li>
  )
}

/** The FAQ accordion. */
export function Faq({ items, label = 'Questions people ask', headingLevel = 3 }) {
  return (
    <Card className="overflow-hidden">
      <ul aria-label={label} className="divide-y divide-line/70">
        {items.map((item) => (
          <FaqItem key={item.q} item={item} headingLevel={headingLevel} />
        ))}
      </ul>
    </Card>
  )
}

/** "12 results for “pay”", announced politely as it changes. */
export function ResultCount({ count, query, partial = false }) {
  return (
    <p className="mt-3 px-1 text-[13px] font-semibold text-ink-500" role="status" aria-live="polite">
      {resultCountText(count, query)}
      {partial && count > 0 ? ' — no exact match, showing close ones' : ''}
    </p>
  )
}

/** Results of searchManual() for one manual: topics, fixes and FAQ. */
export function ManualResults({ manual, results, headingLevel = 2, showSection = true }) {
  const H = headingLevel === 3 ? 'h3' : 'h2'
  const title = (text, count) => (
    <div className="mt-5 mb-2 flex items-center gap-2 px-1">
      <H className="text-[13px] font-bold tracking-[0.06em] text-ink-500 uppercase">{text}</H>
      <Pill tint="neutral">{count}</Pill>
    </div>
  )
  return (
    <>
      {results.topics.length > 0 && (
        <section>
          {title('How-to topics', results.topics.length)}
          <RowCard label="Matching topics">
            {results.topics.map((r) => (
              <TopicRow key={r.topic.id} manualId={manual.id} topic={r.topic} section={r.section} showSection={showSection} subtitle={r.snippet} />
            ))}
          </RowCard>
        </section>
      )}
      {results.fixes.length > 0 && (
        <section>
          {title('Problems & fixes', results.fixes.length)}
          <RowCard label="Matching problems">
            {results.fixes.map((r) => (
              <FixRow key={r.fix.id} manualId={manual.id} fix={r.fix} subtitle={r.snippet} />
            ))}
          </RowCard>
        </section>
      )}
      {results.faq.length > 0 && (
        <section>
          {title('Questions', results.faq.length)}
          <Faq items={results.faq.map((r) => r.item)} label="Matching questions" headingLevel={headingLevel === 3 ? 4 : 3} />
        </section>
      )}
    </>
  )
}

/** Nothing matched the search. */
export function NoResults({ query, onClear }) {
  return (
    <EmptyState
      emoji="🔍"
      title="Nothing found"
      body={`We couldn’t find “${String(query).trim()}”. Try one simple word, like “pay”, “waiter”, “menu” or “game”.`}
      action={
        <Button variant="light" onClick={onClear}>
          Clear search
        </Button>
      }
    />
  )
}

/** Sub-heading (h3) styled like the kit's SectionTitle, for pages whose h2 is the topic title. */
export function SubHeading({ children, id }) {
  return (
    <h3 id={id} className="mt-6 mb-2.5 px-1 text-[13px] font-bold tracking-[0.06em] text-ink-500 uppercase">
      {children}
    </h3>
  )
}

/** "Still stuck?" card shown under topics and fixes. */
export function StillStuck({ manual, children }) {
  const id = useId()
  return (
    <section aria-labelledby={id}>
      <SubHeading id={id}>Still stuck?</SubHeading>
      <Card tint="saffron" className="p-4">
        <p className="text-[14.5px] leading-relaxed text-ink-800">
          <Rich text={manual.stillStuck} />
        </p>
        {children}
      </Card>
    </section>
  )
}
