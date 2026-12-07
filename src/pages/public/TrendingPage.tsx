import { motion } from 'framer-motion'
import { ArrowUpRight, Download, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { categoryBySlug } from '@/data/categories'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { TITLES } from '@/lib/meta'
import { useQuery } from '@/hooks/useQuery'
import { appsService } from '@/services/appsService'
import { formatDownloads } from '@/utils/format'
import { AppIcon } from '@/components/ui/AppIcon'
import { ErrorState, Skeleton } from '@/components/ui/Feedback'
import { Stars } from '@/components/ui/Rating'
import { PageTransition } from '@/components/layout/PageTransition'
import { Accent, Container, PageHeader, Panel } from '@/components/site/Site'

export default function TrendingPage() {
  useDocumentTitle(TITLES['/trending'])
  const { data, error, refetch } = useQuery('apps:list:trending', () => appsService.list({ sort: 'trending' }))
  const top = data?.slice(0, 3) ?? []
  const rest = data?.slice(3, 20) ?? []

  return (
    <PageTransition>
      <PageHeader eyebrow="Trending, last 7 days" title={<>What people are <Accent>opening this week.</Accent></>} lead="Ranked by visits and download clicks on OshAds over the last seven days. Growth compares with the week before." />
      <Container className="py-14 sm:py-20">
        {error && <ErrorState error={error} onRetry={refetch} />}
        <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr_1fr]">
          {data
            ? top.map((a, i) => (
                <motion.div key={a.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
                  <Link to={`/app/${a.slug}`} className="group block h-full">
                    <Panel className="h-full transition-transform duration-300 group-hover:-translate-y-1" inner="relative flex h-72 flex-col p-7">
                      <span className="num text-[80px] font-semibold leading-none tracking-[-0.06em] text-surface-3">{i + 1}</span>
                      <AppIcon app={a} size="xl" className="absolute right-7 top-7 shadow-[0_20px_40px_-20px_rgb(10_20_48/0.5)]" />
                      <div className="mt-auto">
                        <h2 className="text-xl font-semibold tracking-[-0.02em] text-fg">{a.name}</h2>
                        <p className="text-sm text-subtle">{categoryBySlug[a.category].name}</p>
                        {a.weeklyGrowth > 0 && (
                          <p className="num mt-3 inline-flex items-center gap-1 rounded-full bg-success-soft px-3 py-1 text-xs font-semibold text-success">
                            <TrendingUp className="size-3.5" aria-hidden /> +{a.weeklyGrowth.toFixed(1)}% this week
                          </p>
                        )}
                      </div>
                    </Panel>
                  </Link>
                </motion.div>
              ))
            : Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-[300px] rounded-[24px]" />)}
        </div>

        <Panel className="mt-6" inner="overflow-hidden">
          <ol className="divide-y divide-line">
            {data
              ? rest.map((a, i) => (
                  <li key={a.id}>
                    <Link to={`/app/${a.slug}`} className="group grid grid-cols-[40px_1fr_auto] items-center gap-3 px-5 py-4 transition-colors hover:bg-surface-2 sm:grid-cols-[64px_1fr_140px_120px_90px] sm:gap-4 sm:px-7">
                      <span className="num text-lg font-semibold text-subtle">{String(i + 4).padStart(2, '0')}</span>
                      <span className="flex min-w-0 items-center gap-3.5">
                        <AppIcon app={a} size="sm" />
                        <span className="min-w-0">
                          <span className="block truncate font-semibold text-fg">{a.name}</span>
                          <span className="block truncate text-xs text-subtle">{categoryBySlug[a.category].name}</span>
                        </span>
                      </span>
                      {a.rating > 0 ? <span className="hidden items-center gap-1.5 sm:flex"><Stars value={a.rating} size={12} /><span className="num text-xs font-semibold text-fg">{a.rating.toFixed(1)}</span></span> : <span className="hidden sm:block" />}
                      {a.downloads > 0 ? <span className="num hidden items-center gap-1 text-sm text-muted sm:flex"><Download className="size-3.5" aria-hidden />{formatDownloads(a.downloads)}</span> : <span className="hidden sm:block" />}
                      <span className="flex items-center justify-end gap-2">
                        {a.weeklyGrowth !== 0 && (
                          <span className={`num text-sm font-semibold ${a.weeklyGrowth > 0 ? 'text-success' : 'text-danger'}`}>
                            {a.weeklyGrowth > 0 ? '+' : ''}{a.weeklyGrowth.toFixed(1)}%
                          </span>
                        )}
                        <ArrowUpRight className="hidden size-4 text-subtle transition group-hover:text-accent-text sm:block" aria-hidden />
                      </span>
                    </Link>
                  </li>
                ))
              : Array.from({ length: 8 }).map((_, i) => <li key={i} className="px-7 py-4"><Skeleton className="h-10" /></li>)}
          </ol>
        </Panel>
      </Container>
    </PageTransition>
  )
}
