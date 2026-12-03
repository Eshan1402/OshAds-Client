import { motion } from 'framer-motion'
import { ArrowRight, ChevronRight, Search, ShieldCheck, Store, UserRoundX } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { REWARD_COINS } from '@/data/apps'
import { categories, categoryBySlug } from '@/data/categories'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { useQuery } from '@/hooks/useQuery'
import { appsService } from '@/services/appsService'
import { AppIcon } from '@/components/ui/AppIcon'
import { Skeleton } from '@/components/ui/Feedback'

const ease = [0.16, 1, 0.3, 1] as const

/** Users' homepage hero: one message, a search box, and a real panel of apps that are live right now. */
export function Hero() {
  const reduced = usePrefersReducedMotion()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const live = useQuery('apps:hero', () => appsService.list()).data
  const enter = (delay: number) => ({
    initial: reduced ? false : ({ opacity: 0, y: 12 } as const),
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease },
  })

  return (
    <section className="border-b border-line bg-[radial-gradient(80%_60%_at_85%_0%,rgb(27_63_208/0.06),transparent_70%)]" aria-labelledby="hero-title">
      <div className="container-page mx-auto grid max-w-[1200px] items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div className="min-w-0">
          <motion.h1 {...enter(0)} id="hero-title" className="max-w-[16ch] text-4xl font-bold leading-[1.08] tracking-[-0.03em] text-fg sm:text-5xl lg:text-[56px]">
            Find apps worth <span className="italic text-accent-text">installing.</span>
          </motion.h1>
          <motion.p {...enter(0.08)} className="mt-5 max-w-[46ch] text-lg leading-relaxed text-muted">
            Plain-language guides to every app, links to official stores only, and {REWARD_COINS} Osh coins on reward installs.
          </motion.p>

          <motion.form
            {...enter(0.16)}
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              navigate(q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : '/search')
            }}
            className="mt-8 flex h-14 w-full max-w-[520px] items-center gap-2 rounded-xl border border-line-strong bg-surface pl-4 pr-1.5 shadow-[0_8px_24px_-16px_rgb(11_21_38/0.35)] transition focus-within:border-accent focus-within:shadow-[var(--ring)]"
          >
            <Search className="size-5 shrink-0 text-subtle" aria-hidden />
            <label htmlFor="hero-search" className="sr-only">Search apps</label>
            <input
              id="hero-search"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search apps, e.g. loans"
              className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-fg outline-none placeholder:text-subtle"
            />
            <button type="submit" className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-lg bg-accent px-5 text-sm font-semibold text-white transition hover:bg-accent-hover active:scale-[0.98]">
              Search
            </button>
          </motion.form>

          {live && live.length > 0 && (
            <motion.ul {...enter(0.22)} className="mt-5 flex flex-wrap gap-2" aria-label="Popular categories">
              {categories.filter((c) => live.some((a) => a.category === c.slug)).slice(0, 5).map((c) => (
                <li key={c.slug}>
                  <Link to={`/categories/${c.slug}`} className="inline-flex h-9 items-center rounded-lg border border-line bg-surface px-3 text-[13px] font-medium text-muted transition hover:border-line-strong hover:text-fg">
                    {c.name}
                  </Link>
                </li>
              ))}
            </motion.ul>
          )}

          <motion.ul {...enter(0.28)} className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted" aria-label="Why people use OshAds">
            <li className="inline-flex items-center gap-2"><ShieldCheck className="size-4 text-accent-text" aria-hidden /> Reviewed listings</li>
            <li className="inline-flex items-center gap-2"><Store className="size-4 text-accent-text" aria-hidden /> Official stores only</li>
            <li className="inline-flex items-center gap-2"><UserRoundX className="size-4 text-accent-text" aria-hidden /> No account needed</li>
          </motion.ul>
        </div>

        <motion.div {...enter(0.18)} className="min-w-0">
          <LivePanel apps={live} />
        </motion.div>
      </div>
    </section>
  )
}

/** A real list of apps that are live right now, not a mock-up: each row opens the app's page. */
function LivePanel({ apps }: { apps?: Awaited<ReturnType<typeof appsService.list>> }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-2 shadow-[0_24px_48px_-32px_rgb(11_21_38/0.45)]">
      <div className="flex items-center justify-between px-4 pb-2 pt-3">
        <p className="text-sm font-semibold text-fg">Live on OshAds</p>
        <Link to="/explore" className="inline-flex items-center gap-1 text-[13px] font-semibold text-accent-text hover:underline">
          See all <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </div>
      <ul className="divide-y divide-line">
        {!apps
          ? Array.from({ length: 5 }).map((_, i) => (
              <li key={i} className="flex items-center gap-3 px-4 py-3">
                <Skeleton className="size-10 rounded-xl" />
                <div className="flex-1 space-y-1.5"><Skeleton className="h-3.5 w-28" /><Skeleton className="h-3 w-20" /></div>
              </li>
            ))
          : apps.slice(0, 5).map((a) => (
              <li key={a.id}>
                <Link to={`/app/${a.slug}`} className="group flex items-center gap-3 rounded-xl px-4 py-3 transition-colors hover:bg-surface-2">
                  <AppIcon app={a} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-fg">{a.name}</span>
                    <span className="block truncate text-xs text-subtle">{categoryBySlug[a.category]?.name}</span>
                  </span>
                  {a.reward && <span className="hidden rounded-md bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-text sm:inline">+{REWARD_COINS} coins</span>}
                  <ChevronRight className="size-4 text-subtle transition-transform group-hover:translate-x-0.5" aria-hidden />
                </Link>
              </li>
            ))}
        {apps && apps.length === 0 && <li className="px-4 py-8 text-center text-sm text-muted">New apps are being added. Check back soon.</li>}
      </ul>
    </div>
  )
}
