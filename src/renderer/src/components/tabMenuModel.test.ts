import { describe, expect, it } from 'vitest'
import { tabMenuModel, tabMenuPosition } from './tabMenuModel'

describe('tab menu model', () => {
  it('enables only actions that have tabs to close', () => {
    expect(tabMenuModel(0, 1)).toEqual({ close: false, others: false, right: false, all: true })
    expect(tabMenuModel(0, 3)).toEqual({ close: true, others: true, right: true, all: true })
    expect(tabMenuModel(2, 3)).toEqual({ close: true, others: true, right: false, all: true })
    expect(tabMenuModel(-1, 3)).toEqual({ close: false, others: false, right: false, all: false })
  })
})

it('flips the menu inside the window and hides console only when overlapping it', () => {
  expect(tabMenuPosition(790, 550, 800, 600, 52)).toEqual({ x: 588, y: 402, overlap: true })
  expect(tabMenuPosition(100, 52, 800, 600, 52)).toEqual({ x: 100, y: 52, overlap: true })
  expect(tabMenuPosition(100, 5, 800, 600, 52)).toEqual({ x: 100, y: 5, overlap: true })
  expect(tabMenuPosition(100, 200, 800, 600, 400)).toEqual({ x: 100, y: 200, overlap: false })
})
