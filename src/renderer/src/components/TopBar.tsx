import { useEffect, useRef, useState } from 'react'
import type { AwsAccount, NavState } from '../../../shared/types'
import { IconBack, IconChevronDown, IconClose, IconForward, IconHistory, IconKey, IconReload } from './icons'
import { modifier } from '../platform'
import { tabMenuModel, tabMenuPosition } from './tabMenuModel'

interface Props {
  account: AwsAccount | null
  navState: NavState | undefined
  /** A login for the account is in flight (before any tab has started loading). */
  federating: boolean
  /** Logging in or the active tab loading: drives the progress bar. */
  busy: boolean
  onRelogin: (account: AwsAccount) => void
  onOpenSwitcher: () => void
  /** Label of the switcher shortcut, e.g. "⌘⇧A". */
  switcherShortcut: string
  recentsOpen: boolean
  onToggleRecents: () => void
  /** Label of the recents shortcut, e.g. "⌘J". */
  recentsShortcut: string
  aiOpen: boolean
  onToggleAi: () => void
  /** Label of the assistant shortcut, e.g. "⌘I". */
  aiShortcut: string
  onTabMenuOverlap: (overlap: boolean) => void
}

/**
 * Window header: account switcher, console navigation, the active account's tabs and actions.
 * Doubles as the window drag region, so every control opts back out of it.
 */
export function TopBar({
  account,
  navState,
  federating,
  busy,
  onRelogin,
  onOpenSwitcher,
  switcherShortcut,
  recentsOpen,
  onToggleRecents,
  recentsShortcut,
  aiOpen,
  onToggleAi,
  aiShortcut,
  onTabMenuOverlap
}: Props): React.JSX.Element {
  const [menu, setMenu] = useState<{ tabId: number; x: number; y: number } | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const tabRef = useRef<HTMLElement | null>(null)
  const pendingActionFocus = useRef<NavState | undefined>(undefined)
  const closeMenu = (afterAction = false): void => {
    setMenu(null)
    onTabMenuOverlap(false)
    if (afterAction) pendingActionFocus.current = navState
    requestAnimationFrame(() => {
      const target = tabRef.current?.isConnected ? tabRef.current : document.querySelector<HTMLElement>('.tab.active')
      target?.focus()
    })
  }
  const openMenu = (tabId: number, x: number, y: number, target: HTMLElement): void => {
    tabRef.current = target
    const position = tabMenuPosition(x, y, window.innerWidth, window.innerHeight, target.closest('.topbar')!.getBoundingClientRect().bottom)
    setMenu({ tabId, x: position.x, y: position.y })
    onTabMenuOverlap(position.overlap)
  }
  useEffect(() => {
    if (!menu) return
    menuRef.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus()
    const outside = (e: PointerEvent): void => {
      if (!menuRef.current?.contains(e.target as Node)) closeMenu()
    }
    const scroll = (): void => closeMenu()
    const blur = (): void => closeMenu()
    window.addEventListener('pointerdown', outside, true)
    window.addEventListener('scroll', scroll, true)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('pointerdown', outside, true)
      window.removeEventListener('scroll', scroll, true)
      window.removeEventListener('blur', blur)
    }
  }, [menu])
  useEffect(() => {
    if (!pendingActionFocus.current || pendingActionFocus.current === navState || menu) return
    pendingActionFocus.current = undefined
    requestAnimationFrame(() => {
      const target = tabRef.current?.isConnected ? tabRef.current : document.querySelector<HTMLElement>('.tab.active')
      target?.focus()
    })
  }, [navState?.activeTabId, navState?.tabs, menu])

  const menuIndex = navState?.tabs.findIndex((tab) => tab.id === menu?.tabId) ?? -1
  useEffect(() => {
    if (menu && (menuIndex < 0 || navState?.accountId !== account?.id)) closeMenu()
  }, [account?.id, menuIndex, navState?.accountId])
  const enabled = tabMenuModel(menuIndex, navState?.tabs.length ?? 0)
  const actions = menu ? [
    { label: '关闭标签', enabled: enabled.close, run: () => window.api.closeTab(menu.tabId) },
    { label: '关闭其他标签', enabled: enabled.others, run: () => window.api.closeOtherTabs(menu.tabId) },
    { label: '关闭右侧标签', enabled: enabled.right, run: () => window.api.closeRightTabs(menu.tabId) },
    { label: '关闭所有标签', enabled: enabled.all, run: () => window.api.closeAllTabs(menu.tabId) }
  ] : []
  const menuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>): void => {
    if (e.key === 'Escape') { e.preventDefault(); closeMenu(); return }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return
    e.preventDefault()
    const items = [...menuRef.current!.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')]
    const current = items.indexOf(document.activeElement as HTMLButtonElement)
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1
      : (current + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length
    items[next]?.focus()
  }
  return (
    <header className="topbar">
      <button
        className={'account-switch' + (account ? '' : ' empty')}
        title={
          (account ? `${account.name}\n${account.accountId} · ${account.role} · ${account.defaultRegion}\n` : '') +
          `切换账号（${switcherShortcut}）`
        }
        onClick={onOpenSwitcher}
      >
        {account && <span className="dot" style={{ background: account.color }} />}
        <span className="switch-name">{account ? account.name : '选择账号'}</span>
        {busy && <span className="spinner" />}
        <IconChevronDown />
      </button>

      <span className="topbar-divider" />

      <div className="topbar-nav">
        <button
          className="topbar-btn"
          title="后退"
          disabled={!navState?.canGoBack}
          onClick={() => window.api.goBack()}
        >
          <IconBack />
        </button>
        <button
          className="topbar-btn"
          title="前进"
          disabled={!navState?.canGoForward}
          onClick={() => window.api.goForward()}
        >
          <IconForward />
        </button>
        <button
          className="topbar-btn"
          title="刷新"
          disabled={!account}
          onClick={() => window.api.reloadView()}
        >
          <IconReload />
        </button>
      </div>

      {/* The strip itself stays a drag handle; only the tabs opt out. */}
      <div className="tabstrip">
        {account &&
          navState?.tabs.map((tab) => (
            <div
              key={tab.id}
              role="button"
              tabIndex={0}
              aria-label={`切换标签页：${tab.title || '新标签页'}`}
              className={'tab' + (tab.id === navState.activeTabId ? ' active' : '')}
              title={`${tab.title}\n${tab.url}`}
              onClick={() => window.api.activateTab(tab.id)}
              onKeyDown={(e) => {
                if (e.target !== e.currentTarget) return
                if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
                  e.preventDefault()
                  const r = e.currentTarget.getBoundingClientRect()
                  openMenu(tab.id, r.left, r.bottom, e.currentTarget)
                } else if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  window.api.activateTab(tab.id)
                }
              }}
              onContextMenu={(e) => { e.preventDefault(); openMenu(tab.id, e.clientX, e.clientY, e.currentTarget) }}
              onAuxClick={(e) => e.button === 1 && window.api.closeTab(tab.id)}
            >
              {(tab.loading || (federating && tab.id === navState.activeTabId)) && (
                <span className="spinner" />
              )}
              <span className="tab-title">{tab.title || '新标签页'}</span>
              {navState.tabs.length > 1 && (
                <button
                  className="tab-close"
                  title={`关闭标签页（${modifier}W）`}
                  onClick={(e) => {
                    e.stopPropagation()
                    window.api.closeTab(tab.id)
                  }}
                >
                  <IconClose />
                </button>
              )}
            </div>
          ))}
      </div>
      {menu && menuIndex >= 0 && (
        <div
          ref={menuRef}
          className="tab-context-menu"
          role="menu"
          aria-label="标签页操作"
          style={{ left: menu.x, top: menu.y }}
          onKeyDown={menuKeyDown}
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) closeMenu() }}
        >
          {actions.map((action) => (
            <button
              key={action.label}
              role="menuitem"
              disabled={!action.enabled}
              onClick={() => { action.run(); closeMenu(true) }}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}

      <button
        className={'topbar-btn' + (recentsOpen ? ' on' : '')}
        title={`${recentsOpen ? '隐藏' : '显示'}最近访问（${recentsShortcut}）`}
        onClick={onToggleRecents}
      >
        <IconHistory />
      </button>

      <button
        className="topbar-btn"
        title="重新登录"
        disabled={!account}
        onClick={() => account && onRelogin(account)}
      >
        <IconKey />
      </button>

      <button
        className={'topbar-btn ai-btn' + (aiOpen ? ' on' : '')}
        title={`AI 助手（${aiShortcut}）`}
        aria-pressed={aiOpen}
        onClick={onToggleAi}
      >
        ✦ AI
      </button>

      {busy && <div className="progress" role="progressbar" aria-label="加载中" />}
    </header>
  )
}
