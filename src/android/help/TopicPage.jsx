// /help/<manual>/<topicId> — one topic: summary, numbered steps, tips, related topics, the next
// topic, and "Still stuck?" with the matching fixes.
import { ArrowRight, Lightbulb, ListChecks } from 'lucide-react'
import { goBack, navigate } from '../ui/nav.js'
import { AppBar, Button, Card, EmptyState, Pill, Screen } from '../ui/kit.jsx'
import { allTopics, findTopic, fixPath, fixesForTopic, manualPath, relatedTopics, topicPath } from './search.js'
import { FixRow, Rich, RowCard, Steps, StillStuck, SubHeading, TopicRow } from './parts.jsx'

export default function TopicPage({ manual, topicId }) {
  const found = findTopic(manual, topicId)
  const back = () => goBack(manualPath(manual.id))

  if (!found) {
    return (
      <>
        <AppBar title={manual.short} onBack={back} />
        <Screen className="pb-10">
          <EmptyState
            emoji="📖"
            title="Topic not found"
            body="This help page may have moved. Search the manual or pick a topic from the list."
            action={<Button onClick={() => navigate(manualPath(manual.id), { replace: true })}>Open the {manual.short.toLowerCase()}</Button>}
          />
        </Screen>
      </>
    )
  }

  const { topic, section } = found
  const related = relatedTopics(manual, topic)
  const fixes = fixesForTopic(manual, topic.id)
  const list = allTopics(manual)
  const next = list[list.findIndex((x) => x.topic.id === topic.id) + 1] ?? null

  return (
    <>
      <AppBar title={manual.short} onBack={back} />
      <Screen className="pb-10">
        <header className="px-1 pt-1">
          <Pill tint={section.tint ?? 'neutral'}>
            <span aria-hidden="true">{section.emoji}</span> {section.title}
          </Pill>
          <h2 className="mt-3 text-[26px] leading-[1.08] font-extrabold tracking-[-0.035em] text-ink-900">{topic.title}</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-700">
            <Rich text={topic.summary} />
          </p>
        </header>

        <section aria-labelledby="steps-h">
          <SubHeading id="steps-h">
            <span className="inline-flex items-center gap-1.5">
              <ListChecks className="size-4" aria-hidden="true" /> Step by step
            </span>
          </SubHeading>
          <Card className="p-4">
            <Steps steps={topic.steps} />
          </Card>
        </section>

        {topic.tips?.length > 0 && (
          <section aria-labelledby="tips-h">
            <SubHeading id="tips-h">
              <span className="inline-flex items-center gap-1.5">
                <Lightbulb className="size-4" aria-hidden="true" /> Good to know
              </span>
            </SubHeading>
            <Card tint="ocean" className="p-4">
              <ul className="space-y-2.5">
                {topic.tips.map((t, i) => (
                  <li key={i} className="flex gap-2.5 text-[14.5px] leading-relaxed text-ink-800">
                    <span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-ocean-500" aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <Rich text={t} />
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          </section>
        )}

        {related.length > 0 && (
          <section aria-labelledby="related-h">
            <SubHeading id="related-h">Related topics</SubHeading>
            <RowCard label="Related topics">
              {related.map((r) => (
                <TopicRow key={r.topic.id} manualId={manual.id} topic={r.topic} section={r.section} showSection />
              ))}
            </RowCard>
          </section>
        )}

        {next && (
          <Card onClick={() => navigate(topicPath(manual.id, next.topic.id))} className="mt-4 flex items-center gap-3 p-4" aria-label={`Next topic: ${next.topic.title}`}>
            <span className="min-w-0 flex-1">
              <span className="block text-[12px] font-bold tracking-[0.06em] text-ink-500 uppercase">Next topic</span>
              <span className="mt-0.5 block text-[15px] font-bold text-ink-900">{next.topic.title}</span>
            </span>
            <ArrowRight className="size-5 shrink-0 text-tomato-700" aria-hidden="true" />
          </Card>
        )}

        <StillStuck manual={manual}>
          {fixes.length > 0 && (
            <>
              <p className="mt-3 text-[13px] font-bold text-ink-800">Common problems with this</p>
              <RowCard label="Problems related to this topic" className="mt-2">
                {fixes.map((f) => (
                  <FixRow key={f.id} manualId={manual.id} fix={f} />
                ))}
              </RowCard>
            </>
          )}
          <Button variant="light" block className="mt-3" onClick={() => navigate(fixPath(manual.id))}>
            See all problems & fixes
          </Button>
        </StillStuck>
      </Screen>
    </>
  )
}
