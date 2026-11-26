/**
 * What of a conversation goes to the LLM (plan §6). Pure, and structural on pi's message shapes, so it needs no
 * pi import. Turns are dropped whole; tool results can be replaced with placeholders.
 */

interface Msg {
  role: string
  content?: unknown
  toolName?: string
}

/** Rough tokens: ~3 chars each over the JSON (CJK and JSON punctuation both run denser than English prose). */
export function estimateTokens(messages: Msg[]): number {
  let images = 0
  const text = JSON.stringify(messages, function (key, value) {
    if (key === 'data' && typeof value === 'string' && (this as { type?: string }).type === 'image') {
      images++
      return ''
    }
    return value
  })
  return Math.ceil(text.length / 3) + images * 1600
}

const isElided = (m: Msg): boolean =>
  Array.isArray(m.content) && (m.content[0] as { text?: string } | undefined)?.text?.startsWith('[已省略') === true

function elide<T extends Msg>(m: T): T {
  return { ...m, content: [{ type: 'text', text: `[已省略：较早的 ${m.toolName ?? '工具'} 结果，需要时请重新查询]` }] }
}

/**
 * Back-to-back user messages become one. They happen when main stores a turn without running the model (a cancelled
 * proposal's [proposal_result]) and the user then types; some providers refuse two user messages in a row.
 */
export function mergeUserTurns<T extends Msg>(messages: T[]): T[] {
  const parts = (c: unknown): unknown[] => (typeof c === 'string' ? [{ type: 'text', text: c }] : Array.isArray(c) ? c : [])
  const out: T[] = []
  for (const m of messages) {
    const last = out[out.length - 1]
    if (m.role === 'user' && last?.role === 'user') out[out.length - 1] = { ...last, content: [...parts(last.content), { type: 'text', text: '\n\n' }, ...parts(m.content)] }
    else out.push(m)
  }
  return out
}

/**
 * Tool results older than the last `keepTurns` user turns become placeholders; then, while over `budget` tokens,
 * the oldest remaining tool results go, then the oldest turns. System messages and the latest turn always stay.
 */
export function compactContext<T extends Msg>(messages: T[], budget: number, keepTurns = 20): T[] {
  const head = messages.filter((m) => m.role === 'system')
  const body = messages.filter((m) => m.role !== 'system')
  // Turn boundaries: indexes of user messages.
  const starts = body.flatMap((m, i) => (m.role === 'user' ? [i] : []))
  const cutoff = starts.length > keepTurns ? starts[starts.length - keepTurns] : 0
  const out = body.map((m, i) => (i < cutoff && m.role === 'toolResult' ? elide(m) : m))
  const measure = (m: Msg): { chars: number; images: number } => {
    let images = 0
    const chars = JSON.stringify(m, function (key, value) {
      if (key === 'data' && typeof value === 'string' && (this as { type?: string }).type === 'image') {
        images++
        return ''
      }
      return value
    }).length
    return { chars, images }
  }
  const sizes = out.map(measure)
  const headSizes = head.map(measure)
  let chars = headSizes.reduce((n, s) => n + s.chars, 0) + sizes.reduce((n, s) => n + s.chars, 0)
  let images = headSizes.reduce((n, s) => n + s.images, 0) + sizes.reduce((n, s) => n + s.images, 0)
  let first = 0
  const over = (): boolean => Math.ceil((chars + head.length + out.length - first + 1) / 3) + images * 1600 > budget
  const replace = (i: number): void => {
    const next = elide(out[i])
    const size = measure(next)
    chars += size.chars - sizes[i].chars
    images += size.images - sizes[i].images
    sizes[i] = size
    out[i] = next
  }
  // Not within the latest turn: the model has not answered from those results yet.
  const latest = starts.length > 0 ? starts[starts.length - 1] : 0
  for (let i = 0; i < latest && over(); i++) {
    if (out[i].role === 'toolResult' && !isElided(out[i])) replace(i)
  }
  while (over()) {
    let next = first + 1
    while (next <= latest && out[next].role !== 'user') next++
    if (next > latest) break
    for (let i = first; i < next; i++) {
      chars -= sizes[i].chars
      images -= sizes[i].images
    }
    first = next
  }
  for (let i = latest; i < out.length - 6 && over(); i++) {
    if (out[i].role === 'toolResult' && !isElided(out[i])) replace(i)
  }
  return [...head, ...out.slice(first)]
}
