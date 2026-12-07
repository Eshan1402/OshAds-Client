import assert from 'node:assert/strict'
import { test } from 'node:test'
import { apps } from '../src/data/apps'
import { posts } from '../src/data/posts'
import { categoryGuides } from '../src/data/categoryGuides'
import { published } from '../src/data/legal'
import { hostMedia, llmsTxt, pageFor, renderPage, sitemapXml } from './seo'

const shell = '<html><head><title>x</title><meta name="description" content="x" /></head><body><div id="root"></div></body></html>'
const app = apps[0]

test('each page gets its own status, title, heading and canonical', () => {
  const a = pageFor(`/app/${app.slug}`, apps)
  assert.equal(a.status, 200)
  assert.equal(a.h1, app.name)
  const html = renderPage(shell, a)
  assert.match(html, new RegExp(`<link rel="canonical" href="https://[^"]+/app/${app.slug}"`))
  assert.match(html, /<div id="root"><main class="crawl-copy"><h1>/) // in the HTML for crawlers, hidden from visitors until the app replaces it
  assert.match(html, /\.crawl-copy\{position:absolute/)
  assert.notEqual(pageFor('/', apps).title, a.title)

  const post = pageFor(`/blog/${posts[0].slug}/`, apps) // trailing slash still matches
  assert.equal(post.status, 200)
  assert.match(renderPage(shell, post), /"@type":"(News)?Article"/)
})

test('unknown pages, apps and categories are real 404s, and private pages are noindex', () => {
  for (const p of ['/nope', '/app/not-an-app', '/categories/not-a-category', '/blog/missing']) assert.equal(pageFor(p, apps).status, 404, p)
  assert.equal(pageFor(`/app/${app.slug}`, [{ ...app, status: 'paused' }]).status, 404) // unlisted apps aren't served
  assert.match(renderPage(shell, pageFor('/dashboard/campaigns', apps)), /noindex/)
  assert.match(renderPage(shell, pageFor('/login', apps)), /noindex/)
})

test('names from the dashboard cannot inject HTML or break out of JSON-LD', () => {
  const evil = { ...app, name: '</script><script>alert(1)</script>', tagline: '<img src=x onerror=alert(1)>' }
  const html = renderPage(shell, pageFor(`/app/${app.slug}`, [evil]))
  assert.ok(!html.includes('<script>alert(1)'), 'raw script tag leaked')
  assert.ok(!html.includes('<img src=x'), 'raw img tag leaked')
  assert.ok(!/<\/script><script>/.test(html.replace(/<script type="application\/ld\+json">[^<]*<\/script>/g, '')), 'JSON-LD broke out')
})

test('llms.txt lists categories, guides and live apps', () => {
  const txt = llmsTxt(apps)
  assert.match(txt, /^# OshAds/)
  assert.ok(txt.includes(`/app/${app.slug}`))
  assert.ok(txt.includes(`/blog/${posts[0].slug}`))
})

test('sitemap comes from the live catalogue: new apps appear, hidden ones do not', () => {
  const added = { ...app, id: 'app_new', slug: 'brand-new-app', updatedAt: '2026-11-27' }
  const xml = sitemapXml([...apps, added, { ...app, id: 'app_off', slug: 'hidden-app', status: 'paused' }])
  assert.match(xml, /\/app\/brand-new-app<\/loc><lastmod>2026-11-27</)
  assert.ok(!xml.includes('hidden-app'))
  assert.match(xml, /\/blog\//)
})

test('app pages use a hosted logo as the link-preview image, never an inline data URL', () => {
  const hosted = renderPage(shell, pageFor(`/app/${app.slug}`, [{ ...app, iconImage: '/logos/x.png' }]))
  assert.match(hosted, /og:image" content="https:\/\/[^"]+\/logos\/x\.png"/)
  const inline = renderPage(shell, pageFor(`/app/${app.slug}`, [{ ...app, iconImage: 'data:image/png;base64,AAAA' }]))
  assert.ok(!inline.includes('data:image'), 'inline image leaked into og:image')
  assert.match(inline, /og:image" content="https:\/\/[^"]+\/og-image\.png"/) // falls back to the site image
})

test('pages without their own image get the 1200x630 site image; 404s have no canonical', () => {
  const home = renderPage(shell, pageFor('/', apps))
  assert.match(home, /og:image" content="https:\/\/[^"]+\/og-image\.png"/)
  assert.match(home, /twitter:card" content="summary_large_image"/)
  assert.ok(!renderPage(shell, pageFor('/nope', apps)).includes('rel="canonical"'))
  assert.ok(pageFor('/about', apps).body.length > 400, 'about page has real text for crawlers')
})

test('every link inside a blog post points to a page that exists, and crawlers get it as a real link', () => {
  for (const p of [...posts, ...Object.entries(categoryGuides).map(([slug, body]) => ({ slug: `guide:${slug}`, body: body! }))]) {
    for (const [, href] of p.body.matchAll(/\]\((\/[^)\s]*)\)/g)) {
      const path = href.split('#')[0] || '/'
      assert.equal(pageFor(path, apps).status, 200, `${p.slug} links to missing page ${href}`)
    }
  }
  const linked = posts.find((p) => p.body.includes('](/'))!
  assert.match(renderPage(shell, pageFor(`/blog/${linked.slug}`, apps)), /<a href="\/[^"]*">/)
})

test('games get their own indexable pages with VideoGame data, and news posts are NewsArticles with FAQs', () => {
  const list = pageFor('/games', apps)
  assert.equal(list.status, 200)
  assert.match(renderPage(shell, list), /"@type":"ItemList"[\s\S]*"@type":"VideoGame"/)
  const snake = pageFor('/games/snake', apps)
  assert.equal(snake.status, 200)
  assert.match(snake.title, /Snake/)
  assert.match(renderPage(shell, snake), /"isAccessibleForFree":true/)
  assert.equal(pageFor('/games/nope', apps).status, 404)
  assert.match(sitemapXml(apps), /\/games\/snake<\/loc>/)
  assert.match(llmsTxt(apps), /\/games\/snake\)/)

  const news = posts.find((p) => p.category === 'gaming')!
  const html = renderPage(shell, pageFor(`/blog/${news.slug}`, apps))
  assert.match(html, /"@type":"NewsArticle"/)
  assert.match(html, /"@type":"FAQPage"[\s\S]*"@type":"Question"/)
})

test('legal pages are server-rendered with their text, no placeholder ever reaches the HTML, and every page links to them', () => {
  for (const [path, h1] of [['/privacy', 'Privacy Policy'], ['/terms', 'Terms of Use'], ['/disclosure', 'How OshAds makes money'], ['/contact', 'Contact OshAds']]) {
    const page = pageFor(path, apps)
    assert.equal(page.status, 200, path)
    const html = renderPage(shell, page)
    assert.ok(html.includes(`<h1>${h1}</h1>`), path)
    assert.ok(!html.includes('{{'), `${path} shows a placeholder`)
    assert.ok(html.length > 1500, `${path} has body text`)
  }
  const home = renderPage(shell, pageFor('/', apps))
  for (const href of ['/privacy', '/terms', '/disclosure', '/contact']) assert.ok(home.includes(`href="${href}"`), href)
})

test('published() hides unconfirmed blocks and the headings they leave empty', () => {
  assert.equal(published('## A\n\nKeep.\n\n## B\n\n{{TO CONFIRM: x}}\n\n- one\n- two {{TO CONFIRM}}\n\n## C\n\n{{TO CONFIRM}}'), '## A\n\nKeep.\n\n## B\n\n- one')
  assert.equal(published('## A\n\n{{x}}\n\n## B\n\nKeep.'), '## B\n\nKeep.')
})

test('paid listings carry the Sponsored label and the reward and install disclosures in the server HTML', () => {
  const paid = { ...app, promoted: true, reward: '20 Osh coins' }
  const html = renderPage(shell, pageFor(`/app/${app.slug}`, [paid]))
  for (const text of ['Sponsored', 'The app maker pays OshAds for confirmed installs.', 'OshAds may be paid when you install this app.', 'href="/disclosure"']) assert.ok(html.includes(text), text)
  assert.ok(renderPage(shell, pageFor('/', [paid])).includes('App makers pay us for listings and installs.'))
})

test('sitemap: valid namespace, each URL once, real dates only, no empty categories or redirected apps', () => {
  const loan = apps.find((a) => a.category === 'loans')!
  const xml = sitemapXml([loan, { ...loan, id: 'dup' }, { ...loan, id: 'old', slug: 'chinmay-personal-loan-app' }])
  assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/)
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  assert.equal(new Set(locs).size, locs.length)
  assert.ok(!xml.includes('chinmay-personal-loan-app'))
  assert.ok(!xml.includes('/categories/food<'), 'no apps and no guide')
  assert.ok(xml.includes('/categories/loans<') && xml.includes('/categories/banking<'), 'has apps, or a written guide')
  assert.match(xml, /\/games<\/loc><\/url>/) // hubs carry no build-date lastmod
  assert.match(xml, new RegExp(`/app/${loan.slug}</loc><lastmod>${loan.updatedAt.slice(0, 10)}</lastmod>`))
})

test('a category with no apps and no guide is noindex in the server HTML and never says "0 apps"', () => {
  const food = renderPage(shell, pageFor('/categories/food', apps.filter((a) => a.category !== 'food')))
  assert.match(food, /<meta name="robots" content="noindex, follow"/)
  assert.doesNotMatch(food, /content="0 /)
  assert.doesNotMatch(renderPage(shell, pageFor('/categories/loans', apps)), /noindex/)
})

test('server-rendered pages keep their text exactly, even with $ signs, and carry the data the browser hydrates with', () => {
  const html = renderPage('<html lang="en"><head><title>x</title><meta name="description" content="x" /></head><body><div id="root"></div></body></html>', pageFor('/about', apps), { html: "<h1>About $& $' $1</h1>", queries: [['k', { data: '</script>' }]] })
  assert.ok(html.includes("<h1>About $& $' $1</h1>"))
  assert.ok(html.includes('<html lang="en" class="site">'))
  assert.ok(!html.includes('crawl-copy'))
  assert.ok(html.includes('window.__OSH_QUERIES__=[["k",{"data":"\\u003c/script>"}]]'))
})

test('uploaded images are served as files, not inline data URLs', () => {
  const { apps: out, files } = hostMedia([{ ...app, iconImage: 'data:image/png;base64,AAAA', screenshotImages: ['data:image/jpeg;base64,BBBB', '/shot.png'] }, { ...app, id: 'plain', iconImage: undefined }])
  assert.match(out[0].iconImage!, /^\/media\/[^/]+\/icon\.png\?v=[0-9a-f]{10}$/)
  assert.match(out[0].screenshotImages![0], /\/screen-1\.jpg\?v=/)
  assert.equal(out[0].screenshotImages![1], '/shot.png')
  assert.equal(out[1].iconImage, undefined)
  assert.equal(files.get(out[0].iconImage!.split('?')[0])?.type, 'image/png')
  assert.equal(files.size, 2)
})
