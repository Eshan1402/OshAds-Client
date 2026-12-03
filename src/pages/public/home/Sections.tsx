import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { categories } from '@/data/categories'
import { postCategories, posts, readMinutes } from '@/data/posts'
import { useQuery } from '@/hooks/useQuery'
import { appsService } from '@/services/appsService'
import type { CategorySlug } from '@/types'
import { cn } from '@/utils/cn'
import { formatDate } from '@/utils/format'
import { AppCard, AppCardSkeleton } from '@/components/apps/AppCard'
import { DynamicIcon } from '@/components/ui/DynamicIcon'
import { ErrorState } from '@/components/ui/Feedback'
import { Accent, ArrowLink, Cta, Heading, Panel, Section } from '@/components/site/Site'

const exploreFilters: Array<{ value: CategorySlug | 'all'; label: string }> = [{ value: 'all', label: 'All' }, ...categories.map((c) => ({ value: c.slug, label: c.name }))]

/** Popular apps with category filters: the main thing people come for. */
export function ExploreSection() {
  const [cat, setCat] = useState<CategorySlug | 'all'>('all')
  const all = useQuery('apps:list:all', () => appsService.list()).data
  const filters = exploreFilters.filter((f) => f.value === 'all' || all?.some((a) => a.category === f.value))
  const { data, error, refetch } = useQuery(`apps:list:${cat}:popular`, () => appsService.list({ category: cat, sort: 'popular' }), { keepPrevious: true })
  return (
    <Section labelledBy="explore-title">
      <Heading id="explore-title" eyebrow="Popular now" title={<>Apps worth <Accent>a closer look.</Accent></>} lead="Each one checked by our team, summarised in plain words, and linked to its official store." action={<ArrowLink to="/explore">Explore all apps</ArrowLink>} />
      {filters.length > 2 && (
        <div className="-mx-4 mb-10 flex gap-2 overflow-x-auto px-4 scrollbar-none sm:mx-0 sm:px-0" role="tablist" aria-label="Filter by category">
          {filters.map((f) => (
            <button
              key={f.value}
              role="tab"
              aria-selected={cat === f.value}
              onClick={() => setCat(f.value)}
              className={cn(
                'h-10 shrink-0 rounded-full border px-5 text-sm font-medium transition-colors duration-200',
                cat === f.value ? 'border-fg bg-fg text-white' : 'border-line bg-surface text-muted hover:border-line-strong hover:text-fg',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}
      {error ? (
        <ErrorState title="Unable to load apps" error={error} onRetry={refetch} />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {data
              ? data.slice(0, 8).map((a) => (
                  <motion.div key={a.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                    <AppCard app={a} />
                  </motion.div>
                ))
              : Array.from({ length: Math.min(8, all?.length ?? 4) }).map((_, i) => <AppCardSkeleton key={i} />)}
          </AnimatePresence>
        </div>
      )}
    </Section>
  )
}

/** Categories as calm rows: icon, name, count. A different shape from the app grid above it. */
export function CategoriesSection() {
  const { data } = useQuery('apps:list:all', () => appsService.list())
  const count = (slug: string) => data?.filter((a) => a.category === slug).length ?? 0
  const shown = categories.filter((c) => !data || count(c.slug))
  return (
    <Section tone="white" labelledBy="cat-title">
      <Heading id="cat-title" title="Browse by category" lead="From small loans to games, every listing links to its official website or store." action={<ArrowLink to="/categories">All categories</ArrowLink>} />
      <ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((c) => (
          <li key={c.slug} className="border-t border-line">
            <Link to={`/categories/${c.slug}`} className="group flex items-center gap-4 py-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl" style={{ background: `${c.colors[0]}1a`, color: c.colors[1] }}>
                <DynamicIcon name={c.icon} className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold text-fg">{c.name}</span>
                <span className="num block text-[13px] text-subtle">{data ? `${count(c.slug)} ${count(c.slug) === 1 ? 'app' : 'apps'}` : c.description}</span>
              </span>
              <ArrowRight className="size-4 text-subtle transition-all duration-200 group-hover:translate-x-1 group-hover:text-accent-text" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  )
}

/** Editorial block: one lead guide and two more. The blog brings search traffic, so the homepage points at it. */
export function GuidesSection() {
  const [lead, ...rest] = [...posts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)
  const catName = (slug: string) => postCategories.find((c) => c.slug === slug)?.name
  return (
    <Section tone="white" labelledBy="guides-title">
      <Heading id="guides-title" eyebrow="Guides" title={<>Read this <Accent>before you install.</Accent></>} action={<ArrowLink to="/blog">All guides</ArrowLink>} />
      <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <Link to={`/blog/${lead.slug}`} className="group relative flex min-h-[340px] flex-col justify-end overflow-hidden rounded-3xl border border-[#d9e1fb] bg-accent-soft p-8 sm:p-10">
          <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-[radial-gradient(circle,rgb(61_105_255/0.22),transparent_65%)]" aria-hidden />
          <p className="relative text-[13px] font-semibold text-accent-text">{catName(lead.category)}</p>
          <h3 className="relative mt-3 max-w-[22ch] text-[28px] font-semibold leading-[1.15] tracking-[-0.03em] text-fg sm:text-[34px]">{lead.title}</h3>
          <p className="relative mt-4 max-w-[52ch] text-muted">{lead.excerpt}</p>
          <p className="relative mt-8 inline-flex items-center gap-2 text-sm font-semibold text-accent-text">
            Read the guide <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
          </p>
        </Link>
        <div className="grid gap-6">
          {rest.map((p) => (
            <Link key={p.slug} to={`/blog/${p.slug}`} className="group flex flex-col rounded-3xl border border-line bg-surface p-7 transition-[border-color,box-shadow] duration-200 hover:border-line-strong hover:shadow-[0_20px_40px_-28px_rgb(10_20_48/0.5)]">
              <p className="text-[13px] font-semibold text-accent-text">{catName(p.category)}</p>
              <h3 className="mt-3 text-xl font-semibold leading-snug tracking-[-0.02em] text-fg group-hover:text-accent-text">{p.title}</h3>
              <p className="mt-auto pt-5 text-xs text-subtle">{formatDate(p.date)} · {readMinutes(p)} min read</p>
            </Link>
          ))}
        </div>
      </div>
    </Section>
  )
}

/** The hand-off to the brand side of the site. */
export function BrandsBand() {
  return (
    <Section labelledBy="brands-band-title" inner="py-16 sm:py-20">
      <Panel tone="night" inner="relative overflow-hidden px-8 py-12 sm:px-14 sm:py-16">
        <div className="pointer-events-none absolute -right-20 -top-32 size-96 rounded-full bg-[radial-gradient(circle,rgb(61_105_255/0.45),transparent_65%)]" aria-hidden />
        <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div>
            <p className="text-[13px] font-semibold text-[#9db4ff]">For app brands</p>
            <h2 id="brands-band-title" className="mt-3 max-w-[20ch] text-[30px] font-semibold leading-[1.12] tracking-[-0.035em] text-white sm:text-[40px]">
              Put your app in front of people <Accent invert>already looking.</Accent>
            </h2>
          </div>
          <Cta to="/brands" variant="light" size="lg">Grow your app</Cta>
        </div>
      </Panel>
    </Section>
  )
}
