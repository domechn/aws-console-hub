export function tabMenuModel(index: number, length: number): { close: boolean; others: boolean; right: boolean; all: boolean } {
  if (index < 0 || index >= length) return { close: false, others: false, right: false, all: false }
  return {
    close: length > 1,
    others: length > 1,
    right: index < length - 1,
    all: length > 0
  }
}

export function tabMenuPosition(x: number, y: number, windowWidth: number, windowHeight: number, headerBottom: number): { x: number; y: number; overlap: boolean } {
  const width = 208
  const height = 148
  const left = Math.max(4, Math.min(x, windowWidth - width - 4))
  const top = Math.max(4, Math.min(y + height > windowHeight ? y - height : y, windowHeight - height - 4))
  return { x: left, y: top, overlap: top + height > headerBottom }
}
