import { expect, it, vi } from 'vitest'

vi.stubGlobal('window', { api: { ai: {} } })
const { parseBudgetAmount } = await import('./AiDataSettings')

it('keeps invalid budget input from turning into an unlimited cap', () => {
  expect(parseBudgetAmount('1,5', 1e6)).toBeUndefined()
  expect(parseBudgetAmount('5M', 1e6)).toBeUndefined()
  expect(parseBudgetAmount('0', 1e6)).toBeUndefined()
  expect(parseBudgetAmount('')).toBeNull()
  expect(parseBudgetAmount('1.5', 1e6)).toBe(1_500_000)
})
