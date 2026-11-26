import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { expect, it, vi } from 'vitest'

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-shutdown-'))
vi.mock('electron', () => ({ app: { getPath: () => dir } }))
const { openAiDb } = await import('./db')
const { closeOnQuit } = await import('./shutdown')

it('closes the database and checkpoints its WAL when quitting', () => {
  const file = path.join(dir, 'ai.sqlite')
  const db = openAiDb(file)
  db.exec("create table if not exists shutdown_test (value text); insert into shutdown_test values ('done')")
  expect(fs.existsSync(`${file}-wal`)).toBe(true)
  closeOnQuit(db)
  expect(fs.existsSync(`${file}-wal`)).toBe(false)
})
