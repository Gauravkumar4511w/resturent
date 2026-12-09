// node --test — the two user manuals (content shape, links, coverage) and the help search.
import test from 'node:test'
import assert from 'node:assert/strict'
import customer from './content/customer.js'
import owner from './content/owner.js'
import { MANUALS } from './content/index.js'
import { GAMES } from '../games/registry.js'
import { PAYMENT_METHODS } from '../store/selectors.js'
import { allTopics, appHomeFor, boldLabels, findTopic, fixesForTopic, norm, plain, queryTokens, richRuns, searchManual, topicPath, fixPath } from './search.js'

const BOTH = [customer, owner]
const TINTS = ['neutral', 'tomato', 'saffron', 'basil', 'ocean', 'plum']

/** Every string in a manual, for "does it mention …" checks. */
function allText(m) {
  const out = [m.title, m.intro, m.stillStuck ?? '']
  for (const sec of m.sections) {
    out.push(sec.title)
    for (const t of sec.topics) out.push(t.title, t.summary, ...t.steps, ...(t.tips ?? []))
  }
  for (const f of m.troubleshooting) out.push(f.problem, ...f.fixes)
  for (const f of m.faq) out.push(f.q, f.a)
  return plain(out.join('\n'))
}

test('both manuals have the documented shape', () => {
  assert.deepEqual(Object.keys(MANUALS).sort(), ['customer', 'owner'])
  for (const m of BOTH) {
    assert.equal(MANUALS[m.id], m)
    for (const key of ['id', 'title', 'intro']) assert.equal(typeof m[key], 'string', `${m.id}.${key}`)
    assert.ok(m.sections.length >= 8, `${m.id}: sections`)
    for (const sec of m.sections) {
      assert.ok(sec.id && sec.title && sec.emoji, `${m.id}: section ${sec.id}`)
      assert.ok(TINTS.includes(sec.tint), `${m.id}: section ${sec.id} tint ${sec.tint}`)
      assert.ok(sec.topics.length > 0, `${m.id}: section ${sec.id} has topics`)
      for (const t of sec.topics) {
        assert.ok(t.id && t.title && t.summary, `${m.id}: topic ${t.id}`)
        assert.ok(Array.isArray(t.steps), `${m.id}: ${t.id} steps`)
      }
    }
    for (const f of m.troubleshooting) assert.ok(f.id && f.problem && f.fixes.length > 0, `${m.id}: fix ${f.id}`)
    for (const f of m.faq) assert.ok(f.q && f.a, `${m.id}: faq ${f.q}`)
  }
})

test('topic, section and troubleshooting ids are unique (and never "fix")', () => {
  for (const m of BOTH) {
    const topics = allTopics(m).map((x) => x.topic.id)
    assert.equal(new Set(topics).size, topics.length, `${m.id}: duplicate topic id`)
    assert.ok(!topics.includes('fix'), `${m.id}: "fix" is a reserved route`)
    const sections = m.sections.map((s) => s.id)
    assert.equal(new Set(sections).size, sections.length, `${m.id}: duplicate section id`)
    const fixes = m.troubleshooting.map((f) => f.id)
    assert.equal(new Set(fixes).size, fixes.length, `${m.id}: duplicate troubleshooting id`)
    for (const id of [...topics, ...fixes]) assert.match(id, /^[a-z0-9-]+$/, `${m.id}: id "${id}" is URL-safe`)
  }
})

test('every topic has at least 2 steps', () => {
  for (const m of BOTH) for (const { topic } of allTopics(m)) assert.ok(topic.steps.length >= 2, `${m.id}: ${topic.id} has ${topic.steps.length} step(s)`)
})

test('every related id points to a real topic', () => {
  for (const m of BOTH) {
    for (const { topic } of allTopics(m)) {
      for (const id of topic.related ?? []) {
        assert.ok(findTopic(m, id), `${m.id}: topic ${topic.id} → unknown related "${id}"`)
        assert.notEqual(id, topic.id, `${m.id}: ${topic.id} relates to itself`)
      }
    }
    for (const f of m.troubleshooting) for (const id of f.related ?? []) assert.ok(findTopic(m, id), `${m.id}: fix ${f.id} → unknown topic "${id}"`)
  }
})

test('at least 14 troubleshooting entries and a FAQ in each manual', () => {
  for (const m of BOTH) {
    assert.ok(m.troubleshooting.length >= 14, `${m.id}: ${m.troubleshooting.length} troubleshooting entries`)
    assert.ok(m.faq.length >= 6, `${m.id}: ${m.faq.length} FAQs`)
  }
})

test('**bold** markers are balanced everywhere', () => {
  for (const m of BOTH) {
    const strings = [m.intro, m.stillStuck ?? '', ...allTopics(m).flatMap(({ topic: t }) => [t.title, t.summary, ...t.steps, ...(t.tips ?? [])]), ...m.troubleshooting.flatMap((f) => [f.problem, ...f.fixes]), ...m.faq.flatMap((f) => [f.q, f.a])]
    for (const s of strings) assert.equal((s.match(/\*\*/g) ?? []).length % 2, 0, `${m.id}: unbalanced ** in “${s}”`)
  }
})

test('the diner manual covers all 5 games and all 5 payment methods', () => {
  const text = allText(customer)
  assert.equal(GAMES.length, 5)
  for (const g of GAMES) assert.ok(text.includes(g.title), `missing game "${g.title}"`)
  const games = customer.sections.find((s) => s.id === 'games')
  assert.ok(games && games.topics.length >= 8, 'games section with how-it-works + one topic per game')
  for (const g of GAMES) assert.ok(games.topics.some((t) => t.title.includes(g.title)), `a topic for "${g.title}"`)
  for (const pm of PAYMENT_METHODS) assert.ok(text.includes(pm.label), `missing payment method "${pm.label}"`)
  for (const label of ['I’m dining', 'Scan with camera', 'Call waiter', 'Place order', 'Sent', 'Seen', 'Done', 'Ordered', 'Cooking', 'Ready', 'Served', 'Half', 'Full', 'Veg only']) {
    assert.ok(text.includes(label), `diner manual mentions "${label}"`)
  }
})

test('the owner manual covers the AI menu scan and the demo PIN', () => {
  const text = allText(owner)
  const ai = owner.sections.find((s) => s.id === 'ai-scan')
  assert.ok(ai && ai.topics.length >= 6, 'AI menu scan section with its topics')
  const aiText = plain(ai.topics.flatMap((t) => [t.title, t.summary, ...t.steps, ...(t.tips ?? [])]).join(' ')).toLowerCase()
  for (const word of ['photo', 'sample', 'demo mode', 'review', 'duplicate', 'publish', 'scan history', '.env.local']) assert.ok(aiText.includes(word), `AI section mentions "${word}"`)
  assert.ok(owner.troubleshooting.filter((f) => /scan|AI/i.test(f.problem)).length >= 3, 'AI scan troubleshooting')
  assert.ok(text.includes('2026'), 'demo PIN')
  for (const label of ['Send to kitchen', 'Mark served', 'Acknowledge', 'Confirm', 'Close table', 'Reset demo', 'Autopilot', 'Sign out']) assert.ok(text.includes(label), `owner manual mentions "${label}"`)
})

test('search: words, filler words, plurals and curly quotes', () => {
  assert.equal(norm('I’m **dining**!'), 'im dining')
  assert.deepEqual(queryTokens('How do I pay?'), ['pay'])
  assert.deepEqual(queryTokens('the bill'), ['bill'])
  assert.deepEqual(queryTokens('the'), ['the'], 'only filler words: search them as typed')
  const pay = searchManual(customer, 'how do I pay')
  assert.ok(pay.total > 0 && pay.topics.some((r) => r.topic.id === 'pay-methods'))
  // Titles rank first.
  assert.equal(searchManual(customer, 'split the bill').topics[0].topic.id, 'split-bill')
  assert.ok(searchManual(customer, 'Im dining').topics.some((r) => r.topic.id === 'open-app'), 'straight apostrophe finds ’')
  assert.ok(searchManual(owner, 'dishes').topics.length > 0, 'plural finds singular')
  assert.ok(searchManual(customer, 'Spice Quiz').topics.length > 0)
  assert.ok(searchManual(owner, 'blurry photo').fixes.length > 0, 'troubleshooting text is searched')
  assert.ok(searchManual(customer, 'receipt').faq.length + searchManual(customer, 'download').faq.length > 0, 'FAQ is searched')
  const none = searchManual(customer, 'zzzqqq')
  assert.equal(none.total, 0)
  assert.equal(searchManual(customer, '   ').total, 0)
  // Close matches when not every word fits.
  const close = searchManual(customer, 'waiter zzzqqq')
  assert.ok(close.partial && close.total > 0)
})

test('rich text, labels, paths and the back-arrow fallback', () => {
  assert.deepEqual(richRuns('Tap **Go** now'), [
    { text: 'Tap ', bold: false },
    { text: 'Go', bold: true },
    { text: ' now', bold: false },
  ])
  assert.deepEqual(richRuns('a ** b'), [{ text: 'a ** b', bold: false }])
  assert.deepEqual(boldLabels('Tap **Leave table**, then **Stay**'), ['Leave table', 'Stay'])
  assert.equal(topicPath('owner', 'pin'), '/help/owner/pin')
  assert.equal(fixPath('customer'), '/help/customer/fix')
  assert.equal(fixPath('customer', 'wrong-table'), '/help/customer/fix/wrong-table')
  assert.equal(appHomeFor('customer'), '/c/menu')
  assert.equal(appHomeFor('owner'), '/o/home')
  assert.equal(appHomeFor(null), '/welcome')
  assert.ok(fixesForTopic(customer, 'scan-qr').some((f) => f.id === 'camera-wont-scan'))
})
