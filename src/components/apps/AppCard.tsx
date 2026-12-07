import { useImpression } from '@/hooks/useImpression'
import { ArrowUpRight, Download, Gift } from 'lucide-react'
import { memo } from 'react'
import { Link } from 'react-router-dom'
import { REWARD_DISCLOSURE, SPONSORED_NOTE } from '@/data/apps'
import { categoryBySlug } from '@/data/categories'
import type { MobileApp, Platform } from '@/types'
import { cn } from '@/utils/cn'
import { formatDownloads } from '@/utils/format'
import { AppIcon } from '@/components/ui/AppIcon'
import { RatingPill } from '@/components/ui/Rating'
import { Skeleton } from '@/components/ui/Feedback'

export function PlatformChips({ platforms, className }: { platforms: Platform[]; className?: string }) {
  return (
    <span className={cn('flex gap-1', className)}>
      {platforms.map((p) => (
        <span key={p} className="rounded-md bg-black/35 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
          {p === 'ios' ? 'iOS' : 'Android'}
        </span>
      ))}
    </span>
  )
}

export function CampaignBadgeChip({ app, className }: { app: MobileApp; className?: string }) {
  const badge = app.badge // every listed app has a running campaign, so only hand-set badges mean anything
  if (!badge) return null
  const reward = badge === 'Reward'
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold shadow-sm',
        reward ? 'bg-gold-500 text-ink-950' : 'bg-white text-ink-900',
        className,
      )}
    >
      {reward && <Gift className="size-3" aria-hidden />}
      {badge}
    </span>
  )
}

/** The app card used in every list: icon, name and category, a two-line summary, reward, and a round "open" arrow. */
export const AppCard = memo(function AppCard({ app, className }: { app: MobileApp; className?: string }) {
  const cat = categoryBySlug[app.category]
  const seen = useImpression<HTMLDivElement>(app.id)
  return (
    <div ref={seen} data-reveal className={cn('h-full', className)}>
      <Link
        to={`/app/${app.slug}`}
        className="group relative flex h-full flex-col overflow-hidden rounded-[26px] border border-line bg-surface p-7 transition-[transform,box-shadow,border-color] duration-700 ease-[var(--ease-out-expo)] hover:-translate-y-1.5 hover:border-line-strong hover:shadow-[0_30px_60px_-36px_rgb(28_24_18/0.4)]"
        aria-label={`${app.name}, ${app.tagline}`}
      >
        <div className="flex items-start justify-between gap-3">
          <AppIcon app={app} size="lg" />
          <RatingPill value={app.rating} />
        </div>
        <h3 className="serif mt-7 truncate text-[28px] text-fg">{app.name}</h3>
        <p className="kicker-muted mt-1.5 truncate !text-[11px]">
          {cat.name}
          {app.promoted && <span title={SPONSORED_NOTE}> · Sponsored</span>}
        </p>
        <p className="mb-5 mt-3 line-clamp-2 text-sm leading-relaxed text-muted">{app.tagline}</p>
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-4">
          {app.reward ? (
            <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-accent-text">
              <Gift className="size-4" aria-hidden /> {app.reward}
            </span>
          ) : app.downloads > 0 ? (
            <span className="num inline-flex items-center gap-1.5 text-[13px] text-subtle">
              <Download className="size-4" aria-hidden /> {formatDownloads(app.downloads)}
            </span>
          ) : (
            <CampaignBadgeChip app={app} />
          )}
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-2 text-fg transition-[background-color,color,transform] duration-700 ease-[var(--ease-heavy)] group-hover:rotate-45 group-hover:bg-accent group-hover:text-white" aria-hidden>
            <ArrowUpRight className="size-4" />
          </span>
        </div>
        {app.reward && <p className="mt-2 text-[11px] leading-snug text-subtle">{REWARD_DISCLOSURE}</p>}
      </Link>
    </div>
  )
})

export function AppCardSkeleton() {
  return (
    <div className="rounded-[26px] border border-line bg-surface p-7">
      <Skeleton className="size-14 rounded-[14px]" />
      <Skeleton className="mt-5 h-4 w-2/3" />
      <Skeleton className="mt-2 h-3 w-1/3" />
      <Skeleton className="mt-4 h-3 w-full" />
      <Skeleton className="mt-2 h-3 w-4/5" />
      <Skeleton className="mt-6 h-9 w-full rounded-full" />
    </div>
  )
}

/** Compact horizontal row for lists, search results and "similar apps". */
export const AppRow = memo(function AppRow({ app, onNavigate, trailing }: { app: MobileApp; onNavigate?: () => void; trailing?: React.ReactNode }) {
  const cat = categoryBySlug[app.category]
  return (
    <Link
      to={`/app/${app.slug}`}
      onClick={onNavigate}
      className="group flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-surface-2"
    >
      <AppIcon app={app} size="md" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-fg">{app.name}</p>
        <p className="truncate text-xs text-subtle">
          {cat.name} · {app.tagline}
        </p>
      </div>
      {trailing ?? <RatingPill value={app.rating} />}
    </Link>
  )
})
