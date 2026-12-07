import { motion } from 'framer-motion'
import { CheckCircle2, ChevronRight, Download, ExternalLink, Gift, Info, PackageX, ShieldCheck, Star } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { categoryBySlug } from '@/data/categories'
import { useToast } from '@/context/ToastContext'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { appTitle } from '@/lib/meta'
import { recordAppView } from '@/hooks/useRecentlyViewed'
import { track } from '@/lib/track'
import { AGE_GATED, AGE_KEY, COST_UNVERIFIED, INSTALL_DISCLOSURE, REWARD_COINS, REWARD_DISCLOSURE, SPONSORED_NOTE } from '@/data/apps'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { useQuery } from '@/hooks/useQuery'
import { ApiError } from '@/services/api'
import { appsService } from '@/services/appsService'
import type { MobileApp, Platform } from '@/types'
import { formatCompact, formatDate, formatDownloads } from '@/utils/format'
import { AppCard } from '@/components/apps/AppCard'
import { ScreenshotGallery } from '@/components/apps/ScreenshotGallery'
import { AppIcon } from '@/components/ui/AppIcon'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { DynamicIcon } from '@/components/ui/DynamicIcon'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/Feedback'
import { Stars } from '@/components/ui/Rating'
import { PageTransition, Reveal } from '@/components/layout/PageTransition'
import { Container, Panel } from '@/components/site/Site'

function detectPlatform(): Platform {
  return /iphone|ipad|ipod|macintosh/i.test(navigator.userAgent) ? 'ios' : 'android'
}

function useDownload(app: MobileApp | undefined) {
  const toast = useToast()
  const [pending, setPending] = useState<Platform | 'web' | null>(null)
  /** Without a store, opens the brand's official website. */
  const go = async (store?: Platform) => {
    if (!app) return
    setPending(store ?? 'web')
    // Open synchronously to keep the user-gesture (avoids popup blockers), then redirect.
    const win = window.open('about:blank', '_blank')
    try {
      const { redirect, reward } = await appsService.trackClick(app, store)
      if (win) {
        win.opener = null
        win.location.href = redirect
      } else window.location.href = redirect
      const where = store === 'ios' ? 'the App Store' : store === 'android' ? 'Google Play' : 'the official website'
      toast({
        tone: 'success',
        title: `Opening ${where}`,
        description:
          reward === 'pending'
            ? `${REWARD_COINS} Osh coins are pending in your wallet. They're added once your install is confirmed.`
            : reward === 'confirmed'
              ? `You've already earned the ${REWARD_COINS} Osh coins for ${app.name}.`
              : store ? `${app.name} opens on its official store listing.` : `${app.name} opens on its own website.`,
      })
    } catch (e) {
      win?.close()
      toast({ tone: 'error', title: 'Couldn’t open the store', description: (e as Error).message })
    } finally {
      setPending(null)
    }
  }
  return { go, pending }
}

const hasStore = (app: MobileApp) => !!(app.appStoreUrl || app.playStoreUrl)

function StoreButtons({ app, size = 'lg', pending, onDownload }: { app: MobileApp; size?: 'lg' | 'md'; pending: Platform | 'web' | null; onDownload: (p?: Platform) => void }) {
  if (!hasStore(app)) {
    return (
      <Button size={size} loading={pending === 'web'} onClick={() => onDownload()} leftIcon={<ExternalLink className="size-4" />} className="w-full rounded-full">
        Visit official website
      </Button>
    )
  }
  const preferred = app.platforms.includes(detectPlatform()) ? detectPlatform() : app.platforms[0]
  const ordered = [...app.platforms].sort((a) => (a === preferred ? -1 : 1))
  return (
    <div className="flex flex-col gap-2.5">
      {ordered.map((p, i) => (
        <Button
          key={p}
          size={size}
          variant={i === 0 ? 'primary' : 'outline'}
          loading={pending === p}
          onClick={() => onDownload(p)}
          leftIcon={<Download className="size-4" />}
          className="w-full rounded-full"
        >
          {i === 0 ? 'Download app' : ''} {i === 0 ? <span className="font-normal">· {p === 'ios' ? 'App Store' : 'Google Play'}</span> : p === 'ios' ? 'App Store' : 'Google Play'}
        </Button>
      ))}
    </div>
  )
}

export default function AppDetailPage() {
  const { slug = '' } = useParams()
  const { data: app, error, refetch } = useQuery(`apps:detail:${slug}`, () => appsService.getBySlug(slug))
  const similar = useQuery(app ? `apps:similar:${app.id}` : null, () => appsService.similar(app!.id, 4))
  const { go, pending } = useDownload(app)
  const [adult, setAdult] = useLocalStorage(AGE_KEY, false)
  // The listing is open to everyone; adult-only apps ask for an 18+ confirmation at the install click (SEO audit T2).
  const [ageAsk, setAgeAsk] = useState<{ store?: Platform } | null>(null)
  const install = (store?: Platform) => (app && AGE_GATED.includes(app.category) && !adult ? setAgeAsk({ store }) : go(store))
  useDocumentTitle(app && appTitle(app.name, categoryBySlug[app.category]?.name))
  useEffect(() => {
    if (!app) return
    recordAppView(app.id)
    track('app_view', app.id)
  }, [app])

  if (error) {
    if (error instanceof ApiError && error.status === 404) {
      return (
        <Container className="py-24">
          <EmptyState
            icon={<PackageX />}
            title="This app isn't listed right now"
            description="Its campaign may have ended, or it was removed from OshAds. Explore similar apps instead."
            action={<ButtonLink to="/explore" className="rounded-full">Explore apps</ButtonLink>}
          />
        </Container>
      )
    }
    return <ErrorState error={error} onRetry={refetch} className="container-page py-20" />
  }
  if (!app) return <DetailSkeleton />
  const cat = categoryBySlug[app.category]
  const ratingBars = app.ratingDistribution

  // Rich-result data for Google. Ratings must be the app's real store ratings once live data replaces the seed.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: app.name,
    description: app.tagline,
    applicationCategory: app.category === 'loans' ? 'FinanceApplication' : `${cat.name}Application`, // schema.org has no loans type
    ...(app.platforms.length > 0 && { operatingSystem: app.platforms.map((p) => (p === 'ios' ? 'iOS' : 'Android')).join(', ') }),
    author: { '@type': 'Organization', name: app.developer, ...(app.website && { url: app.website }), ...(app.linkedinUrl && { sameAs: [app.linkedinUrl] }) },
    // shortcut: assumes store-listed apps are free to download; add a price field to MobileApp before listing paid apps.
    ...(hasStore(app) && { offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' } }),
    ...(app.ratingCount > 0 && { aggregateRating: { '@type': 'AggregateRating', ratingValue: app.rating, ratingCount: app.ratingCount } }),
  }

  return (
    <PageTransition>
      {/* Escape "<" so app text can never close the script tag. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <header className="border-b border-line bg-surface">
        <Container className="pb-14 pt-8 sm:pb-16 sm:pt-10">
          <nav aria-label="Breadcrumb" className="mb-10 flex items-center gap-1.5 text-[13px] text-subtle">
            <Link to="/explore" className="hover:text-fg">Explore</Link>
            <ChevronRight className="size-3.5" aria-hidden />
            <Link to={`/categories/${cat.slug}`} className="hover:text-fg">{cat.name}</Link>
            <ChevronRight className="size-3.5" aria-hidden />
            <span className="text-fg" aria-current="page">{app.name}</span>
          </nav>
          <div className="grid gap-12 lg:grid-cols-[1fr_380px] lg:gap-16">
            <div className="min-w-0">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 22 }}>
                  <AppIcon app={app} size="xl" className="shadow-[0_20px_40px_-20px_rgb(10_20_48/0.5)]" />
                </motion.div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-surface-2 px-3 py-1 text-xs font-medium text-muted">{cat.name}</span>
                    {app.badge && <span className="rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-text">{app.badge}</span>}
                    {app.promoted && <Link to="/disclosure" aria-label={`${SPONSORED_NOTE} How we make money`} title={SPONSORED_NOTE} className="rounded-full border border-line px-3 py-1 text-xs font-medium text-subtle hover:text-fg">Sponsored</Link>}
                  </div>
                  <h1 className="mt-4 text-[40px] font-semibold leading-[1.05] tracking-[-0.04em] text-fg sm:text-[54px]">{app.name}</h1>
                  <p className="mt-3 text-lg text-muted">{app.tagline}</p>
                  <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-subtle">
                    <span>by <span className="font-medium text-fg">{app.developer}</span></span>
                    {app.website && <a href={app.website} target="_blank" rel="noopener noreferrer" onClick={() => track('outbound', app.id, { label: 'website' })} className="inline-flex items-center gap-1 font-medium text-accent-text hover:underline">{new URL(app.website).hostname.replace(/^www\./, '')} <ExternalLink className="size-3" aria-hidden /></a>}
                    {app.linkedinUrl && <a href={app.linkedinUrl} target="_blank" rel="noopener noreferrer" onClick={() => track('outbound', app.id, { label: 'linkedin' })} className="inline-flex items-center gap-1 font-medium text-accent-text hover:underline">LinkedIn <ExternalLink className="size-3" aria-hidden /></a>}
                  </p>
                </div>
              </div>
              <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-6 border-t border-line pt-8">
                {app.ratingCount > 0 && <Stat label={`${formatCompact(app.ratingCount)} ratings`} value={<span className="inline-flex items-center gap-1.5">{app.rating.toFixed(1)} <Star className="size-4 text-gold-500" fill="currentColor" strokeWidth={0} /></span>} />}
                {app.downloads > 0 && <Stat label="Downloads" value={formatDownloads(app.downloads)} />}
                <Stat label="Category" value={cat.name} />
                {app.platforms.length > 0 && <Stat label="Platforms" value={app.platforms.map((p) => (p === 'ios' ? 'iOS' : 'Android')).join(' · ')} />}
                {app.ageRating && <Stat label="Age" value={app.ageRating} />}
              </dl>
            </div>

            <Panel className="lg:self-start" inner="p-7">
              <p className="text-sm font-semibold text-fg">Get {app.name}</p>
              {app.reward && (
                <div className="mt-4 flex items-start gap-3 rounded-2xl bg-accent-soft p-4 text-sm text-fg">
                  <Gift className="mt-0.5 size-5 shrink-0 text-accent-text" aria-hidden />
                  <span><span className="font-semibold">Earn {app.reward}</span> when you install through OshAds. They reach your <Link to="/rewards" className="font-medium text-accent-text underline-offset-2 hover:underline">wallet</Link> once the install is confirmed. {REWARD_DISCLOSURE}</span>
                </div>
              )}
              <div className="mt-5">
                <StoreButtons app={app} pending={pending} onDownload={install} />
              </div>
              <p className="mt-4 flex items-center gap-2 text-xs text-subtle">
                <ShieldCheck className="size-4 shrink-0 text-success" aria-hidden /> {hasStore(app) ? ['Free to download', 'Opens the official store listing', app.size].filter(Boolean).join(' · ') : 'Opens the official website'}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-subtle">
                {INSTALL_DISCLOSURE} <Link to="/disclosure" className="font-medium text-accent-text underline-offset-2 hover:underline">How we make money</Link>
              </p>
            </Panel>
          </div>
        </Container>
      </header>

      <Container className="grid gap-14 py-16 sm:py-20 lg:grid-cols-[1fr_320px] lg:gap-16">
        <div className="min-w-0 space-y-16">
          <Reveal>
            <section aria-labelledby="about-title">
              <h2 id="about-title" className="text-[28px] font-semibold tracking-[-0.03em] text-fg">About {app.name}</h2>
              <p className="mt-4 max-w-[68ch] text-[17px] leading-8 text-muted">{app.description}</p>
              {app.tags.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {app.tags.map((t) => (
                    <Link key={t} to={`/search?q=${encodeURIComponent(t)}`} className="inline-flex min-h-10 items-center rounded-full border border-line bg-surface px-4 text-[13px] text-muted transition hover:border-line-strong hover:text-fg sm:min-h-9">{t}</Link>
                  ))}
                </div>
              )}
            </section>
          </Reveal>

          {app.category === 'loans' && (
            <section aria-labelledby="cost-title">
              <h2 id="cost-title" className="text-[28px] font-semibold tracking-[-0.03em] text-fg">What it costs</h2>
              <p className="mt-4 flex max-w-[68ch] items-start gap-3 rounded-2xl border border-line bg-surface p-5 text-[15px] leading-relaxed text-fg">
                <Info className="mt-0.5 size-5 shrink-0 text-accent-text" aria-hidden /> {COST_UNVERIFIED}
              </p>
            </section>
          )}

          {(app.benefits.length > 0 || app.ratingCount > 0) && (
            <Reveal>
              <section aria-labelledby="why-title">
                <h2 id="why-title" className="text-[28px] font-semibold tracking-[-0.03em] text-fg">Why people use it</h2>
                <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                  {[...app.benefits, ...(app.ratingCount > 0 ? [`Rated ${app.rating.toFixed(1)} stars by ${formatCompact(app.ratingCount)} people`] : [])].map((b) => (
                    <li key={b} className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-5">
                      <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
                      <span className="text-[15px] text-fg">{b}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </Reveal>
          )}

          {(app.screenshots > 0 || !!app.screenshotImages?.length) && (
            <section aria-labelledby="shots-title">
              <h2 id="shots-title" className="-mb-12 text-[28px] font-semibold tracking-[-0.03em] text-fg">Screenshots</h2>
              <ScreenshotGallery app={app} />
            </section>
          )}

          {app.features.length > 0 && (
            <section aria-labelledby="feat-title">
              <h2 id="feat-title" className="text-[28px] font-semibold tracking-[-0.03em] text-fg">Key features</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {app.features.map((f, i) => (
                  <Reveal key={f.title} delay={i * 0.05}>
                    <div className="h-full rounded-3xl border border-line bg-surface p-6">
                      <span className="grid size-11 place-items-center rounded-2xl" style={{ background: `${app.colors[0]}1a`, color: app.colors[1] }}>
                        <DynamicIcon name={f.icon} className="size-5" />
                      </span>
                      <h3 className="mt-5 text-base font-semibold text-fg">{f.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">{f.description}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </section>
          )}

          {app.ratingCount > 0 && (
            <section aria-labelledby="rating-title">
              <h2 id="rating-title" className="text-[28px] font-semibold tracking-[-0.03em] text-fg">Ratings</h2>
              <Panel className="mt-6" inner="flex flex-col gap-8 p-7 sm:flex-row sm:items-center sm:p-9">
                <div className="text-center sm:w-44">
                  <p className="num text-6xl font-semibold tracking-[-0.05em] text-fg">{app.rating.toFixed(1)}</p>
                  <Stars value={app.rating} size={18} className="mt-2" />
                  <p className="num mt-2 text-sm text-subtle">{app.ratingCount.toLocaleString()} ratings</p>
                </div>
                <div className="flex-1 space-y-2.5">
                  {ratingBars.map((share, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="num w-6 text-right text-xs font-medium text-muted">{5 - i}</span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                        <motion.div className="h-full rounded-full bg-fg" initial={{ width: 0 }} whileInView={{ width: `${share * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.9, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }} />
                      </div>
                      <span className="num w-10 text-right text-xs text-subtle">{Math.round(share * 100)}%</span>
                    </div>
                  ))}
                </div>
              </Panel>
              <p className="mt-3 flex items-center gap-1.5 text-xs text-subtle"><Info className="size-3.5" aria-hidden /> Ratings combined from the App Store and Google Play.</p>
            </section>
          )}
        </div>

        <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-3xl border border-line bg-surface p-6">
            <p className="text-sm font-semibold text-fg">Details</p>
            <dl className="mt-4 space-y-3 text-sm">
              {[
                ['Developer', app.developer],
                ['Version', app.version],
                ['Listed', app.updatedAt && formatDate(app.updatedAt)],
                ['Size', app.size],
                ['Age rating', app.ageRating],
              ].filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="text-subtle">{k}</dt>
                  <dd className="num truncate text-right font-medium text-fg">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="rounded-3xl bg-surface-2 p-6 text-[13px] leading-relaxed text-muted">
            <p className="font-semibold text-fg">Why you&apos;re seeing this</p>
            <p className="mt-1.5">{app.name} is a paid campaign from {app.developer}. Our team checked it for quality and privacy before listing it.</p>
            <Link to="/about#trust" className="mt-3 inline-flex items-center gap-1 font-semibold text-accent-text hover:underline">How we review apps <ChevronRight className="size-3.5" /></Link>
          </div>
        </aside>
      </Container>

      <section className="border-t border-line bg-surface" aria-labelledby="similar-title">
        <Container className="py-16 sm:py-20">
          <div className="mb-10 flex items-end justify-between gap-4">
            <h2 id="similar-title" className="text-[28px] font-semibold tracking-[-0.03em] text-fg">Similar apps</h2>
            <Link to={`/categories/${cat.slug}`} className="inline-flex items-center gap-1 text-sm font-semibold text-accent-text">All {cat.name} <ChevronRight className="size-4" /></Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {similar.data ? similar.data.map((a) => <AppCard key={a.id} app={a} />) : Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-72 rounded-3xl" />)}
          </div>
        </Container>
      </section>

      {/* Mobile sticky CTA */}
      <div data-sticky-cta className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-3">
          <AppIcon app={app} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-fg">{app.name}</p>
            <p className="num truncate text-xs text-subtle">{[app.rating > 0 && `★ ${app.rating.toFixed(1)}`, app.downloads > 0 && formatDownloads(app.downloads), app.website && new URL(app.website).hostname.replace(/^www\./, '')].filter(Boolean).join(' · ')}</p>
          </div>
          <Button size="md" className="rounded-full px-5" loading={!!pending} onClick={() => install(hasStore(app) ? (app.platforms.includes(detectPlatform()) ? detectPlatform() : app.platforms[0]) : undefined)} leftIcon={hasStore(app) ? <Download className="size-4" /> : <ExternalLink className="size-4" />}>
            {hasStore(app) ? 'Get' : 'Visit'}
          </Button>
        </div>
      </div>
      <div className="h-20 lg:hidden" />
      <Modal
        open={!!ageAsk}
        onClose={() => setAgeAsk(null)}
        size="sm"
        title="Confirm your age"
        description="This app is for adults. Confirm you are 18 or older to continue to the official store."
        footer={
          <>
            <Button variant="outline" onClick={() => setAgeAsk(null)}>Cancel</Button>
            <Button
              data-autofocus
              onClick={() => {
                // Still inside the click, so the store opens in a new tab without a popup block.
                setAdult(true)
                setAgeAsk(null)
                go(ageAsk?.store)
              }}
            >
              I&apos;m 18 or older
            </Button>
          </>
        }
      />
    </PageTransition>
  )
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dd className="num text-xl font-semibold tracking-[-0.02em] text-fg">{value}</dd>
      <dt className="mt-1 text-xs text-subtle">{label}</dt>
    </div>
  )
}

function DetailSkeleton() {
  return (
    <div className="container-page mx-auto max-w-[1200px] py-12" aria-busy="true" aria-label="Loading app">
      <Skeleton className="h-4 w-48" />
      <div className="mt-8 flex gap-5">
        <Skeleton className="size-24 rounded-2xl" />
        <div className="flex-1 space-y-3 pt-2">
          <Skeleton className="h-10 w-1/2" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-4 w-1/4" />
        </div>
      </div>
      <Skeleton className="mt-8 h-20 w-full max-w-2xl rounded-2xl" />
      <Skeleton className="mt-6 h-12 w-56 rounded-xl" />
      <div className="mt-14 space-y-3">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-4 w-full max-w-3xl" />
        <Skeleton className="h-4 w-5/6 max-w-3xl" />
      </div>
    </div>
  )
}
