import assert from 'node:assert/strict'
import { test } from 'node:test'

process.env.DB_PATH = ':memory:'
process.env.SEED_PASSWORD = 'correct-horse-battery'
const auth = await import('./auth')

test('passwords are hashed, verified, and never stored as typed', () => {
  const hash = auth.hashPassword('s3cret-pass')
  assert.ok(!hash.includes('s3cret-pass'))
  assert.equal(auth.verifyPassword('s3cret-pass', hash), true)
  assert.equal(auth.verifyPassword('wrong-pass', hash), false)
  assert.equal(auth.verifyPassword('s3cret-pass', 'garbage'), false)
})

test('login succeeds only with the right password, and issues a session the server recognises', () => {
  auth.seedUsers()
  assert.equal(auth.login('shobhit@oshads.com', 'nope-nope-nope', false), null)
  assert.equal(auth.login('nobody@oshads.com', 'correct-horse-battery', false), null)
  const s = auth.login('SHOBHIT@oshads.com', 'correct-horse-battery', true)
  assert.ok(s)
  const req = { headers: { cookie: `theme=dark; sid=${s.token}` } } as never
  assert.equal(auth.currentSession(req)?.user.email, 'shobhit@oshads.com')
  auth.logout(req)
  assert.equal(auth.currentSession(req), null)
})

test('sessions are signed JWTs: tampered, unsigned or expired tokens are refused', () => {
  auth.seedUsers()
  const s = auth.login('shobhit@oshads.com', 'correct-horse-battery', false)!
  const reqWith = (t: string) => ({ headers: { cookie: `sid=${t}` } }) as never
  assert.equal(s.token.split('.').length, 3)
  const [h, p, sig] = s.token.split('.')
  const claims = JSON.parse(Buffer.from(p, 'base64url').toString())
  const forged = Buffer.from(JSON.stringify({ ...claims, sub: 'u_someone_else' })).toString('base64url')
  assert.equal(auth.currentSession(reqWith(`${h}.${forged}.${sig}`)), null) // changed claims break the signature
  const none = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url')
  assert.equal(auth.currentSession(reqWith(`${none}.${p}.`)), null) // "alg: none" is never accepted
  const expired = auth.signJwt({ ...claims, exp: Math.floor(Date.now() / 1000) - 1 })
  assert.equal(auth.currentSession(reqWith(expired)), null)
  assert.equal(auth.currentSession(reqWith('not-a-jwt')), null)
  assert.equal(auth.currentSession(reqWith(s.token))?.user.email, 'shobhit@oshads.com')
})

test('roles gate writes', () => {
  const analyst = { id: 'u', name: '', email: '', role: 'analyst', title: '', avatarColor: '' } as const
  assert.equal(auth.can(analyst, 'analytics:read'), true)
  assert.equal(auth.can(analyst, 'campaigns:write'), false)
  assert.equal(auth.can(null, 'analytics:read'), false)
})

test('login attempts are throttled per IP', () => {
  for (let i = 0; i < 10; i++) assert.equal(auth.throttled('203.0.113.9'), false)
  assert.equal(auth.throttled('203.0.113.9'), true)
  assert.equal(auth.throttled('203.0.113.10'), false)
})

test('renaming an account or changing its email is stored, and the new email signs in', () => {
  auth.seedUsers()
  const [me] = auth.listUsers()
  const saved = auth.updateUser(me.id, { name: 'Shobhit K', email: 'growth@oshads.com' })
  assert.ok(saved && saved !== 'taken')
  assert.equal(auth.listUsers().find((u) => u.id === me.id)?.name, 'Shobhit K') // read back from the database
  assert.ok(auth.login('growth@oshads.com', 'correct-horse-battery', false))
  assert.equal(auth.login(me.email, 'correct-horse-battery', false), null) // old email no longer works
  const other = auth.staffUser('second@oshads.com', 'Second')
  assert.equal(auth.updateUser(other.id, { email: 'GROWTH@oshads.com' }), 'taken')
  assert.equal(auth.updateUser('u_missing', { name: 'x' }), null)
})
