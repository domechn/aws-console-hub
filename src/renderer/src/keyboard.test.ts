import { expect, it } from 'vitest'
import { isComposingKey } from './keyboard'

it('ignores IME commit and cancel keys in palette and account switcher', () => {
  expect(isComposingKey({ isComposing: true, keyCode: 13 })).toBe(true)
  expect(isComposingKey({ isComposing: false, keyCode: 229 })).toBe(true)
  expect(isComposingKey({ isComposing: false, keyCode: 13 })).toBe(false)
})
