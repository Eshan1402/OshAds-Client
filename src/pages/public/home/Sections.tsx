import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { categories } from '@/data/categories'
import { postCategories, posts, readMinutes } from '@/data/posts'
import { useQuery } from '@/hooks/useQuery'
import { appsService } from '@/services/appsService'
import type { CategorySlug } from '@/types'
import { cn } from '@/utils/cn'
import { formatDate } from '@/utils/format'
import { AppCard, AppCardSkeleton } from '@/components/apps/AppCard'
import { CategoryTile } from '@/components/apps/CategoryTile'
import { ButtonLink } from '@/components/ui/Button'
import { ErrorState } from '@/components/ui/Feedback'
import { useStaggerReveal } from '@/hooks/useStaggerReveal'

/** "Plain words | accent": the part after the pipe is set in italic in the accent colour (same typeface). */
function splitAccent(title: string) {
  const [plain, accent] = title.split('|').map((t) => t.trim())
  return accent ? (
    <>
      {plain} <span className="italic text-accent-text">{accent}</span>
    </>
  ) : (
    plain
  )
}

export function SectionHeader({ eyebrow, title, description, action, id }: { eyebrow?: string; title: ReactNode; description?: ReactNode; action?: ReactNode; id?: string }) {
  return (
    <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h2 id={id} className="text-3xl font-bold leading-[1.15] tracking-[-0.025em] text-fg sm:text-[40px]">
          {typeof title === 'string' ? splitAccent(title) : title}
        </h2>
        {description && <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-muted">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

export function CategoriesSection() {
  const { data } = useQuery('apps:list:all', () => appsService.list())
  const counts = (slug: string) => data?.filter((a) => a.category === slug).length
  const grid = useRef<HTMLDivElement>(null)
  useStaggerReveal(grid)
  return (
    <section className="container-page mx-auto max-w-[1200px] py-20 sm:py-24" aria-labelledby="cat-title">
      <SectionHeader
        id="cat-title"
        title="Browse by category"
        description="Every app links to its official website or store listing."
        action={<ButtonLink to="/categories" variant="outline" rightIcon={<ArrowRight className="size-4" />}>All categories</ButtonLink>}
      />
      <div ref={grid} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {categories.filter((c) => !data || counts(c.slug)).map((c) => (
          <div key={c.slug} data-reveal>
            <CategoryTile category={c} count={counts(c.slug)} />
          </div>
        ))}
      </div>
    </section>
  )
}

const exploreFilters: Array<{ value: CategorySlug | 'all'; label: string }> = [{ value: 'all', label: 'All' }, ...categories.map((c) => ({ value: c.slug, label: c.name }))]

export function ExploreSection() {
  const [cat, setCat] = useState<CategorySlug | 'all'>('all')
  const all = useQuery('apps:list:all', () => appsService.list()).data
  const filters = exploreFilters.filter((f) => f.value === 'all' || all?.some((a) => a.category === f.value))
  const { data, error, refetch } = useQuery(`apps:list:${cat}:popular`, () => appsService.list({ category: cat, sort: 'popular' }), { keepPrevious: true })
  return (
    <section className="container-page mx-auto max-w-[1200px] py-20 sm:py-24" aria-labelledby="explore-title">
      <SectionHeader
        id="explore-title"
        title="Popular | right now."
        description="Checked by our team, with a plain summary and a link to the official store."
        action={<ButtonLink to="/explore" variant="outline" rightIcon={<ArrowRight className="size-4" />}>Explore all apps</ButtonLink>}
      />
      {filters.length > 2 && (
        <div className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 scrollbar-none sm:mx-0 sm:px-0" role="tablist" aria-label="Filter by category">
          {filters.map((f) => (
            <button
              key={f.value}
              role="tab"
              aria-selected={cat === f.value}
              onClick={() => setCat(f.value)}
              className={cn(
                'h-9 shrink-0 rounded-lg border px-3.5 text-sm font-medium transition-colors',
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
    </section>
  )
}

/** The three newest guides: the blog brings search traffic, so the homepage should point at it. */
export function GuidesSection() {
  const latest = [...posts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)
  return (
    <section className="border-t border-line bg-surface-2" aria-labelledby="guides-title">
      <div className="container-page mx-auto max-w-[1200px] py-20 sm:py-24">
        <SectionHeader
          id="guides-title"
          title="Guides before you install"
          description="Short, practical reads on staying safe with apps, loans and money."
          action={<ButtonLink to="/blog" variant="outline" rightIcon={<ArrowRight className="size-4" />}>All guides</ButtonLink>}
        />
        <div className="grid gap-5 md:grid-cols-[1.3fr_1fr]">
          {latest.map((p, i) => (
            <Link
              key={p.slug}
              to={`/blog/${p.slug}`}
              className={cn(
                'group flex flex-col rounded-2xl border border-line bg-surface p-6 transition-shadow duration-200 hover:shadow-[0_16px_32px_-24px_rgb(11_21_38/0.45)] sm:p-8',
                i === 0 && 'md:row-span-2',
              )}
            >
              <p className="text-[13px] font-semibold text-accent-text">{postCategories.find((c) => c.slug === p.category)?.name}</p>
              <h3 className={cn('mt-3 font-bold leading-snug tracking-[-0.01em] text-fg group-hover:text-accent-text', i === 0 ? 'text-2xl sm:text-[28px]' : 'text-lg')}>{p.title}</h3>
              <p className={cn('mt-3 text-muted', i === 0 ? 'text-base' : 'line-clamp-2 text-sm')}>{p.excerpt}</p>
              <p className="mt-auto pt-6 text-xs text-subtle">{formatDate(p.date)} · {readMinutes(p)} min read</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

/** A quiet hand-off to the brand side of the site, at the end of the users' page. */
export function BrandsBand() {
  return (
    <section className="container-page mx-auto max-w-[1200px] py-16" aria-labelledby="brands-band-title">
      <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-line bg-surface p-8 sm:flex-row sm:items-center sm:p-10">
        <div>
          <h2 id="brands-band-title" className="text-2xl font-bold tracking-[-0.02em] text-fg">Are you an app brand?</h2>
          <p className="mt-2 max-w-[52ch] text-muted">Reach people who are already looking for apps like yours, and pay per install, action or click.</p>
        </div>
        <ButtonLink to="/brands" rightIcon={<ArrowRight className="size-4" />}>For brands</ButtonLink>
      </div>
    </section>
  )
}
