import { describe, expect, it, vi } from 'vitest'

const command = vi.hoisted(() => vi.fn())
vi.mock('./credentialCommand', async (importOriginal) => ({
  ...await importOriginal<typeof import('./credentialCommand')>(),
  runCredentialCommand: command
}))

const { clearCredentialCache, getAccountCredentials } = await import('./federation')
const account = {
  id: 'base-test', kind: 'base', name: 'Base', accountId: '111122223333',
  role: 'Admin', defaultRegion: 'us-east-1', command: 'fake'
} as never
const creds = {
  AccessKeyId: 'FAKE', SecretAccessKey: 'FAKE', SessionToken: 'FAKE',
  Expiration: '2030-01-01T00:00:00Z'
}

describe('getAccountCredentials', () => {
  it('shares an in-flight command and does not cache a result after clearing', async () => {
    clearCredentialCache('base-test')
    let resolve!: (value: typeof creds) => void
    command.mockImplementation(() => new Promise<typeof creds>((done) => { resolve = done }))
    const first = getAccountCredentials(account, undefined, true)
    const second = getAccountCredentials(account, undefined, false)
    expect(command).toHaveBeenCalledTimes(1)
    clearCredentialCache('base-test')
    resolve(creds)
    await expect(first).resolves.toEqual(creds)
    await expect(second).resolves.toEqual(creds)
    command.mockResolvedValue(creds)
    await getAccountCredentials(account, undefined)
    expect(command).toHaveBeenCalledTimes(2)
  })
})
