// How much of a written post reuses its source article word for word.

const wordsOf = (text: string) =>
  text
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .toLowerCase()
    .match(/[\p{L}\p{N}]+/gu) ?? []

/**
 * Share (0-100) of the text's 6-word phrases that also appear in the source. Plain rewording scores high,
 * a genuinely new version low; quoting a title or a short phrase barely moves it.
 */
export function overlapPercent(text: string, source: string, n = 6): number {
  const shingles = (w: string[]) => {
    const out = new Set<string>()
    for (let i = 0; i + n <= w.length; i++) out.add(w.slice(i, i + n).join(' '))
    return out
  }
  const a = shingles(wordsOf(text))
  if (!a.size) return 0
  const b = shingles(wordsOf(source))
  let shared = 0
  for (const s of a) if (b.has(s)) shared++
  return Math.round((shared / a.size) * 100)
}
