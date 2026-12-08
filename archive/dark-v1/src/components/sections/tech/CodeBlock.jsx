import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'

// Tiny manual token colouring (no highlighting packages):
// 1 comment · 2 string · 3 JSX tag · 4 keyword · 5 number · 6 object key · 7 function call
const TOKEN_RE =
  /(\/\/[^\n]*)|('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`)|(<\/?[A-Za-z][\w.]*|\/>)|\b(const|let|await|async|export|default|function|return|if|else|new|import|from|true|false|null)\b|\b(\d[\d_.]*)\b|([A-Za-z_$][\w$]*)(?=\s*:(?!:))|([A-Za-z_$][\w$]*)(?=\()/g

const TOKEN_CLASS = [
  null,
  'text-cream-300/65 italic',
  'text-herb-400',
  'text-ember-300',
  'text-ember-400',
  'text-saffron-400',
  'text-ember-200',
  'text-cream-50',
]

function tokenize(code) {
  const out = []
  let last = 0
  for (const m of code.matchAll(TOKEN_RE)) {
    if (m.index > last) out.push(code.slice(last, m.index))
    const group = m.findIndex((g, i) => i > 0 && g !== undefined)
    out.push(
      <span key={m.index} className={TOKEN_CLASS[group]}>
        {m[0]}
      </span>,
    )
    last = m.index + m[0].length
  }
  if (last < code.length) out.push(code.slice(last))
  return out
}

/**
 * Styled code block with a file header and copy button.
 * The <pre> scrolls horizontally inside itself, never the page.
 */
export default function CodeBlock({ code, file, lang }) {
  const tokens = useMemo(() => tokenize(code), [code])
  const [copied, setCopied] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 1800)
    } catch {
      /* clipboard unavailable (e.g. insecure context) — ignore */
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl bg-char-950 ring-1 ring-white/[0.08]">
      <div className="flex items-center gap-3 border-b border-white/[0.06] bg-char-900 px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-char-600" />
          <span className="size-2.5 rounded-full bg-char-600" />
          <span className="size-2.5 rounded-full bg-char-600" />
        </span>
        <span className="min-w-0 truncate font-mono text-xs text-cream-200/75">{file}</span>
        <span className="ml-auto hidden rounded-md bg-ember-500/12 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-ember-300 uppercase ring-1 ring-ember-500/25 min-[400px]:inline">
          {lang}
        </span>
        <button
          type="button"
          onClick={copy}
          aria-label={`Copy ${file} snippet`}
          className="ml-auto inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[11px] text-cream-200/75 ring-1 ring-white/10 transition hover:bg-white/5 hover:text-cream-50 min-[400px]:ml-0"
        >
          {copied ? <Check className="size-3.5 text-herb-400" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
          <span aria-hidden="true">{copied ? 'Copied' : 'Copy'}</span>
        </button>
        <span className="sr-only" aria-live="polite">
          {copied ? 'Snippet copied to clipboard' : ''}
        </span>
      </div>
      <pre
        tabIndex={0}
        className="overflow-x-auto p-4 font-mono text-[12.5px] leading-[1.7] text-cream-200/85 sm:p-5 sm:text-[13px]"
      >
        <code>{tokens}</code>
      </pre>
    </div>
  )
}
