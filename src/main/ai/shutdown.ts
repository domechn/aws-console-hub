import { closeAiDb } from './db'
import type { SqlDatabase } from './db'

export function closeOnQuit(db: SqlDatabase): void {
  try { closeAiDb(db) }
  catch (err) { console.error('AI database close failed:', err instanceof Error ? err.message : err) }
}
