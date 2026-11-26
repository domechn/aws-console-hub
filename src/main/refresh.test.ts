import { describe, expect, it } from 'vitest'
import { REFRESH_IDLE_MS, REFRESH_LEAD_MS, REFRESH_RETRY_MS, completeRefresh, shouldRefresh } from './refresh'

const now = 1_000_000_000_000
const min = 60_000

describe('shouldRefresh', () => {
  it('waits until the session is close to lapsing', () => {
    expect(shouldRefresh(now, { expiresAt: now + REFRESH_LEAD_MS + min, lastUsedAt: now })).toBe(false)
    expect(shouldRefresh(now, { expiresAt: now + REFRESH_LEAD_MS - min, lastUsedAt: now })).toBe(true)
    // A brief lapse after sleep can still be renewed.
    expect(shouldRefresh(now, { expiresAt: now - min, lastUsedAt: now - min })).toBe(true)
    expect(shouldRefresh(now, { expiresAt: now - REFRESH_RETRY_MS - min, lastUsedAt: now })).toBe(false)
  })

  it('leaves idle or never-used accounts to expire', () => {
    expect(shouldRefresh(now, { expiresAt: now + min })).toBe(false)
    expect(shouldRefresh(now, { expiresAt: now + min, lastUsedAt: now - REFRESH_IDLE_MS - min })).toBe(false)
  })

  it('backs off between attempts', () => {
    const base = { expiresAt: now + min, lastUsedAt: now }
    expect(shouldRefresh(now, { ...base, lastAttemptAt: now - min })).toBe(false)
    expect(shouldRefresh(now, { ...base, lastAttemptAt: now - REFRESH_RETRY_MS })).toBe(true)
  })
})

describe('completeRefresh', () => {
  it('cleans a partition when the identity changes during the login', async () => {
    let current = true
    let finish!: (value: boolean) => void
    const login = new Promise<boolean>((resolve) => { finish = resolve })
    let cleared = 0
    let committed = 0
    const result = completeRefresh(() => current, () => login, async () => { cleared++ }, () => { committed++ })
    current = false
    finish(true)
    await result
    expect(cleared).toBe(1)
    expect(committed).toBe(0)
  })
})
