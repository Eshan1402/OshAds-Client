/**
 * OshAds server: the API, login, the traffic counter and (in production) the built website, in one process.
 *
 *   Public   GET  /api/public                 live apps + client names
 *            GET  /api/recommendations        ?interests=a,b&viewed=id1,id2&limit=8
 *            POST /api/events                 traffic event or impression batch (see src/lib/track.ts)
 *            POST /api/click                  Download click → { redirect, clickId, reward }
 *            GET  /api/wallet/:walletId       Osh coins for an anonymous browser wallet
 *            POST /api/consent { accept }     cookie choice: sets or clears the returning-visitor cookie
 *            GET  /api/postback?click_id&event=install&payout&key   advertiser tracker confirms an install
 *   Auth     POST /api/auth/login | /api/auth/logout    GET /api/auth/session
 *   Team     GET /api/users    PUT /api/users/:id (self, or team:manage)
 *   Changes  GET /api/changes  every saved edit, newest first (the master sheet's history)
 *   Staff    GET  /api/db                     everything the dashboard needs (signed in)
 *            PUT  /api/docs/:kind/:id         save a document (?create=1 refuses to overwrite)
 *            GET  /api/stats?from&to          traffic counts (analytics:read, or Bearer STATS_TOKEN)
 *            /api/db and /api/analytics also take Bearer STATS_TOKEN: read-only access for the growth tools
 *            GET  /api/analytics?from&to[&hourly=1][&scope=app|client|campaign&id]   every dashboard number
 *            GET  /api/live | /api/health     visitors in the last 5 minutes · service checks
 *            GET  /api/admin/rewards?status   POST /api/admin/rewards/:id/confirm|reject   (campaigns:write)
 *            POST /api/admin/reset            reload the starter catalogue (settings:manage)
 *
 * Run: npm run server   (reads .env.local; see .env.example)
 */
import { existsSync, readFileSync, statSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { extname, join, normalize, resolve } from 'node:path'
import { randomBytes, timingSafeEqual } from 'node:crypto'
import { campaignRunning, recommend } from '../src/lib/recommend'
import { AGE_GATED } from '../src/data/apps'
import { LEAD_INTERESTS } from '../src/data/leads'
import { postProblems, type BlogPost } from '../src/data/posts'
import type { Campaign, CategorySlug, Client, MobileApp, Permission } from '../src/types'
import * as auth from './auth'
import * as google from './google'
import { allDocs, getDoc, KINDS, listChanges, logChanges, putDoc, seedDocs, type Doc, type Kind } from './db'
import { bundle, campaignStats, liveVisitors } from './analytics'
import { appTrends, blogTrending, cleanSource, recordEvent, stats, visitOf } from './events'
import * as rewards from './rewards'
import { limiter } from './limit'
import { hostMedia, llmsTxt, pageFor, REDIRECTS, renderPage, setCustomPosts, sitemapXml } from './seo'

const PORT = Number(process.env.PORT ?? 8788)
const STATS_TOKEN = process.env.STATS_TOKEN ?? ''
const POSTBACK_KEY = process.env.POSTBACK_KEY ?? ''
const TRUST_PROXY = process.env.TRUST_PROXY === '1' // only behind a reverse proxy that sets X-Forwarded-For
const DIST = resolve(process.env.DIST_DIR ?? 'dist')
// Server rendering of public pages (src/entry-server.tsx, built by `npm run build`). Without it, pages fall back to the crawl copy.
type Ssr = { render(path: string, data: unknown): Promise<{ html: string; queries: unknown }> }
const SSR_ENTRY = resolve(process.env.SSR_DIR ?? 'dist-ssr', 'entry-server.js')
const ssr: Ssr | null = existsSync(SSR_ENTRY) ? await import(pathToFileURL(SSR_ENTRY).href) : null

const WRITE_PERMISSION: Record<Kind, Permission> = {
  apps: 'apps:write',
  campaigns: 'campaigns:write',
  clients: 'clients:write',
  reports: 'reports:export',
  notifications: 'analytics:read',
  posts: 'posts:write',
}

/** Dashboard posts visitors may read; drafts stay in the dashboard. */
const publishedPosts = () => allDocs<BlogPost>('posts').filter((p) => p.status === 'published')

class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

function send(res: ServerResponse, status: number, body?: unknown, headers: Record<string, string | string[]> = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers })
  res.end(body === undefined ? '' : JSON.stringify(body))
}

function readBody(req: IncomingMessage, limit: number) {
  return new Promise<string>((resolveBody, reject) => {
    let size = 0
    const chunks: Buffer[] = []
    req.on('data', (c: Buffer) => {
      size += c.length
      if (size > limit) {
        reject(new HttpError(413, 'Request body too large'))
        req.destroy()
      } else chunks.push(c)
    })
    req.on('end', () => resolveBody(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

async function readJson<T>(req: IncomingMessage, limit = 64 * 1024): Promise<T> {
  try {
    return JSON.parse(await readBody(req, limit)) as T
  } catch (e) {
    throw e instanceof HttpError ? e : new HttpError(400, 'Body must be valid JSON')
  }
}

const clientIp = (req: IncomingMessage) =>
  (TRUST_PROXY ? String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim() : '') || req.socket.remoteAddress || ''

/** Country from the CDN in front of us (Cloudflare, Vercel, CloudFront). Unknown without one. */
function countryOf(req: IncomingMessage) {
  if (!TRUST_PROXY) return null
  for (const h of ['cf-ipcountry', 'x-vercel-ip-country', 'cloudfront-viewer-country', 'x-country-code']) {
    const v = String(req.headers[h] ?? '').toUpperCase()
    if (/^[A-Z]{2}$/.test(v) && v !== 'XX' && v !== 'T1') return v
  }
  return null
}

// Set only after the visitor accepts cookies (POST /api/consent): recognises them across days.
const VISITOR_COOKIE = 'osh_vid'
const visitorCookie = (req: IncomingMessage) => /(?:^|;\s*)osh_vid=([\w-]{16,64})/.exec(req.headers.cookie ?? '')?.[1] ?? null
const visit = (req: IncomingMessage) => visitOf(clientIp(req), String(req.headers['user-agent'] ?? ''), countryOf(req), visitorCookie(req))

/** Links a visitor can be sent to must be ordinary web addresses: a `javascript:` link would run code on our site. */
const URL_FIELDS = ['website', 'trackingUrl', 'appStoreUrl', 'playStoreUrl', 'linkedinUrl'] as const
const isWebUrl = (v: unknown) => typeof v === 'string' && /^https?:\/\/[^\s]+$/i.test(v)

const safeEqual = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b))

/** Campaigns as stored, with their delivery computed from real events. */
const liveCampaigns = () => allDocs<Campaign>('campaigns').map((c) => ({ ...c, ...campaignStats(c) }))

/** Blocks cross-site form posts: a browser always sends Origin on these, and it must be this site. */
function sameOrigin(req: IncomingMessage) {
  const origin = req.headers.origin
  if (!origin) return true
  try {
    return new URL(origin).host === req.headers.host
  } catch {
    return false
  }
}

function requireUser(req: IncomingMessage, permission?: Permission) {
  const session = auth.currentSession(req)
  if (!session) throw new HttpError(401, 'Your session has ended. Sign in again.')
  if (permission && !auth.can(session.user, permission)) throw new HttpError(403, 'Your role can’t do that.')
  return session
}

function bearerOk(req: IncomingMessage) {
  const given = Buffer.from(String(req.headers.authorization ?? '').replace(/^Bearer /, ''))
  const want = Buffer.from(STATS_TOKEN)
  return STATS_TOKEN.length >= 16 && given.length === want.length && timingSafeEqual(given, want)
}

/**
 * Trending is computed, never typed in: live apps ranked by the last 7 days of real engagement.
 * Ties (including apps with no traffic yet) keep catalogue order, so the list is never empty.
 */
function withTrending(apps: MobileApp[]) {
  const trends = appTrends()
  const score = (a: MobileApp) => trends.get(a.id)?.score ?? 0
  const rank = new Map(apps.filter((a) => a.status === 'live').sort((a, b) => score(b) - score(a)).map((a, i) => [a.id, i + 1]))
  // A campaign that ends, is paused or spends its budget unfeatures its app with no manual step.
  // Status and dates are checked first; only capped campaigns need their spend, which means scanning their traffic.
  const promoted = new Set(
    allDocs<Campaign>('campaigns')
      .filter((c) => campaignRunning({ ...c, spent: 0 }))
      .filter((c) => c.budget <= 0 || campaignRunning({ ...c, ...campaignStats(c) }))
      .map((c) => c.appId),
  )
  return apps.map((a) => ({
    ...a,
    ...(rank.has(a.id) && { trendingRank: rank.get(a.id), weeklyGrowth: trends.get(a.id)?.growth ?? 0 }),
    promoted: promoted.has(a.id),
  }))
}

/** The public catalogue, rebuilt at most every 30 s and right after any save: building it scans recent traffic. */
let catalogueCache: ({ at: number } & ReturnType<typeof hostMedia>) | null = null
function catalogue() {
  if (!catalogueCache || Date.now() - catalogueCache.at > 30_000) catalogueCache = { at: Date.now(), ...hostMedia(withTrending(allDocs<MobileApp>('apps'))) }
  return catalogueCache
}
/** What visitors see: live apps with a running campaign. Starting, pausing or ending a campaign adds or removes its app automatically. */
const listed = () => catalogue().apps.filter((a) => a.status === 'live' && a.promoted)

// Per-IP, per-minute caps on the public endpoints. Generous because mobile carriers put many people behind one IP.
const LIMITS: Array<[RegExp, (ip: string) => boolean]> = [
  [/^\/api\/leads$/, limiter(5, 60 * 60_000)], // brand enquiry form: 5 an hour per IP
  [/^\/api\/events$/, limiter(600, 60_000)],
  [/^\/api\/click$/, limiter(30, 60_000)],
  [/^\/api\/(consent|wallet\/)/, limiter(60, 60_000)],
  [/^\/api\//, limiter(1200, 60_000)], // everything else, including the dashboard
]

/** Must match an "Authorized redirect URI" in Google Cloud. Set SITE_URL in production so it's always the https address. */
const googleRedirect = (req: IncomingMessage) => `${(process.env.SITE_URL ?? `http://${req.headers.host}`).replace(/\/$/, '')}/api/auth/google/callback`
const oauthCookie = (value: string, maxAge: number) =>
  `g_oauth=${value}; Max-Age=${maxAge}; Path=/api/auth/google; HttpOnly; SameSite=Lax${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`

const isoDay = (s: string | null) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null)
const list = (s: string | null, max: number) => (s ? s.split(',').filter(Boolean).slice(0, max) : [])

async function api(req: IncomingMessage, res: ServerResponse, url: URL) {
  const { pathname } = url
  const method = req.method ?? 'GET'
  if (method !== 'GET' && !sameOrigin(req)) throw new HttpError(403, 'Cross-site request blocked')
  const limited = LIMITS.find(([re]) => re.test(pathname))?.[1]
  if (limited?.(clientIp(req))) throw new HttpError(429, 'Too many requests. Wait a minute and try again.')

  if (method === 'POST' && pathname === '/api/events') {
    const ok = recordEvent(await readBody(req, 8192), visit(req))
    return ok ? send(res, 204) : send(res, 400, { error: 'Unknown event type or malformed body' })
  }

  if (method === 'POST' && pathname === '/api/click') {
    const body = await readJson<{ appId?: unknown; walletId?: unknown; store?: unknown; source?: unknown; adult?: unknown }>(req, 2048)
    const app = allDocs<MobileApp>('apps').find((a) => a.id === body.appId && a.status === 'live')
    if (!app) throw new HttpError(404, 'That app isn’t listed any more.')
    if (AGE_GATED.includes(app.category) && body.adult !== true) throw new HttpError(403, 'Confirm you are 18 or older to open this app.')
    const store = body.store === 'ios' || body.store === 'android' ? body.store : null
    const { clickId, reward } = rewards.recordClick(app.id, visit(req), rewards.validWallet(body.walletId) ? body.walletId : null, cleanSource(body.source))
    // A running campaign's tracking link wins: it's what the advertiser's attribution partner counts installs on.
    const campaign = allDocs<Campaign>('campaigns').find((c) => c.appId === app.id && campaignRunning(c) && isWebUrl(c.tracking.trackingUrl))
    const dest = campaign?.tracking.trackingUrl ?? (store === 'ios' ? app.appStoreUrl : store === 'android' ? app.playStoreUrl : undefined) ?? app.trackingUrl
    if (!isWebUrl(dest)) throw new HttpError(409, 'This app’s link isn’t set up correctly yet.')
    return send(res, 200, { clickId, reward, redirect: dest.replaceAll('{click_id}', clickId).replaceAll('{cid}', campaign?.id ?? '') })
  }

  const walletMatch = /^\/api\/wallet\/([^/]+)$/.exec(pathname)
  if (method === 'GET' && walletMatch) {
    if (!rewards.validWallet(walletMatch[1])) throw new HttpError(400, 'Unknown wallet')
    return send(res, 200, rewards.wallet(walletMatch[1]))
  }

  if (method === 'GET' && pathname === '/api/postback') {
    if (POSTBACK_KEY.length < 16 || !safeEqual(url.searchParams.get('key') ?? '', POSTBACK_KEY)) throw new HttpError(401, 'Invalid postback key')
    const clickId = url.searchParams.get('click_id') ?? ''
    const event = (url.searchParams.get('event') ?? 'install').toLowerCase()
    const payout = Number(url.searchParams.get('payout') ?? 0)
    if (!/^[\w-]{8,64}$/.test(clickId) || !/^[a-z_]{1,32}$/.test(event) || !(payout >= 0 && payout <= 100_000)) throw new HttpError(400, 'Check click_id, event and payout')
    if (!rewards.confirmConversion(clickId, event, payout, 'postback')) throw new HttpError(404, 'Unknown click_id')
    return send(res, 200, { ok: true })
  }

  // Brand enquiries from /brands. Stored as a dashboard notification, so the team sees them in the inbox.
  if (method === 'POST' && pathname === '/api/leads') {
    const b = await readJson<Record<string, unknown>>(req, 8 * 1024)
    if (typeof b.website === 'string' && b.website) return send(res, 201, { ok: true }) // honeypot: only bots fill the hidden field
    const text = (key: string, label: string, max: number, required = true) => {
      const v = typeof b[key] === 'string' ? (b[key] as string).trim() : ''
      if ((required && !v) || v.length > max) throw new HttpError(400, `Please check the ${label} field.`)
      return v
    }
    const name = text('name', 'name', 100)
    const email = text('email', 'email', 200)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'Please enter a valid work email.')
    const company = text('company', 'company', 120)
    const appLink = text('appLink', 'app link', 300, false)
    if (appLink && !isWebUrl(appLink)) throw new HttpError(400, 'The app link must start with https://')
    const interest = text('interest', 'interest', 40)
    if (!(LEAD_INTERESTS as readonly string[]).includes(interest)) throw new HttpError(400, 'Please choose what you need help with.')
    const message = text('message', 'message', 2000, false)
    putDoc('notifications', {
      id: `ntf_${randomBytes(6).toString('hex')}`,
      kind: 'client',
      title: `New brand enquiry: ${company}`,
      body: [`${name} <${email}>`, interest, appLink, message].filter(Boolean).join(' · '),
      createdAt: new Date().toISOString(),
      read: false,
      severity: 'info',
    })
    return send(res, 201, { ok: true })
  }

  if (method === 'POST' && pathname === '/api/consent') {
    const { accept } = await readJson<{ accept?: unknown }>(req, 256)
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
    const cookie =
      accept === true
        ? `${VISITOR_COOKIE}=${visitorCookie(req) ?? randomBytes(18).toString('base64url')}; Max-Age=31536000; Path=/; HttpOnly; SameSite=Lax${secure}`
        : `${VISITOR_COOKIE}=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax${secure}`
    return send(res, 204, undefined, { 'Set-Cookie': cookie })
  }

  if (method === 'GET' && pathname === '/api/public') {
    const apps = listed()
    const clients = allDocs<Client>('clients').map((c) => ({ id: c.id, name: c.name }))
    return send(res, 200, { apps, clients, posts: publishedPosts() })
  }

  if (method === 'GET' && pathname === '/api/blog/trending') return send(res, 200, blogTrending())

  if (method === 'GET' && pathname === '/api/recommendations') {
    const p = url.searchParams
    const limit = Math.min(24, Math.max(1, Number(p.get('limit')) || 8))
    const picks = recommend(listed(), allDocs<Campaign>('campaigns'), {
      interests: list(p.get('interests'), 12) as CategorySlug[],
      viewed: list(p.get('viewed'), 20),
    }, limit)
    return send(res, 200, picks.map((r) => ({ ...r.app, reason: r.reasons[0], sponsored: r.sponsored })))
  }

  if (method === 'GET' && pathname === '/api/auth/options') return send(res, 200, { google: google.googleEnabled(), domain: google.STAFF_DOMAIN })

  if (method === 'GET' && pathname === '/api/auth/google') {
    if (!google.googleEnabled()) return send(res, 302, undefined, { Location: '/login?error=not_configured' })
    const state = randomBytes(24).toString('base64url')
    const nonce = randomBytes(24).toString('base64url')
    return send(res, 302, undefined, { Location: google.authUrl(googleRedirect(req), state, nonce), 'Set-Cookie': oauthCookie(`${state}.${nonce}`, 600) })
  }

  if (method === 'GET' && pathname === '/api/auth/google/callback') {
    const fail = (why: string) => send(res, 302, undefined, { Location: `/login?error=${why}`, 'Set-Cookie': oauthCookie('', 0) })
    const [state = '', nonce = ''] = (/(?:^|;\s*)g_oauth=([^;]+)/.exec(req.headers.cookie ?? '')?.[1] ?? '').split('.')
    const code = url.searchParams.get('code')
    // The state cookie ties Google's answer to the sign-in this browser started, which blocks login CSRF.
    if (!state || !nonce || !code || !safeEqual(url.searchParams.get('state') ?? '', state)) return fail(url.searchParams.get('error') === 'access_denied' ? 'cancelled' : 'expired')
    let claims: Record<string, unknown>
    try {
      claims = await google.exchangeCode(code, googleRedirect(req))
    } catch {
      return fail('google')
    }
    const who = google.checkClaims(claims, nonce)
    if ('error' in who) return fail(who.error)
    const { id, user } = auth.staffUser(who.email, who.name)
    const s = auth.startSession(id, user, false)
    return send(res, 302, undefined, { Location: '/dashboard', 'Set-Cookie': [auth.sessionCookie(s.token), oauthCookie('', 0)] })
  }

  if (method === 'POST' && pathname === '/api/auth/login') {
    if (google.googleEnabled()) throw new HttpError(403, 'Use “Continue with Google” with your work account.')
    if (auth.throttled(clientIp(req))) throw new HttpError(429, 'Too many sign-in attempts. Wait 15 minutes and try again.')
    const body = await readJson<{ email?: unknown; password?: unknown; remember?: unknown }>(req, 4096)
    if (typeof body.email !== 'string' || typeof body.password !== 'string') throw new HttpError(400, 'Enter your email and password.')
    const s = auth.login(body.email, body.password, body.remember === true)
    if (!s) throw new HttpError(401, 'That email and password combination doesn’t match our records.')
    return send(res, 200, { user: s.user, expiresAt: s.expiresAt }, { 'Set-Cookie': auth.sessionCookie(s.token, { expiresAt: s.remember ? s.expiresAt : undefined }) })
  }

  if (method === 'POST' && pathname === '/api/auth/logout') {
    auth.logout(req)
    return send(res, 204, undefined, { 'Set-Cookie': auth.sessionCookie('', { clear: true }) })
  }

  if (method === 'GET' && pathname === '/api/auth/session') return send(res, 200, requireUser(req))

  if (method === 'GET' && pathname === '/api/users') {
    requireUser(req)
    return send(res, 200, auth.listUsers())
  }

  const userMatch = /^\/api\/users\/([^/]+)$/.exec(pathname)
  if (method === 'PUT' && userMatch) {
    const id = decodeURIComponent(userMatch[1])
    const { user: me } = requireUser(req)
    // Anyone can edit their own name, title and email; changing someone else's needs team:manage.
    if (me.id !== id && !auth.can(me, 'team:manage')) throw new HttpError(403, 'Your role can’t do that.')
    const body = await readJson<{ name?: unknown; title?: unknown; email?: unknown }>(req, 4096)
    const text = (v: unknown, max: number) => (typeof v === 'string' && v.trim() && v.trim().length <= max ? v.trim() : undefined)
    const name = text(body.name, 80)
    const title = body.title === undefined ? undefined : typeof body.title === 'string' && body.title.length <= 80 ? body.title.trim() : null
    const email = text(body.email, 254)?.toLowerCase()
    if (!name) throw new HttpError(400, 'Enter a name.')
    if (title === null) throw new HttpError(400, 'Job title is too long.')
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new HttpError(400, 'Enter a valid email address.')
    const before = auth.listUsers().find((u) => u.id === id)
    const saved = auth.updateUser(id, { name, email, ...(title !== undefined && { title }) })
    if (!saved || !before) throw new HttpError(404, 'No such team member.')
    if (saved === 'taken') throw new HttpError(409, 'Another account already uses that email.')
    logChanges(me.name, 'team', { ...before }, { ...saved })
    return send(res, 200, saved)
  }

  if (method === 'GET' && pathname === '/api/changes') {
    requireUser(req, 'analytics:read')
    return send(res, 200, listChanges())
  }

  if (method === 'GET' && pathname === '/api/db') {
    if (!bearerOk(req)) requireUser(req, 'analytics:read')
    return send(res, 200, { ...Object.fromEntries(KINDS.map((k) => [k, allDocs(k)])), apps: withTrending(allDocs<MobileApp>('apps')), campaigns: liveCampaigns() })
  }

  const docMatch = /^\/api\/docs\/([a-z]+)\/([^/]+)$/.exec(pathname)
  if (method === 'PUT' && docMatch) {
    const kind = docMatch[1] as Kind
    const id = decodeURIComponent(docMatch[2])
    if (!KINDS.includes(kind)) throw new HttpError(404, 'Unknown collection')
    const { user: editor } = requireUser(req, WRITE_PERMISSION[kind])
    // shortcut: checks shape only (object with matching id); add per-kind zod schemas before opening writes to clients.
    const doc = await readJson<Doc>(req, 2 * 1024 * 1024) // apps may carry uploaded icons as data URLs
    if (!doc || typeof doc !== 'object' || Array.isArray(doc) || doc.id !== id || id.length > 64) throw new HttpError(400, 'Document id must match the URL.')
    if (kind === 'apps') {
      const bad = URL_FIELDS.find((f) => doc[f] !== undefined && doc[f] !== '' && !isWebUrl(doc[f]))
      if (bad) throw new HttpError(400, `${bad} must be a web address starting with https://`)
      delete doc.promoted // computed from campaigns on every load; storing it would keep an ended campaign featured
      doc.updatedAt = new Date().toISOString().slice(0, 10) // the sitemap's lastmod tells search engines which listings changed
    }
    if (kind === 'posts') {
      // Only the known fields are kept; author and updatedAt come from the server, not the browser.
      const p = doc as Partial<BlogPost>
      const others = allDocs<BlogPost>('posts')
      const problem = Object.values(postProblems(p, others))[0]
      if (problem) throw new HttpError(others.some((x) => x.slug === p.slug && x.id !== id) ? 409 : 400, problem)
      const clean: BlogPost = { id, slug: p.slug!, title: p.title!.trim(), excerpt: p.excerpt!.trim(), category: p.category!, date: p.date!, body: p.body!.trim(), status: p.status!, author: editor.name, updatedAt: new Date().toISOString() }
      for (const k of Object.keys(doc)) delete doc[k]
      Object.assign(doc, clean)
    }
    if (kind === 'campaigns') {
      const link = (doc.tracking as { trackingUrl?: unknown } | undefined)?.trackingUrl
      if (link !== undefined && link !== '' && !isWebUrl(link)) throw new HttpError(400, 'Tracking URL must be a web address starting with https://')
    }
    const before = getDoc(kind, id)
    if (putDoc(kind, doc, url.searchParams.get('create') === '1') === 'exists') throw new HttpError(409, 'That ID is already taken. Try again.')
    if (kind !== 'notifications') logChanges(editor.name, kind, before, doc) // the master sheet's change history
    catalogueCache = null // a saved app or campaign shows on the site straight away
    if (kind === 'posts') setCustomPosts(allDocs<BlogPost>('posts')) // the post's page, sitemap and llms.txt update at once
    return send(res, 200, doc)
  }

  if (method === 'GET' && pathname === '/api/stats') {
    if (!bearerOk(req)) requireUser(req, 'analytics:read')
    const today = new Date().toISOString().slice(0, 10)
    const to = isoDay(url.searchParams.get('to')) ?? today
    return send(res, 200, stats(isoDay(url.searchParams.get('from')) ?? to, to))
  }

  if (method === 'GET' && pathname === '/api/analytics') {
    if (!bearerOk(req)) requireUser(req, 'analytics:read')
    const p = url.searchParams
    const today = new Date().toISOString().slice(0, 10)
    let from = isoDay(p.get('from')) ?? today
    let to = isoDay(p.get('to')) ?? today
    const id = p.get('id') ?? ''
    const campaigns = allDocs<Campaign>('campaigns')
    let appIds: string[] | null = null
    if (p.get('scope') === 'app') appIds = [id]
    else if (p.get('scope') === 'client') appIds = allDocs<MobileApp>('apps').filter((a) => a.clientId === id).map((a) => a.id)
    else if (p.get('scope') === 'campaign') {
      const c = campaigns.find((x) => x.id === id)
      if (!c) throw new HttpError(404, 'Campaign not found')
      appIds = [c.appId]
      if (from < c.startDate) from = c.startDate
      if (to > c.endDate) to = c.endDate
      if (from > to) to = from
    }
    return send(res, 200, bundle({ from, to, hourly: p.get('hourly') === '1' }, appIds, campaigns))
  }

  if (method === 'GET' && pathname === '/api/live') {
    requireUser(req, 'analytics:read')
    return send(res, 200, { visitors: liveVisitors() })
  }

  if (method === 'GET' && pathname === '/api/health') {
    requireUser(req, 'analytics:read')
    const t = performance.now()
    liveVisitors()
    const dbMs = Math.round(performance.now() - t)
    return send(res, 200, [
      { name: 'API', status: 'operational', latencyMs: 0 },
      { name: 'Database', status: dbMs < 500 ? 'operational' : 'degraded', latencyMs: dbMs },
      { name: 'Install postbacks', status: POSTBACK_KEY.length >= 16 ? 'operational' : 'degraded', latencyMs: 0 },
    ])
  }

  if (method === 'GET' && pathname === '/api/admin/rewards') {
    requireUser(req, 'campaigns:write')
    const status = url.searchParams.get('status') ?? 'pending'
    if (!['pending', 'confirmed', 'rejected'].includes(status)) throw new HttpError(400, 'Unknown status')
    return send(res, 200, rewards.rewardsForReview(status))
  }

  const rewardMatch = /^\/api\/admin\/rewards\/(\d+)\/(confirm|reject)$/.exec(pathname)
  if (method === 'POST' && rewardMatch) {
    requireUser(req, 'campaigns:write')
    const id = Number(rewardMatch[1])
    if (rewardMatch[2] === 'reject') return rewards.rejectReward(id) ? send(res, 204) : send(res, 409, { error: 'Already decided' })
    const clickId = rewards.rewardClick(id)
    if (!clickId) throw new HttpError(404, 'Reward not found')
    rewards.confirmConversion(clickId, 'install', 0, 'staff')
    return send(res, 204)
  }

  if (method === 'POST' && pathname === '/api/admin/reset') {
    requireUser(req, 'settings:manage')
    seedDocs(true)
    catalogueCache = null
    return send(res, 204)
  }

  throw new HttpError(404, 'Not found')
}

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.json': 'application/json',
  '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.woff2': 'font/woff2',
}

/** Serves built files as they are; every page URL gets index.html filled in for that page (see server/seo.ts), server-rendered where possible. */
async function staticFile(res: ServerResponse, pathname: string, search = '') {
  const safe = normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, '')
  const file = join(DIST, safe)
  const headers = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin' }
  if (file.startsWith(DIST) && !file.endsWith('index.html') && existsSync(file) && statSync(file).isFile()) {
    res.writeHead(200, { ...headers, 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Cache-Control': safe.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache' })
    return res.end(readFileSync(file))
  }
  const index = join(DIST, 'index.html')
  if (!existsSync(index)) return send(res, 404, { error: 'Site not built. Run npm run build.' })
  const apps = listed()
  const page = pageFor(safe, apps)
  let app: Awaited<ReturnType<Ssr['render']>> | undefined
  if (ssr && !/^\/(dashboard|login)(\/|$)/.test(safe)) {
    try {
      app = await ssr.render(safe + search, { apps, clients: allDocs<Client>('clients').map((c) => ({ id: c.id, name: c.name })), posts: publishedPosts() })
      // A component that threw leaves an empty client-only boundary: crawlers would get no content, so send the crawl copy.
      if (app.html.includes('<!--$!-->')) {
        console.error(`Server render of ${safe} hit a component error (logged above); sending the crawl copy instead.`)
        app = undefined
      }
    } catch (e) {
      console.error(`Server render failed for ${safe}; sending the crawl copy instead.`, e)
    }
  }
  res.writeHead(page.status, { ...headers, 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' })
  res.end(renderPage(readFileSync(index, 'utf8'), page, app))
}

seedDocs()
setCustomPosts(allDocs<BlogPost>('posts'))
// CPI was folded into CPA (both pay per confirmed install); move stored campaigns over once.
for (const c of allDocs<Campaign>('campaigns')) if ((c.payoutModel as string) === 'CPI') putDoc('campaigns', { ...c, payoutModel: 'CPA' } as never)
auth.seedUsers()

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://local')
  try {
    if (url.pathname.startsWith('/api/')) return await api(req, res, url)
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'Method not allowed' })
    if (url.pathname === '/llms.txt') {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache' })
      return res.end(llmsTxt(listed()))
    }
    if (url.pathname === '/sitemap.xml') {
      res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'no-cache' })
      return res.end(sitemapXml(listed()))
    }
    if (url.pathname.startsWith('/media/')) {
      // Only listed apps' images; ?v= changes whenever the image does, so browsers may keep them a year.
      const id = decodeURIComponent(url.pathname.split('/')[2] ?? '')
      const file = listed().some((a) => a.id === id) ? catalogue().files.get(url.pathname) : undefined
      if (!file) return send(res, 404, { error: 'Not found' })
      res.writeHead(200, { 'Content-Type': file.type, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' })
      return res.end(file.body)
    }
    const moved = REDIRECTS[url.pathname.replace(/\/+$/, '')]
    if (moved) {
      res.writeHead(301, { Location: moved + url.search, 'Cache-Control': 'public, max-age=86400' })
      return res.end()
    }
    await staticFile(res, url.pathname, url.search)
  } catch (e) {
    if (e instanceof HttpError) return send(res, e.status, { error: e.message })
    console.error(e)
    send(res, 500, { error: 'Something went wrong on our side. Try again.' })
  }
}).listen(PORT, () => console.log(`OshAds server on http://localhost:${PORT}`))
