/** Tiny dependency-free fuzzy matcher for the command palette. */

/** Score a single lowercase query token against one target string. -1 = no match. */
export function scoreToken(token: string, target: string): number {
  const t = target.toLowerCase()
  const idx = t.indexOf(token)
  if (idx >= 0) {
    // substring match: earlier and tighter is better, prefix gets a bonus
    return 100 - Math.min(idx, 50) + (idx === 0 ? 25 : 0) + Math.max(0, 10 - (t.length - token.length))
  }
  // subsequence match (e.g. "cwl" -> "cloudwatch logs")
  let qi = 0
  for (let i = 0; i < t.length && qi < token.length; i++) {
    if (t[i] === token[qi]) qi++
  }
  return qi === token.length ? 10 : -1
}

/**
 * Score a whole query against a list of haystack strings.
 * Every whitespace-separated token must match at least one haystack, otherwise -1.
 */
export function scoreQuery(query: string, haystacks: string[]): number {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return 0
  let total = 0
  for (const token of tokens) {
    let best = -1
    for (const h of haystacks) {
      const s = scoreToken(token, h)
      if (s > best) best = s
    }
    if (best < 0) return -1
    total += best
  }
  return total
}

/** What the service scorer looks at; ServiceDef satisfies it. */
export interface Searchable {
  id: string
  label: string
  aliases?: string[]
  keywords: string[]
}

/** Initials of a label: every capital and every lowercase word start, digit runs whole ("DynamoDB" → "ddb", "Route 53" → "r53"). */
export function initials(label: string): string {
  return (label.match(/[A-Z][a-z]*|[a-z]+|\d+/g) ?? []).map((w) => (/^\d/.test(w) ? w : w[0])).join('').toLowerCase()
}

/** Tier scores, highest wins per token: exact alias > alias prefix > label prefix > initials > label substring > keyword > subsequence. */
export const TIER = { alias: 700, aliasPrefix: 600, labelPrefix: 500, labelWord: 450, initials: 400, initialsPrefix: 380, labelSubstring: 300, keyword: 200, keywordSubstring: 180, subsequence: 100 } as const

const isSubsequence = (token: string, text: string): boolean => {
  let qi = 0
  for (let i = 0; i < text.length && qi < token.length; i++) if (text[i] === token[qi]) qi++
  return qi === token.length
}

/** Score one lowercase token against a service; -1 = no match. The id counts as an alias. */
export function scoreServiceToken(token: string, s: Searchable): number {
  const aliases = [s.id, ...(s.aliases ?? [])]
  if (aliases.includes(token)) return TIER.alias
  if (aliases.some((a) => a.startsWith(token))) return TIER.aliasPrefix
  const label = s.label.toLowerCase()
  if (label.startsWith(token)) return TIER.labelPrefix
  if (label.split(/[\s\-·()&/]+/).some((w) => w.startsWith(token))) return TIER.labelWord
  const ini = initials(s.label)
  if (ini === token) return TIER.initials
  if (token.length >= 2 && ini.startsWith(token)) return TIER.initialsPrefix
  if (label.includes(token)) return TIER.labelSubstring
  if (s.keywords.some((k) => k.startsWith(token) || k.split(' ').some((w) => w.startsWith(token)))) return TIER.keyword
  if (s.keywords.some((k) => k.includes(token))) return TIER.keywordSubstring
  if (token.length >= 3 && isSubsequence(token, label)) return TIER.subsequence
  return -1
}

/** Every token must match; -1 otherwise. */
export function scoreService(query: string, s: Searchable): number {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean)
  let total = 0
  for (const token of tokens) {
    const score = scoreServiceToken(token, s)
    if (score < 0) return -1
    total += score
  }
  return total
}

/** Matching services, best first; ties keep catalog order (Array.prototype.sort is stable). */
export function rankServices<T extends Searchable>(query: string, services: T[]): { service: T; score: number }[] {
  return services
    .map((service) => ({ service, score: scoreService(query, service) }))
    .filter((r) => r.score >= 0)
    .sort((a, b) => b.score - a.score)
}
