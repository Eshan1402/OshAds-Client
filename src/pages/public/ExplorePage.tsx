import { AnimatePresence, motion } from 'framer-motion'
import { Search, SearchX, SlidersHorizontal, X } from 'lucide-react'
import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { categories, categoryBySlug } from '@/data/categories'
import { track } from '@/lib/track'
import { useDebounce } from '@/hooks/useDebounce'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { categoryTitle, TITLES } from '@/lib/meta'
import { useQuery } from '@/hooks/useQuery'
import { appsService, type AppSort } from '@/services/appsService'
import type { CategorySlug, Platform } from '@/types'
import { cn } from '@/utils/cn'
import { AppCard, AppCardSkeleton } from '@/components/apps/AppCard'
import { Button } from '@/components/ui/Button'
import { DynamicIcon } from '@/components/ui/DynamicIcon'
import { EmptyState, ErrorState } from '@/components/ui/Feedback'
import { Input, Select } from '@/components/ui/Form'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { PageTransition } from '@/components/layout/PageTransition'
import { Accent, PageHeader } from '@/components/site/Site'
import { Markdown } from '@/components/content/Markdown'
import { categoryGuides } from '@/data/categoryGuides'

const PAGE = 12

export default function ExplorePage({ fixedCategory }: { fixedCategory?: CategorySlug }) {
  const [params, setParams] = useSearchParams()
  const category = fixedCategory ?? ((params.get('category') as CategorySlug | null) || 'all')
  const platform = (params.get('platform') as Platform | null) || 'all'
  const sort = (params.get('sort') as AppSort | null) || 'popular'
  const minRating = Number(params.get('rating') || 0)
  const q = params.get('q') || ''
  const limit = Number(params.get('n') || PAGE)
  const debouncedQ = useDebounce(q, 200)
  const cat = category !== 'all' ? categoryBySlug[category] : undefined
  useDocumentTitle(fixedCategory ? categoryTitle(categoryBySlug[fixedCategory].name) : TITLES['/explore'])

  const update = (patch: Record<string, string | number | null>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === '' || v === 'all' || v === 0) next.delete(k)
      else next.set(k, String(v))
    }
    if (!('n' in patch)) next.delete('n')
    setParams(next, { replace: true })
  }

  const key = `apps:list:${category}:${platform}:${sort}:${minRating}:${debouncedQ}`
  const { data, error, refetch, loading } = useQuery(
    key,
    () => appsService.list({ category, platform, sort, minRating, q: debouncedQ }),
    { keepPrevious: true },
  )
  const visible = useMemo(() => data?.slice(0, limit) ?? [], [data, limit])
  const activeFilters = [platform !== 'all', minRating > 0, !!q, !fixedCategory && category !== 'all'].filter(Boolean).length

  return (
    <PageTransition>
      <PageHeader
        eyebrow={cat ? 'Category' : 'Explore'}
        title={cat ? <>{cat.name} <Accent>apps.</Accent></> : <>Every app, <Accent>checked and explained.</Accent></>}
        lead={cat ? cat.description : 'Filter by category, platform and rating. Every listing is checked by our team and links to its official store.'}
        aside={
          cat && (
            <span className="hidden size-24 place-items-center rounded-[28px] lg:grid" style={{ background: `${cat.colors[0]}1a`, color: cat.colors[1] }} aria-hidden>
              <DynamicIcon name={cat.icon} className="size-10" />
            </span>
          )
        }
      />

      <div className="sticky top-[72px] z-30 border-b border-line bg-bg/85 backdrop-blur-xl backdrop-saturate-150">
        <div className="container-page mx-auto flex max-w-[1200px] flex-col gap-3 py-4 lg:flex-row lg:items-center">
          <div className="lg:w-72">
            <Input
              leftIcon={<Search />}
              placeholder="Search apps"
              value={q}
              onChange={(e) => update({ q: e.target.value })}
              aria-label="Search apps"
              rightSlot={q ? <button onClick={() => update({ q: null })} className="rounded-md p-1 text-subtle hover:text-fg" aria-label="Clear search"><X className="size-4" /></button> : undefined}
            />
          </div>
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <SegmentedControl
              label="Platform"
              value={platform}
              onChange={(v) => update({ platform: v })}
              options={[{ value: 'all', label: 'All' }, { value: 'ios', label: 'iOS' }, { value: 'android', label: 'Android' }]}
            />
            <Select selectSize="md" value={String(minRating)} onChange={(e) => update({ rating: Number(e.target.value) })} aria-label="Minimum rating" className="w-36">
              <option value="0">Any rating</option>
              <option value="4.5">4.5★ & up</option>
              <option value="4.7">4.7★ & up</option>
            </Select>
            <Select value={sort} onChange={(e) => update({ sort: e.target.value })} aria-label="Sort by" className="w-40">
              <option value="popular">Most popular</option>
              <option value="rating">Top rated</option>
              <option value="trending">Fastest growing</option>
              <option value="newest">Recently updated</option>
              <option value="name">A to Z</option>
            </Select>
            {activeFilters > 0 && (
              <Button variant="ghost" size="sm" leftIcon={<X className="size-3.5" />} onClick={() => setParams(new URLSearchParams(), { replace: true })}>
                Clear {activeFilters} filter{activeFilters > 1 ? 's' : ''}
              </Button>
            )}
            <p className="num ml-auto hidden text-sm text-subtle lg:block" aria-live="polite">
              {data ? `${data.length} apps` : ' '}
            </p>
          </div>
        </div>
        {!fixedCategory && (
          <div className="container-page mx-auto flex max-w-[1200px] gap-2 overflow-x-auto pb-4 scrollbar-none">
            <CategoryChip active={category === 'all'} onClick={() => update({ category: null })} label="All categories" />
            {categories.map((c) => (
              <CategoryChip key={c.slug} active={category === c.slug} onClick={() => {
                  update({ category: c.slug })
                  track('filter', undefined, { label: c.slug })
                }} label={c.name} icon={c.icon} colors={c.colors} />
            ))}
          </div>
        )}
      </div>

      <section className="container-page mx-auto max-w-[1200px] py-12 sm:py-16" aria-label="Apps">
        {error ? (
          <ErrorState title="Unable to load apps" error={error} onRetry={refetch} />
        ) : data && data.length === 0 ? (
          <EmptyState
            icon={<SearchX />}
            title="No apps match these filters"
            description="Try removing a filter or searching for something broader, like a category or what you want to get done."
            action={<Button variant="outline" leftIcon={<SlidersHorizontal className="size-4" />} onClick={() => setParams(new URLSearchParams(), { replace: true })}>Reset filters</Button>}
          />
        ) : (
          <>
            <div className={cn('grid gap-5 transition-opacity sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4', loading && data && 'opacity-60')}>
              <AnimatePresence mode="popLayout" initial={false}>
                {data
                  ? visible.map((a) => (
                      <motion.div key={a.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.28 }}>
                        <AppCard app={a} />
                      </motion.div>
                    ))
                  : Array.from({ length: 8 }).map((_, i) => <AppCardSkeleton key={i} />)}
              </AnimatePresence>
            </div>
            {data && data.length > limit && (
              <div className="mt-12 flex justify-center">
                <Button variant="outline" size="lg" className="rounded-full px-7" onClick={() => update({ n: limit + PAGE })}>
                  Show more apps ({data.length - limit} left)
                </Button>
              </div>
            )}
          </>
        )}
      </section>
      {fixedCategory && categoryGuides[fixedCategory] && (
        <section className="border-t border-line bg-surface" aria-label={`Guide to ${categoryBySlug[fixedCategory].name} apps`}>
          <div className="container-page mx-auto max-w-3xl py-20 sm:py-24">
            <p className="mb-2 text-[13px] font-semibold text-accent-text">Buyer&apos;s guide</p>
            <Markdown text={categoryGuides[fixedCategory]!} className="[&_h2]:text-[28px] [&_h2]:font-semibold [&_h2]:tracking-[-0.03em]" />
          </div>
        </section>
      )}
    </PageTransition>
  )
}

function CategoryChip({ active, onClick, label, icon, colors }: { active: boolean; onClick: () => void; label: string; icon?: string; colors?: [string, string] }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[13px] font-medium transition-all sm:h-9',
        active ? 'border-fg bg-fg text-bg' : 'border-line bg-surface text-muted hover:border-line-strong hover:text-fg',
      )}
    >
      {icon && colors && (
        <span className="grid size-5 place-items-center rounded-full" style={{ background: active ? 'rgb(255 255 255 / 0.15)' : `${colors[0]}1f`, color: active ? '#fff' : colors[1] }}>
          <DynamicIcon name={icon} className="size-3" />
        </span>
      )}
      {label}
    </button>
  )
}
