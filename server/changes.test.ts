import assert from 'node:assert/strict'
import { test } from 'node:test'

process.env.DB_PATH = ':memory:'
const db = await import('./db')

test('the change log keeps one row per edited field, and skips computed numbers', () => {
  db.logChanges('Shobit', 'campaigns', null, { id: 'c1', name: 'Navi — Always on', budget: 0 })
  db.logChanges('Shobit', 'campaigns', { id: 'c1', name: 'Navi — Always on', budget: 0, spent: 4 }, { id: 'c1', name: 'Navi — Always on', budget: 500, spent: 9 })
  const [edit, created] = db.listChanges()
  assert.deepEqual([edit.field, edit.before, edit.after, edit.user], ['budget', '0', '500', 'Shobit'])
  assert.equal(created.field, 'created')
  assert.equal(db.listChanges().length, 2) // `spent` changed but is computed, so it isn't logged
})
