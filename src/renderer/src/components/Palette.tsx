import { useEffect, useMemo, useRef, useState } from 'react'
import type { AwsAccount, RecentResource } from '../../../shared/types'
import { DEFAULT_SERVICE_IDS, REGIONS, SERVICES, type ServiceDef } from '../../../shared/catalog'
import { rankServices, scoreQuery } from '../../../shared/fuzzy'
import { isComposingKey } from '../keyboard'
import { badgeColor, relativeTime } from './ResourceList'

interface Props {
  accounts: AwsAccount[]
  activeAccount: AwsAccount | null
  recents: RecentResource[]
  onClose: () => void
  onSwitchAccount: (id: string) => void
  onOpenUrl: (accountId: string, url: string) => void
  onOpenRecent: (r: RecentResource) => void
}

export interface PaletteItem {
  /** `<kind>:<id>`; the kind ('service' | 'recent' | 'account') is logged with palette-pick. */
  id: string
  badge: string
  badgeColor: string
  title: string
  subtitle: string
  run: () => void
}

export interface PaletteSection {
  key: 'service' | 'recent' | 'account'
  title: string
  items: PaletteItem[]
}

type Handlers = Pick<Props, 'accounts' | 'activeAccount' | 'recents' | 'onSwitchAccount' | 'onOpenUrl' | 'onOpenRecent'>

const MAX_SERVICES = 10
const MAX_FREQUENT = 8
const MAX_RECENTS = 6
const MAX_ACCOUNTS = 5

const SERVICE_BY_ID = new Map(SERVICES.map((s) => [s.id, s]))
/** Console path segment → first catalog entry on it, for recents recorded as plain pages ("vpcconsole"). */
const SERVICE_BY_SEGMENT = new Map<string, ServiceDef>()
for (const s of [...SERVICES].reverse()) SERVICE_BY_SEGMENT.set(new URL(s.url('us-east-1')).pathname.split('/')[1], s)

/** The user's own services (most recents first, then most recent), topped up with the defaults. */
function frequentServices(recents: RecentResource[]): ServiceDef[] {
  const counts = new Map<ServiceDef, number>()
  for (const r of [...recents].sort((a, b) => b.lastVisited - a.lastVisited)) {
    const s = SERVICE_BY_ID.get(r.service) ?? SERVICE_BY_SEGMENT.get(r.service)
    if (s) counts.set(s, (counts.get(s) ?? 0) + 1)
  }
  const used = [...counts].sort((a, b) => b[1] - a[1]).map(([s]) => s)
  const defaults = DEFAULT_SERVICE_IDS.map((id) => SERVICE_BY_ID.get(id)).filter((s) => s !== undefined)
  return [...new Set([...used, ...defaults])].slice(0, MAX_FREQUENT)
}

/** The palette's rows: services first, then recents, then accounts; empty sections are dropped. Pure, so it is testable. */
export function buildPalette(query: string, h: Handlers): PaletteSection[] {
  const { accounts, activeAccount, recents } = h
  const accountName = (id: string): string => accounts.find((a) => a.id === id)?.name ?? '未知账号'

  // Pull region / account override tokens out of the query, e.g. "prod lambda tokyo".
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  let regionOverride: string | null = null
  let accountOverride: AwsAccount | null = null
  const rest: string[] = []
  for (const token of tokens) {
    if (!regionOverride) {
      const region = REGIONS.find((r) => r.id === token || r.keywords.includes(token))
      if (region) {
        regionOverride = region.id
        continue
      }
    }
    if (!accountOverride) {
      const account = accounts.find((a) => a.name.toLowerCase() === token || a.accountId === token)
      if (account) {
        accountOverride = account
        continue
      }
    }
    rest.push(token)
  }
  const q = rest.join(' ')
  const target = accountOverride ?? activeAccount ?? accounts[0] ?? null

  const services: PaletteItem[] = []
  if (target) {
    const region = regionOverride ?? target.defaultRegion
    const matched = q ? rankServices(q, SERVICES).slice(0, MAX_SERVICES).map((r) => r.service) : frequentServices(recents)
    for (const service of matched) {
      services.push({
        id: `service:${service.id}`,
        badge: service.label.slice(0, 2).toUpperCase(),
        badgeColor: badgeColor(service.label),
        title: service.label,
        subtitle: `打开 · ${target.name} · ${service.global ? 'global' : region}${service.category ? ` · ${service.category}` : ''}`,
        run: () => h.onOpenUrl(target.id, service.url(region))
      })
    }
  }

  const recentItems = recents
    .map((r) => {
      const score = q
        ? scoreQuery(q, [r.displayName ?? '', r.name, r.serviceLabel, r.resourceType, accountName(r.accountId), r.region])
        : 0
      return { r, score: score < 0 ? -1 : score + (r.pinned ? 15 : 5) }
    })
    .filter((x) => x.score >= 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_RECENTS)
    .map(({ r }) => ({
      id: `recent:${r.key}`,
      badge: r.serviceLabel.slice(0, 2).toUpperCase(),
      badgeColor: badgeColor(r.serviceLabel),
      title: r.displayName || r.name,
      subtitle: `${r.pinned ? '★ ' : ''}${r.displayName ? `${r.name} · ` : ''}${accountName(r.accountId)} · ${r.region} · ${relativeTime(r.lastVisited)}`,
      run: () => h.onOpenRecent(r)
    }))

  // Accounts only when asked for; the whole query counts, so "prod" alone offers switching to prod.
  const accountQuery = tokens.join(' ')
  const accountItems = accountQuery
    ? accounts
        .map((account) => ({ account, score: scoreQuery(accountQuery, [account.name, account.accountId, account.role]) }))
        .filter((x) => x.score >= 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, MAX_ACCOUNTS)
        .map(({ account }) => ({
          id: `account:${account.id}`,
          badge: '⇄',
          badgeColor: account.color,
          title: `切换到 ${account.name}`,
          subtitle: `${account.accountId} · ${account.role}`,
          run: () => h.onSwitchAccount(account.id)
        }))
    : []

  const sections: PaletteSection[] = [
    { key: 'service', title: q ? '服务与功能' : '服务与功能 · 常用', items: services },
    { key: 'recent', title: '最近访问的资源', items: recentItems },
    { key: 'account', title: '切换账号', items: accountItems }
  ]
  return sections.filter((s) => s.items.length > 0)
}

export function Palette({
  accounts,
  activeAccount,
  recents,
  onClose,
  onSwitchAccount,
  onOpenUrl,
  onOpenRecent
}: Props): React.JSX.Element {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const picked = useRef(false)
  const lastState = useRef({ query: '', results: 0 })

  useEffect(() => inputRef.current?.focus(), [])

  const sections = useMemo(
    () => buildPalette(query, { accounts, activeAccount, recents, onSwitchAccount, onOpenUrl, onOpenRecent }),
    [query, accounts, activeAccount, recents, onOpenRecent, onOpenUrl, onSwitchAccount]
  )
  // One keyboard order across sections; headers are not items, so the arrows never land on them.
  const items = useMemo(() => sections.flatMap((s) => s.items), [sections])

  useEffect(() => setSelected(0), [query])

  useEffect(() => {
    lastState.current = { query, results: items.length }
  }, [query, items.length])

  // A query typed and then abandoned is the clearest "missing quick action"
  // signal there is, so it gets logged too.
  useEffect(
    () => () => {
      if (picked.current || !lastState.current.query.trim()) return
      window.api.logAction({ type: 'palette-miss', ...lastState.current })
    },
    []
  )

  const run = (item: PaletteItem, index: number): void => {
    picked.current = true
    window.api.logAction({
      type: 'palette-pick',
      query,
      kind: item.id.split(':')[0],
      id: item.id,
      index,
      results: items.length
    })
    item.run()
  }

  useEffect(() => {
    listRef.current
      ?.querySelector('.palette-item.selected')
      ?.scrollIntoView({ block: 'nearest' })
  }, [selected])

  const onKeyDown = (e: React.KeyboardEvent): void => {
    if (isComposingKey(e.nativeEvent)) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelected((s) => Math.min(s + 1, items.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelected((s) => Math.max(s - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const item = items[selected]
      if (item) run(item, selected)
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    }
  }

  return (
    <div className="backdrop palette-backdrop" onMouseDown={onClose}>
      <div className="palette" onMouseDown={(e) => e.stopPropagation()}>
        <input
          ref={inputRef}
          value={query}
          placeholder="搜索服务 / 账号 / 资源，例如：prod lambda tokyo"
          role="combobox"
          aria-label="快速跳转"
          aria-expanded={items.length > 0}
          aria-controls="palette-list"
          aria-activedescendant={items[selected] ? `palette-opt-${selected}` : undefined}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
        />
        <div className="palette-list" id="palette-list" role="listbox" aria-label="快速跳转结果" ref={listRef}>
          {sections.map((section) => (
            <div key={section.key} role="group" aria-label={section.title}>
              <div className="palette-section" role="presentation" aria-hidden="true">
                {section.title}
              </div>
              {section.items.map((item) => {
                const i = items.indexOf(item)
                return (
                  <div
                    key={item.id}
                    id={`palette-opt-${i}`}
                    role="option"
                    aria-selected={i === selected}
                    className={'palette-item' + (i === selected ? ' selected' : '')}
                    onMouseEnter={() => setSelected(i)}
                    onClick={() => run(item, i)}
                  >
                    <span className="badge" style={{ background: item.badgeColor }}>
                      {item.badge}
                    </span>
                    <div className="palette-meta">
                      <div className="palette-title">{item.title}</div>
                      <div className="palette-sub">{item.subtitle}</div>
                    </div>
                    {i === selected && <span className="enter-hint">↵</span>}
                  </div>
                )
              })}
            </div>
          ))}
          {items.length === 0 && <div className="empty-hint">没有匹配结果</div>}
        </div>
        <div className="palette-footer">
          <span>↑↓ 选择</span>
          <span>↵ 打开</span>
          <span>esc 关闭</span>
          <span className="tip">支持缩写：sm / cw / cfn / ddb …　region 词：tokyo / pdx / us-east-1</span>
        </div>
      </div>
    </div>
  )
}
