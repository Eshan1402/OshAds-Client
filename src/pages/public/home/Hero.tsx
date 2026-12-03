import { motion } from 'framer-motion'
import { ChevronRight, Search, ShieldCheck, Store, UserRoundX } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { REWARD_COINS } from '@/data/apps'
import { categories, categoryBySlug } from '@/data/categories'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { useQuery } from '@/hooks/useQuery'
import { appsService } from '@/services/appsService'
import type { MobileApp } from '@/types'
import { AppIcon } from '@/components/ui/AppIcon'
import { Skeleton } from '@/components/ui/Feedback'
import { Accent, Container, InkHero, Panel } from '@/components/site/Site'

const ease = [0.16, 1, 0.3, 1] as const

/** Users' homepage hero on the ink band: one promise, a search box, and the apps that are live right now. */
export function Hero() {
  const reduced = usePrefersReducedMotion()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const live = useQuery('apps:hero', () => appsService.list()).data
  const enter = (delay: number) => ({
    initial: reduced ? false : ({ opacity: 0, y: 14 } as const),
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease },
  })

  return (
    <>
      <InkHero labelledBy="hero-title">
        <Container className="grid items-center gap-14 pb-20 pt-16 sm:pb-24 sm:pt-20 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
          <div className="min-w-0">
            <motion.p {...enter(0)} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[13px] font-medium text-white/80">
              <ShieldCheck className="size-4 text-[#9db4ff]" aria-hidden /> The free, independent app guide
            </motion.p>
            <motion.h1 {...enter(0.05)} id="hero-title" className="mt-7 text-[44px] font-semibold leading-[1.04] tracking-[-0.045em] sm:text-[56px] xl:text-[64px]">
              Every app, explained <br className="hidden sm:block" />
              <Accent invert>before you install.</Accent>
            </motion.h1>
            <motion.p {...enter(0.12)} className="mt-6 max-w-[44ch] text-lg leading-relaxed text-white/70">
              Plain-language listings, official store links only, and {REWARD_COINS} Osh coins on reward installs.
            </motion.p>

            <motion.form
              {...enter(0.18)}
              role="search"
              onSubmit={(e) => {
                e.preventDefault()
                navigate(q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : '/search')
              }}
              className="mt-9 flex h-16 w-full max-w-[540px] items-center gap-3 rounded-full border border-white/15 bg-white/[0.07] pl-6 pr-2 shadow-[inset_0_1px_0_rgb(255_255_255/0.08)] backdrop-blur-md transition focus-within:border-white/40 focus-within:bg-white/10"
            >
              <Search className="size-5 shrink-0 text-white/60" aria-hidden />
              <label htmlFor="hero-search" className="sr-only">Search apps</label>
              <input
                id="hero-search"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search apps, e.g. loans"
                className="h-full min-w-0 flex-1 bg-transparent text-base text-white outline-none placeholder:text-white/45"
              />
              <button type="submit" className="h-12 shrink-0 rounded-full bg-white px-6 text-sm font-semibold text-night transition hover:bg-white/90 active:scale-[0.98]">
                Search
              </button>
            </motion.form>

            {live && live.length > 0 && (
              <motion.ul {...enter(0.24)} className="mt-6 flex flex-wrap gap-2" aria-label="Popular categories">
                {categories.filter((c) => live.some((a) => a.category === c.slug)).slice(0, 5).map((c) => (
                  <li key={c.slug}>
                    <Link to={`/categories/${c.slug}`} className="inline-flex h-9 items-center rounded-full border border-white/15 px-4 text-[13px] font-medium text-white/75 transition hover:border-white/35 hover:text-white">
                      {c.name}
                    </Link>
                  </li>
                ))}
              </motion.ul>
            )}
          </div>

          <motion.div {...enter(0.14)} className="relative min-w-0">
            <LivePanel apps={live} />
          </motion.div>
        </Container>
      </InkHero>
      <TrustBand apps={live} />
    </>
  )
}

/** Apps live right now, as real rows linking to their pages. */
function LivePanel({ apps }: { apps?: MobileApp[] }) {
  return (
    <Panel tone="night" inner="!bg-surface p-2 text-fg">
      <div className="flex items-center justify-between px-4 pb-3 pt-4">
        <p className="text-sm font-semibold">Live on OshAds</p>
        <span className="num rounded-full bg-surface-2 px-2.5 py-1 text-xs font-medium text-muted">{apps ? `${apps.length} apps` : ' '}</span>
      </div>
      <ul className="space-y-1">
        {!apps
          ? Array.from({ length: 5 }).map((_, i) => (
              <li key={i} className="flex items-center gap-3 px-4 py-3">
                <Skeleton className="size-11 rounded-xl" />
                <div className="flex-1 space-y-1.5"><Skeleton className="h-3.5 w-28" /><Skeleton className="h-3 w-20" /></div>
              </li>
            ))
          : apps.slice(0, 5).map((a) => (
              <li key={a.id}>
                <Link to={`/app/${a.slug}`} className="group flex items-center gap-3.5 rounded-2xl px-4 py-3 transition-colors hover:bg-surface-2">
                  <AppIcon app={a} size="md" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold">{a.name}</span>
                    <span className="block truncate text-xs text-subtle">{categoryBySlug[a.category]?.name}</span>
                  </span>
                  <ChevronRight className="size-4 text-subtle transition-transform group-hover:translate-x-0.5" aria-hidden />
                </Link>
              </li>
            ))}
        {apps && apps.length === 0 && <li className="px-4 py-10 text-center text-sm text-muted">New apps are being added. Check back soon.</li>}
      </ul>
      <Link to="/explore" className="mt-1 flex items-center justify-center gap-1.5 rounded-2xl py-3.5 text-sm font-semibold text-accent-text transition-colors hover:bg-surface-2">
        Explore all apps <ChevronRight className="size-4" aria-hidden />
      </Link>
    </Panel>
  )
}

/** White band under the hero: three plain promises, then a row of real app logos. */
function TrustBand({ apps }: { apps?: MobileApp[] }) {
  const logos = (apps ?? []).filter((a) => a.iconImage).slice(0, 7)
  return (
    <section aria-label="Why people use OshAds" className="border-b border-line bg-surface">
      <Container className="flex flex-col gap-8 py-10 lg:flex-row lg:items-center lg:justify-between">
        <ul className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium text-muted lg:flex-nowrap">
          <li className="inline-flex items-center gap-2"><ShieldCheck className="size-4 text-accent-text" aria-hidden /> Every app checked</li>
          <li className="inline-flex items-center gap-2"><Store className="size-4 text-accent-text" aria-hidden /> Official stores only</li>
          <li className="inline-flex items-center gap-2"><UserRoundX className="size-4 text-accent-text" aria-hidden /> No account needed</li>
        </ul>
        {logos.length > 0 && (
          <ul className="flex flex-wrap items-center gap-3" aria-label="Some of the apps on OshAds">
            {logos.map((a) => (
              <li key={a.id}>
                <Link to={`/app/${a.slug}`} title={a.name} className="block opacity-80 grayscale transition duration-300 hover:opacity-100 hover:grayscale-0">
                  <img src={a.iconImage} alt={a.name} className="size-9 rounded-[10px] bg-white object-cover ring-1 ring-line" loading="lazy" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </section>
  )
}
