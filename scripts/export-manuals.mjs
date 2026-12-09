// Writes docs/CUSTOMER-MANUAL.md and docs/OWNER-MANUAL.md from the in-app manuals
// (src/android/help/content/*.js — the single source of truth). Run: npm run manuals
//
// The output is deterministic (no dates), so re-running without content changes changes nothing.

import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import customer from '../src/android/help/content/customer.js'
import owner from '../src/android/help/content/owner.js'
import { findTopic, topicsForFix } from '../src/android/help/search.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = [
  { manual: customer, file: 'docs/CUSTOMER-MANUAL.md' },
  { manual: owner, file: 'docs/OWNER-MANUAL.md' },
]

const anchor = (id) => `<a id="${id}"></a>`
const sectionAnchor = (id) => `section-${id}`
const fixAnchor = (id) => `fix-${id}`
/** One line of Markdown: no line breaks; pipes escaped when used in a table cell. */
const inline = (t, cell = false) => {
  const s = String(t ?? '').replace(/\s*\n\s*/g, ' ')
  return cell ? s.replace(/\|/g, '\\|') : s
}
const link = (text, id) => `[${inline(text).replace(/[[\]]/g, '')}](#${id})`
const unbold = (t) => String(t ?? '').replace(/\*\*/g, '')

function topicBlock(manual, topic) {
  const out = [anchor(topic.id), `### ${unbold(topic.title)}`, '', `*${inline(topic.summary)}*`, '']
  topic.steps.forEach((st, i) => out.push(`${i + 1}. ${inline(st)}`))
  out.push('')
  if (topic.tips?.length) {
    out.push('**Good to know**', '')
    topic.tips.forEach((t) => out.push(`- ${inline(t)}`))
    out.push('')
  }
  const related = (topic.related ?? []).map((id) => findTopic(manual, id)).filter(Boolean)
  if (related.length) out.push(`**Related:** ${related.map((r) => link(r.topic.title, r.topic.id)).join(' · ')}`, '')
  const fixes = manual.troubleshooting.filter((f) => (f.related ?? []).includes(topic.id))
  if (fixes.length) out.push(`**If something goes wrong:** ${fixes.map((f) => link(f.problem, fixAnchor(f.id))).join(' · ')}`, '')
  return out
}

export function toMarkdown(manual) {
  const src = `src/android/help/content/${manual.id}.js`
  const out = [
    `# ${manual.title}`,
    '',
    inline(manual.intro),
    '',
    `> This manual is also in the app: tap the round **?** button at the top of the screen. It is generated from \`${src}\` by \`npm run manuals\` — edit that file, not this one.`,
    '',
    '## Contents',
    '',
  ]
  manual.sections.forEach((sec, i) => {
    out.push(`${i + 1}. ${link(sec.title, sectionAnchor(sec.id))}`)
    sec.topics.forEach((t) => out.push(`   - ${link(t.title, t.id)}`))
  })
  out.push(`${manual.sections.length + 1}. ${link('Something not working?', 'troubleshooting')}`)
  out.push(`${manual.sections.length + 2}. ${link('Questions people ask', 'faq')}`)
  out.push('')

  manual.sections.forEach((sec, i) => {
    out.push('---', '', anchor(sectionAnchor(sec.id)), `## ${i + 1}. ${sec.emoji ? `${sec.emoji} ` : ''}${sec.title}`, '')
    sec.topics.forEach((t) => out.push(...topicBlock(manual, t)))
  })

  out.push('---', '', anchor('troubleshooting'), '## Something not working?', '', 'Find your problem, then try the fixes in order.', '')
  out.push('| Problem | Try this first |', '|---|---|')
  manual.troubleshooting.forEach((f) => out.push(`| ${link(f.problem, fixAnchor(f.id))} | ${inline(f.fixes[0], true)} |`))
  out.push('')
  manual.troubleshooting.forEach((f) => {
    out.push(anchor(fixAnchor(f.id)), `### ${unbold(f.problem)}`, '')
    f.fixes.forEach((x, i) => out.push(`${i + 1}. ${inline(x)}`))
    out.push('')
    const topics = topicsForFix(manual, f)
    if (topics.length) out.push(`**Learn more:** ${topics.map((t) => link(t.topic.title, t.topic.id)).join(' · ')}`, '')
  })

  out.push('---', '', anchor('faq'), '## Questions people ask', '')
  manual.faq.forEach((item) => out.push(`**${unbold(item.q)}**`, '', inline(item.a), ''))

  if (manual.stillStuck) out.push('---', '', inline(manual.stillStuck), '')
  return out.join('\n')
}

async function main() {
  for (const { manual, file } of OUT) {
    const path = join(ROOT, file)
    await mkdir(dirname(path), { recursive: true })
    const md = toMarkdown(manual)
    await writeFile(path, md, 'utf8')
    const topics = manual.sections.reduce((n, s) => n + s.topics.length, 0)
    console.log(`Wrote ${relative(ROOT, path)} — ${manual.sections.length} sections, ${topics} topics, ${manual.troubleshooting.length} fixes, ${manual.faq.length} FAQs`)
  }
}

// Run when called directly (node scripts/export-manuals.mjs), not when imported.
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
