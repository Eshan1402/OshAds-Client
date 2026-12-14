import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { test } from 'node:test'

// Staff write blog posts in the dashboard: only signed-in writers can save, drafts stay private, published posts go live.
test('dashboard blog posts: JWT sign-in required, validated, drafts private, published posts live', async (t) => {
  const PORT = '8897'
  const server = spawn('npx', ['tsx', 'server/index.ts'], {
    env: { ...process.env, PORT, DB_PATH: ':memory:', SEED_PASSWORD: 'correct-horse-battery', JWT_SECRET: 'x'.repeat(40), GOOGLE_CLIENT_ID: '', GOOGLE_CLIENT_SECRET: '' },
    stdio: 'pipe',
  })
  t.after(() => server.kill())
  await new Promise<void>((ok, fail) => {
    server.stdout.on('data', (b) => String(b).includes('OshAds server on') && ok())
    server.on('exit', (code) => fail(new Error(`server exited ${code}`)))
  })
  const base = `http://localhost:${PORT}`
  const signIn = await fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'shobhit@oshads.com', password: 'correct-horse-battery', remember: false }) })
  assert.equal(signIn.status, 200)
  const cookie = signIn.headers.get('set-cookie')!.split(';')[0]
  assert.match(cookie, /^sid=[\w-]+\.[\w-]+\.[\w-]+$/) // header.payload.signature

  const post = { id: 'post_test1', slug: 'how-to-spot-a-fake-loan-app', title: 'How to spot a fake loan app', excerpt: 'Five checks to run before you install any instant loan app.', category: 'safety', date: '2026-12-14', body: 'Fake loan apps copy the names of real lenders. '.repeat(5), status: 'draft', author: 'Someone else', updatedAt: '' }
  const put = (doc: object, headers: Record<string, string> = { Cookie: cookie }) =>
    fetch(`${base}/api/docs/posts/${(doc as { id: string }).id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(doc) })
  const publicPosts = async () => ((await (await fetch(`${base}/api/public`)).json()) as { posts: Array<{ slug: string }> }).posts

  assert.equal((await put(post, {})).status, 401) // signed out
  assert.equal((await put(post, { Cookie: `${cookie}x` })).status, 401) // tampered token
  assert.equal((await put({ ...post, title: 'Hi' })).status, 400)
  assert.equal((await put({ ...post, slug: 'Not A Slug!' })).status, 400)

  const saved = await put(post)
  assert.equal(saved.status, 200)
  assert.equal(((await saved.json()) as { author: string }).author, 'Shobhit') // set by the server, not the browser
  assert.equal((await publicPosts()).length, 0, 'drafts are not public')
  assert.equal((await fetch(`${base}/blog/${post.slug}`)).status, 404)

  assert.equal((await put({ ...post, status: 'published' })).status, 200)
  assert.deepEqual((await publicPosts()).map((p) => p.slug), [post.slug])
  assert.equal((await fetch(`${base}/blog/${post.slug}`)).status, 200)
  assert.match(await (await fetch(`${base}/sitemap.xml`)).text(), new RegExp(`/blog/${post.slug}<`))
  assert.equal((await put({ ...post, id: 'post_test2' })).status, 409) // another post can't take the same address

  await fetch(`${base}/api/auth/logout`, { method: 'POST', headers: { Cookie: cookie } })
  assert.equal((await put(post)).status, 401, 'a signed-out token stops working at once')
})
