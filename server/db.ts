/**
 * One SQLite file holds everything: catalogue documents, users, sessions and traffic events.
 * Documents keep the exact shapes in src/types, stored as JSON, so the front end needs no mapping layer.
 */
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { apps } from '../src/data/apps'
import { campaigns } from '../src/data/campaigns'
import { clients } from '../src/data/clients'
import { notifications, savedReports } from '../src/data/notifications'

export const KINDS = ['apps', 'campaigns', 'clients', 'reports', 'notifications', 'posts'] as const
export type Kind = (typeof KINDS)[number]
export type Doc = { id: string } & Record<string, unknown>

const DB_PATH = process.env.DB_PATH ?? 'server/.data/oshads.db'
if (DB_PATH !== ':memory:') mkdirSync(dirname(DB_PATH), { recursive: true })

export const sql = new DatabaseSync(DB_PATH)
sql.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS docs (
    kind TEXT NOT NULL, id TEXT NOT NULL, pos INTEGER NOT NULL, data TEXT NOT NULL,
    PRIMARY KEY (kind, id)
  );
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE COLLATE NOCASE, data TEXT NOT NULL, password_hash TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS events (
    ts INTEGER NOT NULL, day TEXT NOT NULL, visitor TEXT NOT NULL,
    type TEXT NOT NULL, app_id TEXT, path TEXT, source TEXT
  );
  CREATE INDEX IF NOT EXISTS events_day_type ON events (day, type);
  CREATE INDEX IF NOT EXISTS events_visitor_ts ON events (visitor, ts);
  CREATE INDEX IF NOT EXISTS events_ts ON events (ts);
  -- One row per Download click; click_id is what advertisers' trackers send back in postbacks.
  CREATE TABLE IF NOT EXISTS clicks (
    click_id TEXT PRIMARY KEY, ts INTEGER NOT NULL, day TEXT NOT NULL, app_id TEXT NOT NULL, visitor TEXT NOT NULL,
    wallet_id TEXT, source TEXT, device TEXT, os TEXT, country TEXT
  );
  CREATE INDEX IF NOT EXISTS clicks_day ON clicks (day);
  -- Confirmed installs/usage: from an advertiser postback or a staff confirmation. These are "downloads".
  CREATE TABLE IF NOT EXISTS conversions (
    id INTEGER PRIMARY KEY, ts INTEGER NOT NULL, day TEXT NOT NULL, click_id TEXT NOT NULL, app_id TEXT NOT NULL,
    event TEXT NOT NULL, payout REAL NOT NULL DEFAULT 0, via TEXT NOT NULL, UNIQUE (click_id, event)
  );
  CREATE INDEX IF NOT EXISTS conversions_day ON conversions (day);
  -- Osh coins: one reward per wallet per app, pending until the install is confirmed.
  CREATE TABLE IF NOT EXISTS rewards (
    id INTEGER PRIMARY KEY, wallet_id TEXT NOT NULL, app_id TEXT NOT NULL, click_id TEXT NOT NULL, coins INTEGER NOT NULL,
    status TEXT NOT NULL, created_ts INTEGER NOT NULL, decided_ts INTEGER, UNIQUE (wallet_id, app_id)
  );
`)
// Columns added after the first release: add them to existing databases.
const eventCols = new Set(sql.prepare('PRAGMA table_info(events)').all().map((c) => String(c.name)))
for (const col of ['device', 'os', 'country', 'label']) if (!eventCols.has(col)) sql.exec(`ALTER TABLE events ADD COLUMN ${col} TEXT`)
if (!eventCols.has('value')) sql.exec('ALTER TABLE events ADD COLUMN value REAL')
// v1: visitor ids gained a kind prefix ("d" daily, "c" cookie). Every id stored before v1 is a daily one.
if (Number((sql.prepare('PRAGMA user_version').get() as { user_version: number }).user_version) < 1) {
  sql.exec("UPDATE events SET visitor = 'd' || visitor; UPDATE clicks SET visitor = 'd' || visitor; PRAGMA user_version = 1")
}

const seed: Record<Kind, Doc[]> = {
  apps: apps as unknown as Doc[],
  campaigns: campaigns as unknown as Doc[],
  clients: clients as unknown as Doc[],
  reports: savedReports as unknown as Doc[],
  notifications: notifications as unknown as Doc[],
  posts: [],
}

/** Loads the starter catalogue. Runs on first start, or on demand (admin "Reset demo data"). */
export function seedDocs(force = false) {
  if (!force && sql.prepare('SELECT 1 FROM docs LIMIT 1').get()) return
  const insert = sql.prepare('INSERT INTO docs (kind, id, pos, data) VALUES (?, ?, ?, ?)')
  sql.exec('BEGIN')
  try {
    sql.exec("DELETE FROM docs WHERE kind != 'posts'") // resetting the demo data never removes written blog posts
    for (const kind of KINDS) seed[kind].forEach((d, i) => insert.run(kind, d.id, i, JSON.stringify(d)))
    sql.exec('COMMIT')
  } catch (e) {
    sql.exec('ROLLBACK')
    throw e
  }
}

sql.exec(`
  CREATE TABLE IF NOT EXISTS changes (
    id INTEGER PRIMARY KEY, ts INTEGER NOT NULL, user_name TEXT NOT NULL, kind TEXT NOT NULL,
    doc_id TEXT NOT NULL, doc_name TEXT NOT NULL, field TEXT NOT NULL, before TEXT, after TEXT
  );
  CREATE INDEX IF NOT EXISTS changes_ts ON changes (ts);
`)

export interface Change { ts: number; user: string; kind: string; docId: string; docName: string; field: string; before: string | null; after: string | null }

const show = (v: unknown) => (v === undefined || v === null || v === '' ? null : (typeof v === 'string' ? v : JSON.stringify(v)).slice(0, 500))
// Worked out by the server on every load, not typed in, so they aren't changes anyone made.
const COMPUTED = new Set(['updatedAt', 'iconImage', 'screenshotImages', 'promoted', 'trendingRank', 'weeklyGrowth', 'spent', 'impressions', 'clicks', 'downloads', 'revenue'])

/** Records one row per field that differs between two versions of a record (`before` null = created). */
export function logChanges(user: string, kind: string, before: Record<string, unknown> | null, after: Record<string, unknown>) {
  const insert = sql.prepare('INSERT INTO changes (ts, user_name, kind, doc_id, doc_name, field, before, after) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
  const name = String(after.name ?? after.id)
  const ts = Date.now()
  if (!before) return void insert.run(ts, user, kind, String(after.id), name, 'created', null, name)
  // Icons and screenshots are large images: note that they changed, not their contents.
  for (const field of ['iconImage', 'screenshotImages']) if (JSON.stringify(before[field] ?? null) !== JSON.stringify(after[field] ?? null)) insert.run(ts, user, kind, String(after.id), name, field, null, 'updated')
  for (const field of new Set([...Object.keys(before), ...Object.keys(after)])) {
    if (COMPUTED.has(field)) continue
    const [b, a] = [show(before[field]), show(after[field])]
    if (b !== a) insert.run(ts, user, kind, String(after.id), name, field, b, a)
  }
}

export function listChanges(limit = 2000): Change[] {
  return (sql.prepare('SELECT ts, user_name, kind, doc_id, doc_name, field, before, after FROM changes ORDER BY id DESC LIMIT ?').all(limit) as Array<Record<string, unknown>>).map((r) => ({
    ts: r.ts as number, user: r.user_name as string, kind: r.kind as string, docId: r.doc_id as string, docName: r.doc_name as string, field: r.field as string, before: r.before as string | null, after: r.after as string | null,
  }))
}

export function getDoc(kind: Kind, id: string): Doc | null {
  const row = sql.prepare('SELECT data FROM docs WHERE kind = ? AND id = ?').get(kind, id) as { data: string } | undefined
  return row ? (JSON.parse(row.data) as Doc) : null
}

export function allDocs<T = Doc>(kind: Kind): T[] {
  return sql
    .prepare('SELECT data FROM docs WHERE kind = ? ORDER BY pos')
    .all(kind)
    .map((r) => JSON.parse(r.data as string) as T)
}

/** Inserts (newest first) or replaces a document. With `create`, refuses to overwrite an existing id. */
export function putDoc(kind: Kind, doc: Doc, create = false): 'ok' | 'exists' {
  if (create && sql.prepare('SELECT 1 FROM docs WHERE kind = ? AND id = ?').get(kind, doc.id)) return 'exists'
  sql
    .prepare(
      `INSERT INTO docs (kind, id, pos, data)
       VALUES (?, ?, (SELECT COALESCE(MIN(pos), 0) - 1 FROM docs WHERE kind = ?), ?)
       ON CONFLICT (kind, id) DO UPDATE SET data = excluded.data`,
    )
    .run(kind, doc.id, kind, JSON.stringify(doc))
  return 'ok'
}
