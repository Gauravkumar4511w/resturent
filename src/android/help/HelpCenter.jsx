// Help & manuals — works for diners, owners and phones with no role yet.
//   /help                         choose a manual + search both
//   /help/customer · /help/owner  manual home: intro, search, sections, problems, FAQ
//   /help/<manual>/<topicId>      one topic: numbered steps, tips, related, "Still stuck?"
//   /help/<manual>/fix            every problem & fix ·  /help/<manual>/fix/<id>  one problem
// Content lives in ./content/*.js (also exported to docs/*.md by `npm run manuals`).
import { useEffect } from 'react'
import { navigate, useRoute } from '../ui/nav.js'
import { MANUALS } from './content/index.js'
import HelpHome from './HelpHome.jsx'
import ManualHome from './ManualHome.jsx'
import TopicPage from './TopicPage.jsx'
import FixPage from './FixPage.jsx'

export default function HelpCenter() {
  const { parts, query } = useRoute()
  const [, manualId, page, id] = parts
  const manual = manualId ? (MANUALS[manualId] ?? null) : null

  // Unknown manual (an old or mistyped link) → the manual picker.
  useEffect(() => {
    if (manualId && !manual) navigate('/help', { replace: true })
  }, [manualId, manual])

  useEffect(() => {
    document.title = manual ? `${manual.short} · EmberTable` : 'Help & manuals · EmberTable'
  }, [manual])

  if (!manual) return <HelpHome key="home" initialQuery={query.q ?? ''} />
  if (!page) return <ManualHome key={manual.id} manual={manual} initialQuery={query.q ?? ''} />
  if (page === 'fix') return <FixPage key={`${manual.id}-fix-${id ?? ''}`} manual={manual} fixId={id ?? null} />
  return <TopicPage key={`${manual.id}-${page}`} manual={manual} topicId={page} />
}
