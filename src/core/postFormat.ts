// Converts a post body to what each auto-post channel accepts. Pure logic: no database, no Electron.

import { marked } from 'marked'
import { parseHTML } from 'linkedom'

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Body as HTML, whatever format it was written in. */
export function bodyToHtml(body: string, format: string): string {
  if (format === 'plain') {
    return body
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => `<p>${escapeHtml(p).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>').replace(/\n/g, '<br>')}</p>`)
      .join('\n')
  }
  // Markdown, or HTML (Markdown leaves HTML blocks as they are).
  return marked.parse(body, { async: false, gfm: true, breaks: false }) as string
}

/** Body as Markdown for Markdown channels (HTML bodies pass through: those channels render inline HTML). */
export function bodyToMarkdown(body: string, format: string): string {
  if (format === 'plain') return body.replace(/(^|\s)(https?:\/\/[^\s)]+)/g, '$1<$2>')
  return body
}

// ---------- Telegraph ----------
// Telegraph takes the page as a tree of {tag, attrs, children}; only a few tags are allowed.
export type TelegraphNode = string | { tag: string; attrs?: Record<string, string>; children?: TelegraphNode[] }

const ALLOWED = new Set(['a', 'aside', 'b', 'blockquote', 'br', 'code', 'em', 'figcaption', 'figure', 'h3', 'h4', 'hr', 'i', 'img', 'li', 'ol', 'p', 'pre', 's', 'strong', 'u', 'ul'])
const RENAME: Record<string, string> = { h1: 'h3', h2: 'h3', h3: 'h4', h4: 'h4', h5: 'h4', h6: 'h4', del: 's', strike: 's', ins: 'u', mark: 'b' }

interface DomLike {
  nodeType: number
  textContent: string | null
  tagName?: string
  childNodes: ArrayLike<DomLike>
  getAttribute?: (name: string) => string | null
}

function convert(node: DomLike): TelegraphNode[] {
  if (node.nodeType === 3) {
    const t = node.textContent ?? ''
    return t ? [t] : []
  }
  if (node.nodeType !== 1) return []
  const raw = (node.tagName || '').toLowerCase()
  const children = Array.from(node.childNodes).flatMap(convert)
  if (raw === 'table' || raw === 'thead' || raw === 'tbody') return children
  if (raw === 'tr') return [{ tag: 'p', children: children.flatMap((c, i) => (i ? [' · ', c] : [c])) }]
  if (raw === 'td' || raw === 'th') return children
  const tag = RENAME[raw] ?? raw
  if (!ALLOWED.has(tag)) return children
  const attrs: Record<string, string> = {}
  if (tag === 'a') {
    const href = node.getAttribute?.('href')
    if (href) attrs.href = href
  }
  if (tag === 'img') {
    const src = node.getAttribute?.('src')
    if (!src || !/^https?:/i.test(src)) return []
    return [{ tag: 'figure', children: [{ tag: 'img', attrs: { src } }] }]
  }
  const out: { tag: string; attrs?: Record<string, string>; children?: TelegraphNode[] } = { tag }
  if (Object.keys(attrs).length) out.attrs = attrs
  if (children.length) out.children = children
  return [out]
}

export function htmlToTelegraphNodes(html: string): TelegraphNode[] {
  const { document } = parseHTML(`<!doctype html><html><body>${html}</body></html>`)
  const nodes = Array.from(document.body.childNodes as unknown as ArrayLike<DomLike>).flatMap(convert)
  // Stray text between blocks (newlines from the HTML source) is dropped; real text is wrapped in a paragraph.
  return nodes.flatMap((n) => (typeof n === 'string' ? (n.trim() ? [{ tag: 'p', children: [n.trim()] }] : []) : [n]))
}
