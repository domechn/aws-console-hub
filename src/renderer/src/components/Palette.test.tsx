import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import type { AwsAccount, RecentResource } from '../../../shared/types'
import { buildPalette, Palette } from './Palette'

const account = (id: string, name: string, defaultRegion = 'us-east-1'): AwsAccount => ({ id, kind: 'base', name, accountId: id.padStart(12, '1'), role: 'Admin', command: 'x', defaultRegion, color: '#123456' })
const accounts = [account('a1', 'dev'), account('a2', 'prod', 'eu-west-1')]
const recent = (name: string, service: string, extra: Partial<RecentResource> = {}): RecentResource => ({
  key: `a1|${service}|us-east-1|t|${name}`, accountId: 'a1', service, serviceLabel: service.toUpperCase(), region: 'us-east-1', resourceType: 'Table', name, url: `https://us-east-1.console.aws.amazon.com/${service}/x`, lastVisited: 1, pinned: false, ...extra
})
const recents = [recent('orders-table', 'dynamodb'), recent('payments-api', 'lambda', { pinned: true })]

function setup(query: string) {
  const h = { accounts, activeAccount: accounts[0], recents, onSwitchAccount: vi.fn(), onOpenUrl: vi.fn(), onOpenRecent: vi.fn() }
  const sections = buildPalette(query, h)
  return { h, sections, items: sections.flatMap((s) => s.items) }
}

describe('Palette', () => {
  it('renders services before recents, headers outside the option order', () => {
    const html = renderToStaticMarkup(<Palette {...setup('').h} onClose={() => {}} />)
    expect(html.indexOf('服务与功能')).toBeGreaterThan(-1)
    expect(html.indexOf('服务与功能')).toBeLessThan(html.indexOf('最近访问的资源'))
    expect(html).toContain('role="listbox"')
    expect(html).not.toContain('切换账号') // accounts only when the query matches
    const options = [...html.matchAll(/role="option"[^>]*/g)].length
    const ids = [...html.matchAll(/id="palette-opt-(\d+)"/g)].map((m) => Number(m[1]))
    // One continuous 0..n-1 order across sections: arrow keys step item to item and skip the headers.
    expect(ids).toEqual([...Array(options).keys()])
    expect(html.match(/class="palette-section"[^>]*/g)?.every((h) => !h.includes('option'))).toBe(true)
  })

  it('empty query: the user\'s own services first, then defaults; pinned recents before others', () => {
    const { sections } = setup('')
    expect(sections.map((s) => s.key)).toEqual(['service', 'recent'])
    expect(sections[0].items.slice(0, 2).map((i) => i.id)).toEqual(['service:dynamodb', 'service:lambda'])
    expect(sections[0].items).toHaveLength(8)
    expect(sections[1].items.map((i) => i.id)).toEqual([`recent:${recents[1].key}`, `recent:${recents[0].key}`])
  })

  it('"sm" lists Secrets Manager and Systems Manager first; Enter runs the first item', () => {
    const { h, items } = setup('sm')
    expect(items.slice(0, 2).map((i) => i.title)).toEqual(['Secrets Manager', 'Systems Manager'])
    items[0].run()
    expect(h.onOpenUrl).toHaveBeenCalledWith('a1', 'https://us-east-1.console.aws.amazon.com/secretsmanager/listsecrets?region=us-east-1')
  })

  it('keeps account and region overrides: "prod lambda tokyo"', () => {
    const { h, items } = setup('prod lambda tokyo')
    expect(items[0].id).toBe('service:lambda')
    items[0].run()
    expect(h.onOpenUrl).toHaveBeenCalledWith('a2', 'https://ap-northeast-1.console.aws.amazon.com/lambda/home?region=ap-northeast-1#/functions')
  })

  it('a query matching only a recent shows just that section; an account name offers switching', () => {
    expect(setup('orders').sections.map((s) => [s.key, s.items.length])).toEqual([['recent', 1]])
    const { h, sections } = setup('prod')
    const sw = sections.find((s) => s.key === 'account')!.items
    expect(sw.map((i) => i.id)).toEqual(['account:a2'])
    sw[0].run()
    expect(h.onSwitchAccount).toHaveBeenCalledWith('a2')
  })
})
