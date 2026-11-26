import { createElement } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { ErrorBoundary } from './ErrorBoundary'
import { Markdown } from './ai/Markdown'

describe('ErrorBoundary', () => {
  it('recovers after resetKey changes', () => {
    const child = createElement('span', null, 'content')
    const boundary = new ErrorBoundary({ children: child, fallback: 'failed', resetKey: 'before' })
    boundary.state = { failed: true }
    boundary.setState = vi.fn((next) => { boundary.state = { ...boundary.state, ...next } }) as never
    Object.assign(boundary, { props: { children: child, fallback: 'failed', resetKey: 'after' } })
    boundary.componentDidUpdate({ children: child, fallback: 'failed', resetKey: 'before' })
    expect(boundary.render()).toBe(child)
  })

  it('keeps the child when the resetKey does not change', () => {
    const child = createElement('span', null, 'content')
    const boundary = new ErrorBoundary({ children: child, fallback: 'failed', resetKey: 'same' })
    boundary.setState = vi.fn() as never
    boundary.componentDidUpdate({ children: child, fallback: 'failed', resetKey: 'same' })
    expect(boundary.render()).toBe(child)
    expect(boundary.setState).not.toHaveBeenCalled()
  })

  it('does not key the markdown boundary to streamed text', () => {
    const render = Markdown.type as (props: { text: string; onLink: () => void }) => React.JSX.Element
    const first = render({ text: 'part', onLink: () => {} })
    const second = render({ text: 'part two', onLink: () => {} })
    const boundary = (element: typeof first) => {
      const provider = element.props.children
      return provider.props.children
    }
    expect(boundary(first).key).toBeNull()
    expect(boundary(second).key).toBeNull()
  })
})
