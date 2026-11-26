import type { AccountStore } from './accounts'

type Cleanup = {
  recents: { removeAccount(id: string): void }
  ai: { clearAccount(id: string): void }
  forgetSession(id: string): Promise<void>
}

/** Idempotent so cleanup can be retried even when the account row is already gone. */
export async function deleteAccountAndCleanup(accounts: AccountStore, id: string, cleanup: Cleanup): Promise<{ accounts: ReturnType<AccountStore['list']>; error?: string }> {
  accounts.remove(id)
  let failed = false
  try { cleanup.recents.removeAccount(id) } catch { failed = true }
  try { cleanup.ai.clearAccount(id) } catch { failed = true }
  try { await cleanup.forgetSession(id) } catch { failed = true }
  return { accounts: accounts.list(), ...(failed && { error: '账号已删除，但部分数据清理失败；请重试清理' }) }
}
