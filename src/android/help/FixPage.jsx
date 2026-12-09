// /help/<manual>/fix — every problem & fix · /help/<manual>/fix/<id> — one problem, its fixes in
// order, and the how-to topics behind it.
import { goBack, navigate } from '../ui/nav.js'
import { AppBar, Button, Card, EmptyState, Pill, Screen } from '../ui/kit.jsx'
import { findFix, fixPath, manualPath, topicsForFix } from './search.js'
import { FixRow, Rich, RowCard, Steps, StillStuck, SubHeading, TopicRow } from './parts.jsx'

function AllFixes({ manual }) {
  return (
    <>
      <AppBar title="Problems &" accent="fixes" onBack={() => goBack(manualPath(manual.id))} />
      <Screen className="pb-10">
        <header className="px-1 pt-1">
          <Pill tint={manual.tint}>
            <span aria-hidden="true">{manual.emoji}</span> {manual.short}
          </Pill>
          <h2 className="mt-3 text-[26px] leading-[1.08] font-extrabold tracking-[-0.035em] text-ink-900">Something not working?</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-700">Tap the problem that looks like yours for quick fixes, in the order to try them.</p>
        </header>
        <RowCard label="Common problems" className="mt-4">
          {manual.troubleshooting.map((f) => (
            <FixRow key={f.id} manualId={manual.id} fix={f} />
          ))}
        </RowCard>
        <StillStuck manual={manual} />
      </Screen>
    </>
  )
}

export default function FixPage({ manual, fixId }) {
  if (!fixId) return <AllFixes manual={manual} />
  const fix = findFix(manual, fixId)
  const back = () => goBack(manualPath(manual.id))

  if (!fix) {
    return (
      <>
        <AppBar title="Problems &" accent="fixes" onBack={back} />
        <Screen className="pb-10">
          <EmptyState emoji="🛠️" title="Problem not found" body="This help page may have moved." action={<Button onClick={() => navigate(fixPath(manual.id), { replace: true })}>See all problems & fixes</Button>} />
        </Screen>
      </>
    )
  }

  const topics = topicsForFix(manual, fix)
  return (
    <>
      <AppBar title="Problems &" accent="fixes" onBack={back} />
      <Screen className="pb-10">
        <header className="px-1 pt-1">
          <Pill tint="tomato">Something not working?</Pill>
          <h2 className="mt-3 text-[26px] leading-[1.08] font-extrabold tracking-[-0.035em] text-ink-900">
            <Rich text={fix.problem} />
          </h2>
        </header>

        <section aria-labelledby="fixes-h">
          <SubHeading id="fixes-h">Try these, in order</SubHeading>
          <Card className="p-4">
            <Steps steps={fix.fixes} label="Fixes to try" />
          </Card>
        </section>

        {topics.length > 0 && (
          <section aria-labelledby="learn-h">
            <SubHeading id="learn-h">Learn how it works</SubHeading>
            <RowCard label="How-to topics for this problem">
              {topics.map((t) => (
                <TopicRow key={t.topic.id} manualId={manual.id} topic={t.topic} section={t.section} showSection />
              ))}
            </RowCard>
          </section>
        )}

        <StillStuck manual={manual}>
          <Button variant="light" block className="mt-3" onClick={() => navigate(fixPath(manual.id))}>
            See all problems & fixes
          </Button>
        </StillStuck>
      </Screen>
    </>
  )
}
