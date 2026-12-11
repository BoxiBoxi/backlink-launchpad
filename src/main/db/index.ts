import Database from 'better-sqlite3'
import { drizzle, type BetterSQLite3Database } from 'drizzle-orm/better-sqlite3'
import { join } from 'node:path'
import * as schema from './schema'
import { CATALOG_SEED, CATALOG_VERSION, seedKey } from '@core/catalogSeed'
import { PRIORITY_SQL } from '@core/ahrefs'

export type Db = BetterSQLite3Database<typeof schema>

let db: Db | null = null
let raw: Database.Database | null = null

export function initDb(dir: string): Db {
  const file = join(dir, 'backlinkbuilder.db')
  raw = new Database(file)
  raw.pragma('journal_mode = WAL')
  raw.pragma('foreign_keys = ON')
  for (const stmt of schema.MIGRATIONS) raw.exec(stmt)
  for (const [table, column, def] of schema.ADDED_COLUMNS) {
    const cols = raw.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]
    if (!cols.some((c) => c.name === column)) raw.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${def}`)
  }
  db = drizzle(raw, { schema })

  // Article sources were one per project in settings before the articles table: move them over once.
  const oldSources = raw.prepare("SELECT key, value FROM settings WHERE key LIKE 'articleSource:%'").all() as { key: string; value: string }[]
  for (const row of oldSources) {
    try {
      const s = JSON.parse(row.value)
      const projectId = Number(row.key.slice('articleSource:'.length))
      if (projectId && s.url && raw.prepare('SELECT 1 FROM projects WHERE id = ?').get(projectId)) {
        raw
          .prepare('INSERT INTO articles (project_id, url, title, byline, excerpt, markdown, word_count, headings, images, links, mode, fetched_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)')
          .run(projectId, s.url, s.title ?? '', s.byline ?? '', s.excerpt ?? '', s.markdown ?? '', s.wordCount ?? 0, s.headings ?? 0, s.images ?? 0, s.links ?? 0, s.mode ?? 'auto', s.fetchedAt ?? new Date().toISOString())
      }
    } catch {
      // unreadable: dropped
    }
    raw.prepare('DELETE FROM settings WHERE key = ?').run(row.key)
  }

  // Seed / extend the catalog once per CATALOG_VERSION. Sites are matched by hostname, so user edits are kept;
  // a site the user deleted comes back only when the version is bumped.
  const row = raw.prepare("SELECT value FROM settings WHERE key = 'catalogVersion'").get() as { value: string } | undefined
  if (Number(row?.value ?? 0) < CATALOG_VERSION) {
    const rows = raw.prepare('SELECT id, url, priority FROM sites').all() as { id: number; url: string; priority: number }[]
    const existing = new Map(rows.map((r) => [seedKey(r.url), r]))
    const missing = CATALOG_SEED.filter((s) => !existing.has(seedKey(s.url)))
    if (missing.length) db.insert(schema.sites).values(missing.map((s) => ({ ...s, topics: JSON.stringify(s.topics) }))).run()
    // Give existing rows the researched priority, unless the user already changed it from the default.
    const setPriority = raw.prepare('UPDATE sites SET priority = ?, priority_base = ? WHERE id = ? AND priority = 50 AND priority_manual = 0')
    for (const s of CATALOG_SEED) {
      const row = existing.get(seedKey(s.url))
      if (row && s.priority !== 50) setPriority.run(s.priority, s.priority, row.id)
    }
    // Auto-post channels are added to catalog sites over time: give existing rows theirs (never replacing one the user set).
    const setPublisher = raw.prepare("UPDATE sites SET publisher = ? WHERE id = ? AND publisher = ''")
    for (const s of CATALOG_SEED) {
      const row = existing.get(seedKey(s.url))
      if (row && s.publisher) setPublisher.run(s.publisher, row.id)
    }
    raw.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('catalogVersion', ?)").run(String(CATALOG_VERSION))
  }
  // Priority = researched score blended with real Ahrefs DR (see priorityWithDr); scores the user set by hand are kept.
  raw.exec('UPDATE sites SET priority_base = priority WHERE priority_base IS NULL')
  raw.exec(`UPDATE sites SET priority = ${PRIORITY_SQL} WHERE dr IS NOT NULL AND priority_manual = 0`)
  return db
}

export function getDb(): Db {
  if (!db) throw new Error('Database not initialised')
  return db
}

export function dbFilePath(dir: string): string {
  return join(dir, 'backlinkbuilder.db')
}
