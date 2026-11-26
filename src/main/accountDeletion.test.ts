import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { expect, it, vi } from 'vitest'

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'account-delete-'))
vi.mock('electron', () => ({ app: { getPath: () => dir } }))
const { AccountStore } = await import('./accounts')
const { deleteAccountAndCleanup } = await import('./accountDeletion')

it('reports the changed list after AI cleanup fails and permits a retry', async () => {
  fs.rmSync(path.join(dir, 'accounts.json'), { force: true })
  const accounts = new AccountStore()
  const account = accounts.save({ kind: 'base', name: 'Test', accountId: '111122223333', role: 'Admin', defaultRegion: 'us-east-1', command: 'fake' })
  const clear = vi.fn().mockImplementationOnce(() => { throw new Error('temporary failure') })
  const forget = vi.fn(async () => {})
  const cleanup = { recents: { removeAccount: () => {} }, ai: { clearAccount: clear }, forgetSession: forget }
  const first = await deleteAccountAndCleanup(accounts, account.id, cleanup)
  expect(first.accounts).toEqual([])
  expect(first.error).toBeTruthy()
  expect(forget).toHaveBeenCalledWith(account.id)
  const retry = await deleteAccountAndCleanup(accounts, account.id, cleanup)
  expect(retry).toEqual({ accounts: [] })
  expect(clear).toHaveBeenCalledTimes(2)
})
