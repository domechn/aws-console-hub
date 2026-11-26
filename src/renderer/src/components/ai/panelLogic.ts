import type { AiEvent, ChatItem, ConversationSummary, ResourceCandidate, ResourceRef } from '../../../../shared/ai'
import type { Block } from '../../../../shared/cards'
import { restoreFailedSend, type draftStore } from './Composer'
import { turnActionsAt } from './MessageActions'
import { applyEvent } from '../../ai'

export function flushPendingDelta(items: ChatItem[], text: string, event: AiEvent): ChatItem[] {
  const before = text ? applyEvent(items, { type: 'text-delta', text }) : items
  return event.type === 'done' ? before : applyEvent(before, event)
}

export function forgetDraftScope<T>(drafts: Pick<ReturnType<typeof draftStore>, 'delete'>, resources: Map<string, T>, scope: string): void {
  drafts.delete(scope)
  resources.delete(scope)
}

export function mergeRunning(current: ReadonlySet<string>, list: ConversationSummary[]): ReadonlySet<string> {
  const next = new Set(current)
  for (const conversation of list) if (conversation.status?.running) next.add(conversation.id)
  return next
}

export function shouldFollowScroll(sticking: boolean, previousTop: number, top: number, gap: number): boolean {
  if (top < previousTop - 1) return false
  if (gap < 60) return true
  return sticking
}

export function itemPositions(items: ChatItem[]): { index: Map<ChatItem, number>; user: number[]; older: boolean[]; actions: Map<number, ReturnType<typeof turnActionsAt>> } {
  const index = new Map(items.map((item, i) => [item, i]))
  const user: number[] = []
  const older: boolean[] = []
  const actions = new Map<number, ReturnType<typeof turnActionsAt>>()
  let currentUser = -1
  let lastUser = -1
  const nextNonReply: (ChatItem | undefined)[] = []
  let next: ChatItem | undefined
  for (let i = items.length - 1; i >= 0; i--) {
    nextNonReply[i] = next
    if (items[i].kind !== 'replies') next = items[i]
  }
  for (let i = 0; i < items.length; i++) if (items[i].kind === 'user') lastUser = i
  for (let i = 0; i < items.length; i++) {
    if (items[i].kind === 'user') currentUser = i
    user[i] = currentUser
    older[i] = i < lastUser
    if (items[i].kind !== 'user' && items[i].kind !== 'replies' && (!nextNonReply[i] || nextNonReply[i]?.kind === 'user')) actions.set(i, turnActionsAt(items, i, currentUser))
  }
  return { index, user, older, actions }
}

export function modelWaitingText(state: { status: 'waiting' | 'retrying' | 'received'; startedAt: number } | undefined, now: number, previousNow = now - 1000): { visual: string; announcement: string } {
  if (!state || state.status === 'received') return { visual: '', announcement: '' }
  const elapsed = Math.max(0, Math.floor((now - state.startedAt) / 1000))
  if (state?.status === 'retrying') return { visual: '模型响应较慢，正在重试…', announcement: '模型响应较慢，正在重试' }
  const previous = Math.max(0, Math.floor((previousNow - state.startedAt) / 1000))
  const threshold = [30, 10].find((seconds) => previous < seconds && elapsed >= seconds)
  return { visual: `等待模型响应… ${elapsed} 秒`, announcement: threshold ? `等待模型响应 ${threshold} 秒` : '' }
}

export function historyConversationDeleted(message: string): boolean {
  return message.includes('对话不存在')
}

export function invalidatesHistoryReload(runId: number, type: AiEvent['type']): boolean {
  return type !== 'done' && (runId !== 0 || type === 'proposal-result' || type === 'proposal' || type === 'proposal-state' || type === 'approval' || type === 'note' || type === 'error')
}

export function restoreQueuedDraft(drafts: { get(key: string): string; set(key: string, text: string): void }, current: string | null, target: string, text: string): string | null {
  const restored = restoreFailedSend(drafts.get(target), text)
  drafts.set(target, restored)
  return target === current ? restored : null
}

export function mergeQueuedResources(current: ResourceCandidate[], refs: ResourceRef[], known: ResourceCandidate[] = []): ResourceCandidate[] {
  const result = [...current]
  for (const ref of refs) if (!result.some((r) => r.type === ref.type && r.id === ref.id && r.region === ref.region)) {
    const label = known.find((r) => r.type === ref.type && r.id === ref.id && r.region === ref.region)?.label ?? ref.id
    result.push({ ...ref, label })
  }
  return result.slice(0, 5)
}

export function removeQueuedPreview(items: ChatItem[], preview: ChatItem): ChatItem[] {
  return items.filter((item) => item !== preview)
}

export function resultChange(items: ChatItem[], id: string): Extract<Block, { type: 'change' }> | null {
  const result = items.find((i) => i.kind === 'card' && i.id === id)
  if (result?.kind !== 'card' || result.card?.origin !== 'system' || !result.card.title?.startsWith('已执行') || !id.startsWith('r-')) return null
  const proposal = items.find((i) => i.kind === 'proposal' && i.proposal.id === id.slice(2))
  if (proposal?.kind !== 'proposal' || proposal.proposal.card.origin !== 'system') return null
  return proposal.proposal.card.blocks.find((b): b is Extract<Block, { type: 'change' }> => b.type === 'change' && !!b.rows?.length) ?? null
}

export function resultChanges(items: ChatItem[]): Map<string, Extract<Block, { type: 'change' }>> {
  const proposals = new Map(items.flatMap((item) => item.kind === 'proposal' ? [[item.proposal.id, item.proposal] as const] : []))
  const changes = new Map<string, Extract<Block, { type: 'change' }>>()
  for (const item of items) {
    if (item.kind !== 'card' || !item.id.startsWith('r-') || item.card?.origin !== 'system' || !item.card.title?.startsWith('已执行')) continue
    const proposal = proposals.get(item.id.slice(2))
    if (proposal?.card.origin !== 'system') continue
    const change = proposal.card.blocks.find((block): block is Extract<Block, { type: 'change' }> => block.type === 'change' && !!block.rows?.length)
    if (change) changes.set(item.id, change)
  }
  return changes
}

export function pendingDecisionCount(items: ChatItem[], now = Date.now()): number {
  return items.filter((i) => i.kind === 'approval' && i.approval.state === 'pending' && i.approval.expiresAt > now || i.kind === 'proposal' && i.proposal.state === 'pending' && i.proposal.expiresAt > now).length
}

export function cardDisabledState(busy: boolean, pending: boolean, regenerating: boolean): { message: boolean; card: boolean } {
  return { message: busy || pending || regenerating, card: regenerating }
}

export function regenerationOrdinal(item: ChatItem | undefined): number | null {
  return item?.kind === 'user' && !item.cardAction && item.ordinal !== undefined ? item.ordinal : null
}

export function regenerationPreview(items: ChatItem[], index: number, text: string): ChatItem[] {
  const earlier = items.slice(0, index)
  const proposals = new Set(earlier.flatMap((i) => i.kind === 'proposal' ? [i.proposal.id] : []))
  const kept = items.slice(index + 1).filter((i) => i.kind === 'card' && i.card?.origin === 'system' && i.id.startsWith('r-') && proposals.has(i.id.slice(2)))
  const selected = items[index]
  return selected?.kind === 'user' ? [...earlier, ...kept, { ...selected, text }] : items
}

export function liveStatus(pending: string | null, busy: boolean, justExecuted: boolean): string {
  return pending || (busy ? '正在回答' : justExecuted ? '提案执行成功' : '回答完成')
}
