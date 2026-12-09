// Pure helpers over the manual content (no React, no DOM): lookups, links between topics and
// fixes, and the live search. Used by the Help center, the Markdown export and the tests.
//
// A manual: { id, title, intro, sections: [{ id, title, tint, emoji, topics: [{ id, title,
// summary, steps, tips?, related? }] }], troubleshooting: [{ id, problem, fixes, related? }],
// faq: [{ q, a }] }. Text may contain **bold** labels (exact button / screen names).

/* --------------------------------------------------------------- paths */

export const manualPath = (m) => `/help/${m}`
export const topicPath = (m, id) => `/help/${m}/${id}`
export const fixPath = (m, id = null) => (id ? `/help/${m}/fix/${id}` : `/help/${m}/fix`)

/** Where the back arrow on /help goes when there is no history: the role's home screen. */
export const appHomeFor = (role) => (role === 'customer' ? '/c/menu' : role === 'owner' ? '/o/home' : '/welcome')

/* ---------------------------------------------------------------- text */

/** Text without the **bold** markers. */
export const plain = (t) => String(t ?? '').replace(/\*\*/g, '')

/** The **bold** parts of a text (the exact labels a step mentions). */
export function boldLabels(t) {
  return [...String(t ?? '').matchAll(/\*\*(.+?)\*\*/g)].map((m) => m[1])
}

/** Split text into [{ text, bold }] runs for rendering. Unpaired ** stays as plain text. */
export function richRuns(t) {
  const out = []
  const re = /\*\*(.+?)\*\*/g
  const s = String(t ?? '')
  let last = 0
  let m
  while ((m = re.exec(s))) {
    if (m.index > last) out.push({ text: s.slice(last, m.index), bold: false })
    out.push({ text: m[1], bold: true })
    last = m.index + m[0].length
  }
  if (last < s.length) out.push({ text: s.slice(last), bold: false })
  return out
}

/** Lower-case, straight quotes, no apostrophes, punctuation → spaces ('I’m dining!' → 'im dining'). */
export function norm(t) {
  return plain(t)
    .toLowerCase()
    .replace(/[’‘`']/g, '')
    .replace(/[^\p{L}\p{N}₹#%]+/gu, ' ')
    .trim()
}

const STOP = new Set('a an and are at be can could did do does for from get got have how i if in into is it its me my of on or should so the then there this to us was what when where which who why will with would you your im ive cant dont doesnt isnt wont'.split(' '))

/** Search words: normalised, without filler words ('how do I pay?' → ['pay']). */
export function queryTokens(q) {
  const words = norm(q).split(' ').filter(Boolean)
  const kept = words.filter((w) => !STOP.has(w))
  return kept.length ? kept : words.filter((w) => w.length > 1)
}

/** 'dishes' also matches 'dish', 'codes' → 'code', 'payments' → 'payment'. */
function variants(token) {
  const v = [token]
  if (token.length > 3 && token.endsWith('s')) v.push(token.slice(0, -1))
  if (token.length > 4 && token.endsWith('es')) v.push(token.slice(0, -2))
  return v
}

const hits = (hay, token) => variants(token).some((v) => hay.includes(v))

/* ------------------------------------------------------------- lookups */

/** Every topic with its section, in manual order. */
export function allTopics(manual) {
  return manual.sections.flatMap((section) => section.topics.map((topic) => ({ topic, section })))
}

export function findTopic(manual, id) {
  return allTopics(manual).find((x) => x.topic.id === id) ?? null
}

export function findFix(manual, id) {
  return manual.troubleshooting.find((f) => f.id === id) ?? null
}

/** The topics a topic points to (unknown ids are skipped). */
export function relatedTopics(manual, topic) {
  return (topic.related ?? []).map((id) => findTopic(manual, id)).filter(Boolean)
}

/** Troubleshooting entries that point at this topic. */
export function fixesForTopic(manual, topicId) {
  return manual.troubleshooting.filter((f) => (f.related ?? []).includes(topicId))
}

/** The topics a troubleshooting entry points to. */
export function topicsForFix(manual, fix) {
  return (fix.related ?? []).map((id) => findTopic(manual, id)).filter(Boolean)
}

export function countTopics(manual) {
  return allTopics(manual).length
}

/* -------------------------------------------------------------- search */

/**
 * Score one item: every token must hit some field (strict), or — in partial mode — at least
 * half of them. Fields: [{ text, weight }]. Returns { score, matched, field } or null.
 */
function scoreFields(fields, tokens, partial) {
  const normed = fields.map((f) => ({ ...f, hay: norm(f.text) }))
  let score = 0
  let matched = 0
  let firstHit = null
  for (const t of tokens) {
    let best = 0
    for (const f of normed) {
      if (hits(f.hay, t)) {
        best = Math.max(best, f.weight)
        if (firstHit === null || f.weight > firstHit.weight) firstHit = f
      }
    }
    if (best) {
      matched++
      score += best
    }
  }
  const need = partial ? Math.max(1, Math.ceil(tokens.length / 2)) : tokens.length
  if (!tokens.length || matched < need) return null
  return { score: score + matched * 2, matched, field: firstHit }
}

/** The first text in `list` that mentions a token (for a result snippet). */
function firstMention(list, tokens) {
  return list.find((t) => tokens.some((tok) => hits(norm(t), tok))) ?? null
}

function run(manual, tokens, partial) {
  const topics = []
  for (const { topic, section } of allTopics(manual)) {
    const fields = [
      { text: topic.title, weight: 6, key: 'title' },
      { text: topic.summary, weight: 3, key: 'summary' },
      { text: section.title, weight: 2, key: 'section' },
      ...topic.steps.map((t) => ({ text: t, weight: 1, key: 'step' })),
      ...(topic.tips ?? []).map((t) => ({ text: t, weight: 1, key: 'tip' })),
    ]
    const r = scoreFields(fields, tokens, partial)
    if (!r) continue
    const deep = r.field && (r.field.key === 'step' || r.field.key === 'tip')
    topics.push({ kind: 'topic', topic, section, score: r.score, snippet: deep ? r.field.text : topic.summary })
  }
  const fixes = []
  for (const fix of manual.troubleshooting) {
    const r = scoreFields([{ text: fix.problem, weight: 6 }, ...fix.fixes.map((t) => ({ text: t, weight: 1 }))], tokens, partial)
    if (!r) continue
    fixes.push({ kind: 'fix', fix, score: r.score, snippet: firstMention(fix.fixes, tokens) ?? fix.fixes[0] })
  }
  const faq = []
  manual.faq.forEach((item, index) => {
    const r = scoreFields([{ text: item.q, weight: 6 }, { text: item.a, weight: 1 }], tokens, partial)
    if (r) faq.push({ kind: 'faq', item, index, score: r.score })
  })
  const byScore = (a, b) => b.score - a.score
  // Array.prototype.sort is stable, so equal scores keep the manual's own order.
  return { topics: topics.sort(byScore), fixes: fixes.sort(byScore), faq: faq.sort(byScore) }
}

/**
 * Live search over one manual's topics (title, summary, steps, tips), troubleshooting (problem,
 * fixes) and FAQ (question, answer). If nothing matches every word, falls back to close matches
 * (half the words) and says so with `partial: true`.
 *   → { query, tokens, topics, fixes, faq, total, partial }
 */
export function searchManual(manual, query) {
  const tokens = queryTokens(query)
  if (!tokens.length) return { query, tokens, topics: [], fixes: [], faq: [], total: 0, partial: false }
  let res = run(manual, tokens, false)
  let partial = false
  if (!res.topics.length && !res.fixes.length && !res.faq.length && tokens.length > 1) {
    res = run(manual, tokens, true)
    partial = true
  }
  const total = res.topics.length + res.fixes.length + res.faq.length
  return { query, tokens, ...res, total, partial: partial && total > 0 }
}

/** '3 results' · '1 result' · 'No results' — for the aria-live count. */
export function resultCountText(n, query) {
  const q = String(query ?? '').trim()
  if (!n) return `No results for “${q}”`
  return `${n} ${n === 1 ? 'result' : 'results'} for “${q}”`
}
