export const isMac = /^(darwin|mac)/i.test(window.api.platform || (typeof navigator === 'undefined' ? '' : navigator.platform))
export const modifier = isMac ? '⌘' : 'Ctrl+'
