import type { MenuItemConstructorOptions } from 'electron'

export function appMenuTemplate(platform: string, packaged: boolean): MenuItemConstructorOptions[] {
  return [
    platform === 'darwin'
      ? { role: 'appMenu' }
      : { label: 'File', submenu: [{ role: 'quit' }] },
    { role: 'editMenu' },
    { label: 'View', submenu: [
      { role: 'resetZoom' },
      { role: 'zoomIn' },
      { role: 'zoomOut' },
      ...(!packaged ? [{ type: 'separator' as const }, { role: 'toggleDevTools' as const }] : [])
    ] },
    { role: 'windowMenu' }
  ]
}
