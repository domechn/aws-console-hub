import { expect, it } from 'vitest'
import { appMenuTemplate } from './appMenu'

it('uses native app menu only on macOS and offers zoom without reload', () => {
  const mac = appMenuTemplate('darwin', false)
  const other = appMenuTemplate('linux', true)
  expect(mac[0].role).toBe('appMenu')
  expect(other[0].label).toBe('File')
  expect(other[0].submenu).toMatchObject([{ role: 'quit' }])
  const view = other.find((item) => item.label === 'View')
  expect(view?.submenu).toMatchObject([
    { role: 'resetZoom' },
    { role: 'zoomIn' },
    { role: 'zoomOut' }
  ])
  expect(JSON.stringify(other)).not.toContain('reload')
  expect(JSON.stringify(other)).not.toContain('toggleDevTools')
  expect(JSON.stringify(mac)).toContain('toggleDevTools')
})
