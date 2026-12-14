/**
 * The head of every page (title, description, canonical, social tags, JSON-LD), plus sitemap.xml and llms.txt.
 * Public pages' bodies are server-rendered React (src/entry-server.tsx). The plain-HTML "crawl copy" below
 * is the fallback when that render is unavailable (no SSR build) or fails, so crawlers always get real text.
 */
import { categories, categoryBySlug } from '../src/data/categories'
import { appTitle, categoryTitle, gameHeading, gameTitle, NOT_FOUND_TITLE, postTitle, TITLES } from '../src/lib/meta'
import { isBlogPost, withCustomPosts, type BlogPost } from '../src/data/posts'
import { categoryGuides } from '../src/data/categoryGuides'
import { gameById, games, type GameInfo } from '../src/data/games'
import { COST_UNVERIFIED, INSTALL_DISCLOSURE, REWARD_DISCLOSURE } from '../src/data/apps'
import { footerColumns, legalLinks } from '../src/data/footer'
import { ADDRESS, COMPANY, legalPages, published } from '../src/data/legal'
import { createHash } from 'node:crypto'
import type { MobileApp } from '../src/types'

// Posts written in the dashboard (server/index.ts keeps this current); drafts are filtered out by withCustomPosts.
let customPosts: BlogPost[] = []
export const setCustomPosts = (list: BlogPost[]) => void (customPosts = list)
const allPosts = () => withCustomPosts(customPosts)

const SITE = (process.env.SITE_URL ?? 'https://click.oshads.com').replace(/\/$/, '')
const NAME = 'OshAds'
const DEFAULT_DESC = 'OshAds is a free guide to mobile apps: plain-language listings, links to official stores only, and rewards for installing selected apps.'

/** Permanent redirects for retired URLs (SEO audit T7). server/index.ts answers them with a 301. */
/**
 * Swaps uploaded images stored as data URLs for /media/<app id>/<name>.<ext>?v=<hash> links, so pages and the
 * public catalogue stop carrying them inline. Returns the files for the server's /media route to send.
 */
export function hostMedia(apps: MobileApp[]) {
  const files = new Map<string, { type: string; body: Buffer }>()
  const host = (id: string, name: string, src: string | undefined) => {
    const m = src && /^data:(image\/(png|jpeg|webp|gif|avif));base64,(.+)$/.exec(src)
    if (!m) return src
    const path = `/media/${encodeURIComponent(id)}/${name}.${m[2] === 'jpeg' ? 'jpg' : m[2]}`
    files.set(path, { type: m[1], body: Buffer.from(m[3], 'base64') })
    return `${path}?v=${createHash('sha1').update(m[3]).digest('hex').slice(0, 10)}`
  }
  const hosted = apps.map((a) => ({
    ...a,
    iconImage: host(a.id, 'icon', a.iconImage),
    ...(a.screenshotImages && { screenshotImages: a.screenshotImages.map((src, i) => host(a.id, `screen-${i + 1}`, src)!) }),
  }))
  return { apps: hosted, files }
}

export const REDIRECTS: Record<string, string> = { '/app/chinmay-personal-loan-app': '/app/chinmay' }

/** Proposed descriptions from seo-handoff/fixes/04-titles-and-descriptions.csv; cells marked TO CONFIRM are left out. */
const DESCRIPTIONS: Record<string, string> = {
  '/': 'OshAds lists loan apps with links to official stores and explains how to spot scams. Installs of some apps earn Osh coins (paid by app makers).',
  '/app/navi': "Navi listed on OshAds for India. Check the lender's own Key Facts Statement for APR and fees. OshAds may earn a reward for installs.",
  '/app/prefr': "Prefr listed on OshAds for India. Check the lender's Key Facts Statement for APR and fees. OshAds may earn a reward for installs.",
}

type Page = { status: number; title: string; description: string; path: string; h1: string; body: string; jsonLd: object[]; noindex?: boolean; image?: string }

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const clip = (s: string, n = 158) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s)
const link = (href: string, text: string) => `<a href="${esc(href)}">${esc(text)}</a>`
const list = (items: string[]) => (items.length ? `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>` : '')
const appItem = (a: MobileApp) => `${link(`/app/${a.slug}`, a.name)}: ${esc(a.tagline)}`
/** schema.org VideoGame for a free game that runs in the browser. */
const videoGame = (g: GameInfo) => ({
  '@context': 'https://schema.org',
  '@type': 'VideoGame',
  name: g.name,
  description: g.about,
  url: `${SITE}/games/${g.id}`,
  genre: g.genre,
  gamePlatform: 'Web browser',
  applicationCategory: 'GameApplication',
  operatingSystem: 'Any',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
  publisher: { '@type': 'Organization', name: NAME, url: SITE },
})
const crumbs = (trail: Array<[string, string]>) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })),
})
/** Escaped text with `[text](/path)` and `[text](https://…)` as real links crawlers can follow, and `**bold**`. */
const inline = (s: string) =>
  esc(s)
    .replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, '<a href="$2">$1</a>')
    .replace(/\[([^\]]+)\]\((https:\/\/[^)\s]*)\)/g, '<a href="$2" rel="noopener">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
const LIST_ITEM = /^(- |\d+\. )/
/** The site's light markdown (## headings, blank-line paragraphs, - and 1. lists) as safe HTML, as src/components/content/Markdown.tsx shows it. */
const markdown = (md: string) =>
  md
    .trim()
    .split(/\n\s*\n/)
    .map((block) => {
      if (block.startsWith('## ')) return `<h2>${esc(block.slice(3))}</h2>`
      const lines = block.split('\n')
      if (lines.every((l) => LIST_ITEM.test(l))) {
        const items = lines.map((l) => `<li>${inline(l.replace(LIST_ITEM, ''))}</li>`).join('')
        return block.startsWith('- ') ? `<ul>${items}</ul>` : `<ol>${items}</ol>`
      }
      return `<p>${inline(block.replace(/\n/g, ' '))}</p>`
    })
    .join('')

/** FAQPage from a post's "Frequently asked questions" section, where each paragraph is "Question? Answer." */
const faq = (md: string) => {
  const section = md.split(/^## Frequently asked questions\s*$/m)[1]?.split(/^## /m)[0]
  const qs = (section ?? '').trim().split(/\n\s*\n/).map((b) => b.replace(/\n/g, ' ').match(/^(.+?\?)\s+(.+)$/)).filter((m): m is RegExpMatchArray => !!m)
  return qs.length ? [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qs.map(([, q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') } })) }] : []
}

const STATIC: Record<string, Omit<Page, 'path' | 'status' | 'jsonLd' | 'body'> & { body?: (apps: MobileApp[]) => string }> = {
  '/explore': { title: TITLES['/explore'], h1: 'Every app, checked and explained.', description: 'Browse every app listed on OshAds by category, with plain-language descriptions and links to the official stores.', body: (apps) => list(apps.map(appItem)) },
  '/trending': { title: TITLES['/trending'], h1: 'What people are opening this week.', description: 'The apps OshAds visitors are viewing and installing most this week.', body: (apps) => list([...apps].sort((a, b) => (a.trendingRank ?? 999) - (b.trendingRank ?? 999)).slice(0, 20).map(appItem)) },
  '/categories': { title: TITLES['/categories'], h1: 'Find apps by what matters to you.', description: 'Find apps by category: small loans, banking, trading, crypto, insurance, shopping, food and more.', body: () => list(categories.map((c) => `${link(`/categories/${c.slug}`, c.name)}: ${esc(c.description)}`)) },
  '/games': {
    title: TITLES['/games'],
    h1: 'Free online games, no download.',
    description: 'Play 7 free browser games on phone or computer: Snake, Bubble Shooter, Block Puzzle, Word Search, Color Sort, Memory Match and Farm Stand. No sign-up.',
    body: () => games.map((g) => `<h2>${link(`/games/${g.id}`, g.name)}</h2><p>${esc(g.about)}</p><p>${esc(`How to play: ${g.how}`)}</p>`).join('') + `<h2>Tips</h2>${list(allPosts().filter((p) => p.category === 'games').map((p) => link(`/blog/${p.slug}`, p.title)))}`,
  },
  '/blog': { title: TITLES['/blog'], h1: 'What’s new in the world, in plain words.', description: 'The latest world news, technology, gaming and trending stories, explained in plain words with sources named. New posts every week.', body: () => list(allPosts().filter(isBlogPost).map((p) => `${link(`/blog/${p.slug}`, p.title)}: ${esc(p.excerpt)}`)) },
  '/about': {
    title: TITLES['/about'],
    h1: 'About OshAds',
    description: 'OshAds helps people discover apps worth installing and helps good apps find the people who will love them. Driven by results.',
    body: () =>
      `<h2>For people looking for apps</h2>${list([
        'A person checks every app against our 4 checks (quality and stability, privacy practices, honest marketing, official store link) before it is listed.',
        'Every link opens the lender’s own website, App Store or Google Play listing. We never host app files or ask for credentials.',
        'Personalisation runs on your device. No account, no cross-site tracking, no selling of personal data.',
      ].map(esc))}<h2>For app makers</h2><p>${esc('Launch install, engagement and reactivation campaigns on CPA or CPC models with fraud filtering built in. Users arrive looking for apps, not interrupted by them, with live reporting on impressions, clicks, installs and conversion by campaign, country and device, and postbacks to AppsFlyer, Adjust, Branch, Singular and more.')}</p><h2>Who runs OshAds</h2><p>${esc(`OshAds is run by ${COMPANY}, ${ADDRESS}.`)}</p><p>How we make money: ${link('/disclosure', 'disclosure')}.</p><p>Your data: ${link('/privacy', 'privacy policy')} · ${link('/terms', 'terms')} · ${link('/contact', 'contact')}.</p><p>${link('/explore', 'Explore apps')} · ${link('/blog', 'Read our blog')}</p>`,
  },
  '/brands': {
    title: TITLES['/brands'],
    h1: 'Grow your app with people already looking.',
    description: 'OshAds puts your app in front of people comparing apps. Install, engagement and reactivation campaigns priced per install, action, click or impression.',
    body: () =>
      `<h2>What we do for your app</h2>${list([
        'Install campaigns, priced per confirmed install or action (CPA).',
        'Engagement and reactivation campaigns for users who stopped using your app.',
        'Clicks and reach on CPC or CPM.',
        'Live reporting by country and device, with postbacks to AppsFlyer, Adjust, Branch and Singular.',
        'A campaign manager who plans and tunes your campaigns with you.',
      ].map(esc))}<h2>How it works</h2>${list(['Tell us your goal.', 'We launch your campaign.', 'Track every install through your own attribution partner.'].map(esc))}<p>${link('/brands#contact', 'Talk to us')}</p>`,
  },
  '/rewards': {
    title: TITLES['/rewards'],
    h1: 'Earn coins on the apps you install.',
    description: 'Install apps marked with a reward from their official store and earn Osh coins. No account needed.',
    body: (apps) =>
      `<h2>How it works</h2>${list([
        'Find an app marked with a reward and open it from OshAds.',
        'Install it from its official store. Your coins show as waiting until the install is confirmed.',
        'Swap your coins for coupons. Your balance is kept until then.',
      ].map(esc))}<p>${esc(REWARD_DISCLOSURE)}</p><p>${esc('Your wallet is saved in this browser. Clearing site data or switching device starts a new wallet.')}</p><h2>Apps with rewards</h2>${list(apps.filter((a) => a.reward).slice(0, 30).map(appItem))}`,
  },
  '/search': { title: TITLES['/search'], h1: 'What are you looking for?', description: DEFAULT_DESC, noindex: true },
  '/login': { title: TITLES['/login'], h1: 'Sign in', description: DEFAULT_DESC, noindex: true },
}

export function pageFor(rawPath: string, apps: MobileApp[]): Page {
  const path = rawPath.length > 1 ? rawPath.replace(/\/+$/, '') : rawPath
  const live = apps.filter((a) => a.status === 'live')
  const base = { status: 200, path, jsonLd: [] as object[], body: '' }
  const notFound: Page = { ...base, status: 404, path, title: NOT_FOUND_TITLE, h1: 'Page not found', description: DEFAULT_DESC, noindex: true, body: `<p>${link('/', 'Go to the OshAds home page')}</p>` }

  if (path === '/') {
    const featured = live.filter((a) => a.promoted).concat(live.filter((a) => !a.promoted)).slice(0, 24)
    return {
      ...base,
      title: TITLES['/'],
      h1: 'Discover apps. Play games. Earn rewards.',
      description: DESCRIPTIONS['/'],
      body: `<p>${esc(DEFAULT_DESC)}</p><p>${esc('OshAds is free for you. App makers pay us for listings and installs. Every listing is checked against our')} ${link('/how-we-review', '4 checks')} first. ${link('/disclosure', 'How we make money')}</p><h2>Categories</h2>${list(categories.map((c) => link(`/categories/${c.slug}`, c.name)))}<h2>Apps</h2>${list(featured.map(appItem))}<h2>Free games</h2>${list(games.map((g) => link(`/games/${g.id}`, `${g.name}: ${g.blurb}`)))}<h2>From the blog</h2>${list(allPosts().filter(isBlogPost).map((p) => link(`/blog/${p.slug}`, p.title)))}`,
      jsonLd: [
        { '@context': 'https://schema.org', '@type': 'Organization', name: NAME, url: SITE, logo: `${SITE}/favicon.svg`, slogan: 'Driven by results' },
        { '@context': 'https://schema.org', '@type': 'WebSite', name: NAME, url: SITE, potentialAction: { '@type': 'SearchAction', target: `${SITE}/search?q={search_term_string}`, 'query-input': 'required name=search_term_string' } },
      ],
    }
  }
  const legal = legalPages[path]
  if (legal) return { ...base, title: legal.title, h1: legal.h1, description: legal.description, body: `<p>${esc(legal.description)}</p>${markdown(published(legal.body))}` }
  if (path.startsWith('/dashboard')) return { ...STATIC['/login'], ...base, title: `Dashboard · ${NAME}`, h1: 'Dashboard', noindex: true }
  if (STATIC[path]) {
    const { body, ...rest } = STATIC[path]
    const jsonLd = path === '/games' ? [{ '@context': 'https://schema.org', '@type': 'ItemList', name: rest.h1, itemListElement: games.map((g, i) => ({ '@type': 'ListItem', position: i + 1, item: videoGame(g) })) }] : []
    return { ...base, ...rest, jsonLd, body: `<p>${esc(rest.description)}</p>${body?.(live) ?? ''}` }
  }

  const [, section, slug] = path.split('/')
  if (section === 'games' && slug) {
    const g = gameById(slug)
    if (!g) return notFound
    return {
      ...base,
      title: gameTitle(g.name),
      h1: gameHeading(g.name),
      description: clip(g.about),
      body: `<p>${esc(g.about)}</p><h2>How to play</h2><p>${esc(g.how)}</p><h2>More free games</h2>${list(games.filter((x) => x.id !== g.id).map((x) => link(`/games/${x.id}`, x.name)))}`,
      jsonLd: [videoGame(g), crumbs([['Home', '/'], ['Games', '/games'], [g.name, path]])],
    }
  }
  if (section === 'categories' && slug) {
    const cat = categoryBySlug[slug as keyof typeof categoryBySlug]
    if (!cat) return notFound
    const inCat = live.filter((a) => a.category === cat.slug)
    return {
      ...base,
      title: categoryTitle(cat.name),
      h1: `${cat.name} apps.`,
      description: clip(inCat.length ? `${inCat.length} ${cat.name.toLowerCase()} apps on OshAds. ${cat.description}` : cat.description),
      noindex: emptyCategory(cat.slug, live),
      body: `<p>${esc(cat.description)}</p>${list(inCat.map(appItem))}${categoryGuides[cat.slug] ? markdown(categoryGuides[cat.slug]!) : ''}`,
      jsonLd: [crumbs([['Home', '/'], ['Categories', '/categories'], [cat.name, path]])],
    }
  }
  if (section === 'app' && slug) {
    const app = live.find((a) => a.slug === slug)
    if (!app) return notFound
    const cat = categoryBySlug[app.category]
    const extra = [
      app.category === 'loans' ? `<h2>What it costs</h2><p>${esc(COST_UNVERIFIED)}</p>` : '',
      app.benefits.length ? `<h2>Why people use it</h2>${list(app.benefits.map(esc))}` : '',
      app.features.length ? `<h2>Key features</h2>${list(app.features.map((f) => esc(`${f.title}: ${f.description}`)))}` : '',
    ].join('')
    const related = live.filter((a) => a.category === app.category && a.id !== app.id).slice(0, 8)
    return {
      ...base,
      title: appTitle(app.name, cat?.name),
      h1: app.name,
      description: DESCRIPTIONS[path] ?? clip(`${app.name}: ${app.tagline}. ${app.description}`),
      image: app.iconImage && !app.iconImage.startsWith('data:') ? new URL(app.iconImage, SITE).href : undefined,
      body: `<p>${esc(app.tagline)}</p>${app.promoted ? '<p>Sponsored</p>' : ''}${app.reward ? `<p>${esc(`Earn ${app.reward} when you install through OshAds. ${REWARD_DISCLOSURE}`)}</p>` : ''}<p>${esc(INSTALL_DISCLOSURE)} ${link('/disclosure', 'How we make money')}</p><p>${esc(app.description)}</p>${extra}<p>${link(`/categories/${app.category}`, `More ${cat?.name ?? ''} apps`)}</p>${related.length ? `<h2>Similar apps</h2>${list(related.map(appItem))}` : ''}`,
      jsonLd: [crumbs([['Home', '/'], [cat?.name ?? 'Apps', `/categories/${app.category}`], [app.name, path]])],
    }
  }
  if (section === 'blog' && slug) {
    const post = allPosts().find((p) => p.slug === slug)
    if (!post) return notFound
    return {
      ...base,
      title: postTitle(post.title),
      h1: post.title,
      description: clip(post.excerpt),
      body: `<p>${esc(post.excerpt)}</p>${markdown(post.body)}`,
      jsonLd: [
        { '@context': 'https://schema.org', '@type': isBlogPost(post) ? 'NewsArticle' : 'Article', headline: post.title, description: post.excerpt, datePublished: post.date, dateModified: post.date, author: { '@type': 'Organization', name: NAME, url: SITE }, publisher: { '@type': 'Organization', name: NAME, logo: { '@type': 'ImageObject', url: `${SITE}/favicon.svg` } }, mainEntityOfPage: SITE + path },
        crumbs([['Home', '/'], ['Blog', '/blog'], [post.title, path]]),
        ...faq(post.body),
      ],
    }
  }
  return notFound
}

/** The site footer's links, so every server-rendered page links to the legal and trust pages. */
const FOOTER = `<footer class="crawl-copy">${footerColumns.map(([title, links]) => `<h2>${esc(title)}</h2>${list(links.map(([to, label]) => link(to, label)))}`).join('')}${list(legalLinks.map(([to, label]) => link(to, label)))}<p>${esc(`© ${COMPANY}, ${ADDRESS}`)}</p></footer>`

/** Fills the built index.html for one page. JSON-LD escapes "<" so a name containing "</script>" can't break out. */
export function renderPage(indexHtml: string, page: Page, app?: { html: string; queries: unknown }) {
  const url = SITE + page.path
  const head = [
    page.status === 200 ? `<link rel="canonical" href="${esc(url)}" />` : '',
    page.noindex ? '<meta name="robots" content="noindex, follow" />' : '',
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${NAME}" />`,
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta name="twitter:card" content="${page.image ? 'summary' : 'summary_large_image'}" />`,
    `<meta property="og:image" content="${esc(page.image ?? `${SITE}/og-image.png`)}" />`,
    page.image ? '' : '<meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" />',
    ...page.jsonLd.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`),
    // Fallback when the page isn't server-rendered: the crawler copy stays in the HTML but out of sight while the app
    // loads (React replaces it on mount). Without JavaScript it is shown as a plain page.
    app ? '' : '<style>.crawl-copy{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}</style>',
    app ? '' : '<noscript><style>.crawl-copy{position:static;width:auto;height:auto;overflow:visible;clip:auto;white-space:normal;padding:24px}</style></noscript>',
  ].filter(Boolean)
  const html = indexHtml
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(page.title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${esc(page.description)}" />`)
    .replace('</head>', () => `    ${head.join('\n    ')}\n  </head>`) // functions: page text may contain $& or $'
  if (!app) return html.replace('<div id="root"></div>', () => `<div id="root"><main class="crawl-copy"><h1>${esc(page.h1)}</h1>${page.body}</main>${FOOTER}</div>`)
  // The server-rendered app, with the query results it used so the browser hydrates the same page (src/main.tsx).
  // The public theme class is set here so the page is styled before any script runs.
  return html
    .replace('<html lang="en">', '<html lang="en" class="site">')
    .replace('<div id="root"></div>', () => `<div id="root">${app.html}</div><script>window.__OSH_QUERIES__=${JSON.stringify(app.queries).replace(/</g, '\\u003c')}</script>`)
}

/** /llms.txt: a plain map of the site for AI assistants (https://llmstxt.org). */
export function llmsTxt(apps: MobileApp[]) {
  const live = apps.filter((a) => a.status === 'live')
  return [
    `# ${NAME}`,
    '',
    `> ${DEFAULT_DESC}`,
    '',
    '## Categories',
    ...categories.map((c) => `- [${c.name}](${SITE}/categories/${c.slug}): ${c.description}`),
    '',
    '## Free browser games',
    ...games.map((g) => `- [${g.name}](${SITE}/games/${g.id}): ${g.about}`),
    '',
    '## Blog',
    ...allPosts().filter(isBlogPost).map((p) => `- [${p.title}](${SITE}/blog/${p.slug}): ${p.excerpt}`),
    '',
    '## Apps',
    ...live.map((a) => `- [${a.name}](${SITE}/app/${a.slug}): ${a.tagline}`),
    '',
  ].join('\n')
}

/** A category with no listed app and no written guide: nothing worth indexing (noindex, left out of the sitemap). */
export const emptyCategory = (slug: string, live: MobileApp[]) => !categoryGuides[slug as keyof typeof categoryGuides] && !live.some((a) => a.category === slug)

/**
 * sitemap.xml from the live catalogue, so apps added in the dashboard reach search engines without a rebuild.
 * Each URL once; lastmod only where the content has a real date (a post's or a listing's), never the build date.
 */
export function sitemapXml(apps: MobileApp[]) {
  const live = apps.filter((a) => a.status === 'live' && !REDIRECTS[`/app/${a.slug}`])
  const urls = new Map<string, string | undefined>([
    ...['/', '/about', '/blog', '/brands', '/categories', '/explore', '/games', '/rewards', '/trending', ...Object.keys(legalPages)].map((p) => [p, undefined] as const),
    ...categories.filter((c) => !emptyCategory(c.slug, live)).map((c) => [`/categories/${c.slug}`, undefined] as const),
    ...games.map((g) => [`/games/${g.id}`, undefined] as const),
    ...allPosts().map((p) => [`/blog/${p.slug}`, p.date] as const),
    ...live.map((a) => [`/app/${a.slug}`, a.updatedAt?.slice(0, 10) || undefined] as const),
  ])
  const entry = ([loc, mod]: [string, string | undefined]) => `  <url><loc>${esc(SITE + loc)}</loc>${mod ? `<lastmod>${mod}</lastmod>` : ''}</url>`
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...urls].map(entry).join('\n')}\n</urlset>\n`
}
