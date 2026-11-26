import { createContext, memo, useContext } from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { isConsoleUrl } from '../../../../shared/consoleUrl'
import { ErrorBoundary } from '../ErrorBoundary'

/** Only web links are clickable (console pages only, in cards), and main still decides where they open (ai:open-link). */
export function safeHref(href: string | undefined, consoleOnly = false): string | null {
  if (!href) return null
  try {
    if (consoleOnly) return isConsoleUrl(href) ? href : null
    return ['https:', 'http:'].includes(new URL(href).protocol) ? href : null
  } catch {
    return null
  }
}

interface Props {
  text: string
  onLink: (url: string) => void
  /** Card markdown (§10.4): links other than console pages show as plain text. */
  consoleOnly?: boolean
}

/**
 * Model output is untrusted. Raw HTML is dropped (skipHtml, no rehype-raw), images are not rendered (a remote
 * image would be a beacon, and CSP blocks it anyway), and links go through main instead of navigating.
 */
const LinkContext = createContext<{ onLink: (url: string) => void; consoleOnly: boolean }>({ onLink: () => {}, consoleOnly: false })
function Link({ href, children }: { href?: string; children?: React.ReactNode }): React.JSX.Element {
  const { onLink, consoleOnly } = useContext(LinkContext)
  const url = safeHref(href, consoleOnly)
  if (!url) return <span>{children}</span>
  return <a href={url} title={url} onClick={(e) => { e.preventDefault(); onLink(url) }}>{children}</a>
}
const components: Components = {
  img: () => null,
  table: ({ children }) => <div className="md-table"><table>{children}</table></div>,
  a: Link
}
const plugins = [remarkGfm]

function excessiveNesting(text: string): boolean {
  return text.split('\n').some((line) => {
    let count = 0
    for (const _ of line.matchAll(/(?:^|[\s>])(?:>|[-+*]\s|\d+[.)]\s)/g)) {
      if (++count > 200) return true
    }
    return false
  })
}

export const Markdown = memo(function Markdown({ text, onLink, consoleOnly }: Props): React.JSX.Element {
  if (excessiveNesting(text)) return <div className="md"><pre>{text}</pre></div>
  return (
    <div className="md">
      <LinkContext.Provider value={{ onLink, consoleOnly: Boolean(consoleOnly) }}>
        <ErrorBoundary resetKey={text} fallback={<pre>{text}</pre>}>
          <ReactMarkdown remarkPlugins={plugins} skipHtml components={components}>{text}</ReactMarkdown>
        </ErrorBoundary>
      </LinkContext.Provider>
    </div>
  )
})
