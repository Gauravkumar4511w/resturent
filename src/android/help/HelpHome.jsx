// /help — pick a manual ("For diners" / "For restaurant owners") or search both at once.
import { ChevronRight } from 'lucide-react'
import { useDevice } from '../device.js'
import { goBack, navigate } from '../ui/nav.js'
import { AppBar, Card, Pill, Screen, SectionTitle, Tile } from '../ui/kit.jsx'
import { MANUAL_LIST } from './content/index.js'
import { appHomeFor, countTopics, manualPath, searchManual } from './search.js'
import { HelpSearch, ManualResults, NoResults, ResultCount } from './parts.jsx'
import { useHelpSearch } from './useHelpSearch.js'

const BLURB = {
  customer: 'Scan the table QR, order, track your food, play games, call a waiter, rewards and paying.',
  owner: 'Orders & kitchen, tables, payments, the menu and AI menu scan, QR codes, games and settings.',
}

function ManualCard({ manual, mine }) {
  return (
    <Card onClick={() => navigate(manualPath(manual.id))} tint={mine ? manual.tint : 'neutral'} className="p-5" aria-label={`${manual.audience}${mine ? ' (your manual)' : ''}: ${BLURB[manual.id]}`}>
      <span className="flex items-start gap-4">
        <Tile tint={manual.tint} emoji={manual.emoji} size="lg" />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-[18px] font-extrabold tracking-[-0.02em] text-ink-900">{manual.audience}</span>
            {mine && <Pill tint={manual.tint}>Your manual</Pill>}
          </span>
          <span className="mt-1 block text-[13.5px] leading-snug text-ink-700">{BLURB[manual.id]}</span>
          <span className="mt-2 block text-[12.5px] font-semibold text-ink-500">
            {countTopics(manual)} how-to topics · {manual.troubleshooting.length} fixes · {manual.faq.length} questions
          </span>
        </span>
        <ChevronRight className="mt-1 size-5 shrink-0 text-ink-500" aria-hidden="true" />
      </span>
    </Card>
  )
}

export default function HelpHome({ initialQuery = '' }) {
  const { role } = useDevice()
  const [q, setQ] = useHelpSearch('/help', initialQuery)
  const searching = q.trim().length > 0
  const results = searching ? MANUAL_LIST.map((m) => ({ manual: m, res: searchManual(m, q) })) : []
  const total = results.reduce((n, r) => n + r.res.total, 0)
  const partial = results.some((r) => r.res.partial)
  // The phone's own manual first.
  const ordered = [...MANUAL_LIST].sort((a, b) => Number(b.id === role) - Number(a.id === role))

  return (
    <>
      <AppBar large kicker="EmberTable" title="Help &" accent="manuals" onBack={() => goBack(appHomeFor(role))} />
      <Screen className="pb-10">
        <p className="px-1 text-[14.5px] leading-relaxed text-ink-700">Step-by-step guides for every screen, with fixes for common problems. Pick a manual, or search both.</p>
        <div className="mt-4">
          <HelpSearch value={q} onChange={setQ} label="Search both manuals" placeholder="e.g. pay, QR code, waiter, AI scan" />
        </div>

        {searching ? (
          <>
            <ResultCount count={total} query={q} partial={partial} />
            {total === 0 ? (
              <NoResults query={q} onClear={() => setQ('')} />
            ) : (
              ordered.map((m) => {
                const res = results.find((r) => r.manual.id === m.id).res
                if (!res.total) return null
                return (
                  <section key={m.id} aria-labelledby={`results-${m.id}`} className="mt-4">
                    <h2 id={`results-${m.id}`} className="flex items-center gap-2 px-1 text-[17px] font-extrabold tracking-[-0.02em] text-ink-900">
                      <span aria-hidden="true">{m.emoji}</span> {m.audience}
                    </h2>
                    <ManualResults manual={m} results={res} headingLevel={3} />
                  </section>
                )
              })
            )}
          </>
        ) : (
          <>
            <SectionTitle>Choose a manual</SectionTitle>
            <div className="space-y-3">
              {ordered.map((m) => (
                <ManualCard key={m.id} manual={m} mine={m.id === role} />
              ))}
            </div>
            <p className="mt-6 px-1 text-center text-[12.5px] text-ink-500">Tip: the round ? button at the top of the app opens the right manual for the screen you’re on.</p>
          </>
        )}
      </Screen>
    </>
  )
}
