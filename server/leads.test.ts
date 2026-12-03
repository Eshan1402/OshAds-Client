import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { test } from 'node:test'

// The brand enquiry form is open to the internet: check it validates, files the enquiry, and can't be abused.
test('brand enquiries are validated, filed as dashboard notifications, and rate limited', async (t) => {
  const PORT = '8898'
  const TOKEN = 'test-token-0123456789abcdef'
  const server = spawn('npx', ['tsx', 'server/index.ts'], { env: { ...process.env, PORT, DB_PATH: ':memory:', STATS_TOKEN: TOKEN }, stdio: 'pipe' })
  t.after(() => server.kill())
  await new Promise<void>((ok, fail) => {
    server.stdout.on('data', (b) => String(b).includes('OshAds server on') && ok())
    server.on('exit', (code) => fail(new Error(`server exited ${code}`)))
  })
  const base = `http://localhost:${PORT}`
  const good = { name: 'Priya Raman', email: 'priya@fintechco.in', company: 'FintechCo', appLink: 'https://play.google.com/store/apps/details?id=x', interest: 'Install campaigns', message: 'India, 50k installs' }
  const post = (body: object, headers: Record<string, string> = {}) =>
    fetch(`${base}/api/leads`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) })
  const inbox = async () =>
    ((await (await fetch(`${base}/api/db`, { headers: { Authorization: `Bearer ${TOKEN}` } })).json()) as { notifications: Array<{ title: string; body: string }> }).notifications

  assert.equal((await post(good)).status, 201)
  const filed = (await inbox()).find((n) => n.title === 'New brand enquiry: FintechCo')
  assert.ok(filed, 'enquiry shows up in the dashboard notifications')
  assert.match(filed!.body, /priya@fintechco\.in/)

  assert.equal((await post({ ...good, email: 'not-an-email' })).status, 400)
  assert.equal((await post({ ...good, interest: 'Free money' })).status, 400) // only the form's own options
  assert.equal((await post({ ...good, appLink: 'javascript:alert(1)' })).status, 400)
  assert.equal((await post({ ...good, company: 'Bot Inc', website: 'spam.example' })).status, 201) // honeypot: looks fine to the bot
  assert.ok(!(await inbox()).some((n) => n.title.includes('Bot Inc')), 'honeypot submissions are not filed')
  assert.equal((await post(good, { Origin: 'https://evil.example' })).status, 403) // other sites can't post the form

  assert.equal((await post(good)).status, 429) // the 6th enquiry from one IP within the hour is refused
})
