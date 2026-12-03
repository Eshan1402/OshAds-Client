import { Search, SearchX } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useDebounce } from '@/hooks/useDebounce'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useQuery } from '@/hooks/useQuery'
import { popularSearches, searchService } from '@/services/searchService'
import { AppCard, AppCardSkeleton } from '@/components/apps/AppCard'
import { CategoryTile } from '@/components/apps/CategoryTile'
import { EmptyState, ErrorState } from '@/components/ui/Feedback'
import { PageTransition } from '@/components/layout/PageTransition'
import { Accent, Container, PageHeader } from '@/components/site/Site'

export default function SearchPage() {
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState(params.get('q') ?? '')
  const debounced = useDebounce(q.trim(), 220)
  useDocumentTitle(debounced ? `“${debounced}”` : 'Search')

  useEffect(() => {
    setParams(debounced ? { q: debounced } : {}, { replace: true })
    if (debounced.length > 2) searchService.remember(debounced)
  }, [debounced, setParams])

  const { data, error, refetch, loading } = useQuery(debounced ? `search:${debounced}` : null, () => searchService.search(debounced), { keepPrevious: true })

  return (
    <PageTransition>
      <PageHeader eyebrow="Search" title={<>What are you <Accent>looking for?</Accent></>}>
        <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-8 flex h-16 max-w-2xl items-center gap-3 rounded-full border border-line-strong bg-surface pl-6 pr-3 shadow-[0_16px_40px_-24px_rgb(10_20_48/0.4)] transition focus-within:border-accent focus-within:shadow-[var(--ring)]">
          <Search className="size-5 shrink-0 text-subtle" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="App name, category, developer or keyword" aria-label="Search apps" autoFocus type="search" className="h-full min-w-0 flex-1 bg-transparent text-base text-fg outline-none placeholder:text-subtle" />
        </form>
        {!debounced && (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm text-subtle">Popular:</span>
            {popularSearches.map((p) => (
              <button key={p} onClick={() => setQ(p)} className="rounded-full border border-line bg-surface px-4 py-1.5 text-sm text-muted transition hover:border-line-strong hover:text-fg">{p}</button>
            ))}
          </div>
        )}
      </PageHeader>
      <Container className="py-14 sm:py-16">
        <div aria-live="polite">
          {error && <ErrorState error={error} onRetry={refetch} />}
          {!debounced && <p className="text-muted">Start typing to search every app on OshAds.</p>}
          {debounced && !data && !error && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <AppCardSkeleton key={i} />)}</div>
          )}
          {debounced && data && (
            <div className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
              {data.apps.length === 0 && data.categories.length === 0 ? (
                <EmptyState
                  icon={<SearchX />}
                  title={`No results for “${debounced}”`}
                  description="Check the spelling, or try a broader term like a category name."
                  action={<Link to="/explore" className="text-sm font-semibold text-accent-text hover:underline">Browse all apps</Link>}
                />
              ) : (
                <>
                  <p className="num mb-6 text-sm text-subtle">{data.apps.length} app{data.apps.length === 1 ? '' : 's'} found</p>
                  {data.categories.length > 0 && (
                    <div className="mb-10 grid grid-cols-2 gap-4 sm:grid-cols-4">{data.categories.map((c) => <CategoryTile key={c.slug} category={c} />)}</div>
                  )}
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{data.apps.map((a) => <AppCard key={a.id} app={a} />)}</div>
                </>
              )}
            </div>
          )}
        </div>
      </Container>
    </PageTransition>
  )
}
