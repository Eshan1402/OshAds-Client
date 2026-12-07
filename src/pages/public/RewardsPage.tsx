import { Coins, Gift, Hourglass, Ticket } from 'lucide-react'
import { Link } from 'react-router-dom'
import { REWARD_COINS, REWARD_DISCLOSURE } from '@/data/apps'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { TITLES } from '@/lib/meta'
import { useQuery } from '@/hooks/useQuery'
import { appsService } from '@/services/appsService'
import { rewardsService } from '@/services/rewardsService'
import { formatDate, formatNumber } from '@/utils/format'
import { AppCard, AppCardSkeleton } from '@/components/apps/AppCard'
import { AppIcon } from '@/components/ui/AppIcon'
import { Badge } from '@/components/ui/Badge'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/Feedback'
import { PageTransition } from '@/components/layout/PageTransition'
import { Accent, ArrowLink, Container, Heading, InkHero, Panel, Section } from '@/components/site/Site'

const statusLabel = { pending: ['Pending', 'warning'], confirmed: ['Added', 'success'], rejected: ['Not confirmed', 'neutral'] } as const

export default function RewardsPage() {
  useDocumentTitle(TITLES['/rewards'])
  const wallet = useQuery('rewards:wallet', () => rewardsService.wallet())
  const apps = useQuery('apps:list:all', () => appsService.list())
  const byId = new Map(apps.data?.map((a) => [a.id, a]))
  const earned = new Set(wallet.data?.items.filter((i) => i.status !== 'rejected').map((i) => i.appId))
  const toEarn = apps.data?.filter((a) => a.reward && !earned.has(a.id)) ?? []

  return (
    <PageTransition>
      <InkHero labelledBy="rewards-title">
        <Container className="grid items-center gap-14 pb-20 pt-16 sm:pb-24 sm:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-fg/5 px-3.5 py-1.5 text-[13px] font-medium text-fg/80">
              <Coins className="size-4 text-accent" aria-hidden /> Osh rewards
            </p>
            <h1 id="rewards-title" className="mt-7 max-w-[16ch] text-[44px] font-semibold leading-[1.04] tracking-[-0.045em] sm:text-[58px]">
              Earn coins on the apps <Accent invert>you install.</Accent>
            </h1>
            <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-muted">
              {REWARD_COINS} Osh coins for each reward app you install through OshAds. One reward per app, and no sign-up needed. {REWARD_DISCLOSURE}
            </p>
            <ol className="mt-10 grid max-w-lg gap-5 sm:grid-cols-3">
              {['Pick a reward app', 'Install from its store', 'Coins land once confirmed'].map((t, i) => (
                <li key={t}>
                  <span className="num grid size-9 place-items-center rounded-full border border-line-strong text-sm font-semibold">{i + 1}</span>
                  <p className="mt-3 text-sm leading-snug text-fg/80">{t}</p>
                </li>
              ))}
            </ol>
          </div>

          <Panel tone="night" inner="!bg-surface p-8 text-fg">
            <p className="flex items-center gap-2 text-sm font-semibold text-muted"><Coins className="size-4 text-accent-text" /> Your wallet</p>
            <p className="num mt-4 text-[64px] font-semibold leading-none tracking-[-0.05em]">{wallet.data ? formatNumber(wallet.data.balance) : '0'}</p>
            <p className="mt-2 text-sm text-muted">Osh coins ready to use</p>
            <div className="mt-8 grid grid-cols-2 gap-4 border-t border-line pt-6">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-medium text-subtle"><Hourglass className="size-3.5" /> Pending</p>
                <p className="num mt-1.5 text-2xl font-semibold">{wallet.data ? formatNumber(wallet.data.pending) : '0'}</p>
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-xs font-medium text-subtle"><Ticket className="size-3.5" /> Coupons</p>
                <p className="mt-1.5 text-base font-semibold">Coming soon</p>
              </div>
            </div>
            <p className="mt-6 rounded-2xl bg-surface-2 p-4 text-xs leading-relaxed text-muted">Your wallet is saved in this browser. Clearing site data or switching device starts a new wallet. Your balance is kept until coupons arrive.</p>
          </Panel>
        </Container>
      </InkHero>

      <Section tone="white" labelledBy="history-title">
        <Heading id="history-title" title="Reward history" />
        {wallet.error ? (
          <ErrorState error={wallet.error} onRetry={wallet.refetch} />
        ) : !wallet.data ? (
          <Skeleton className="h-24 rounded-3xl" />
        ) : wallet.data.items.length === 0 ? (
          <Panel inner="p-10">
            <EmptyState icon={<Gift />} title="No coins yet" description={`Pick an app below and tap Download or Visit official website. ${REWARD_COINS} coins appear here straight away as pending.`} />
          </Panel>
        ) : (
          <Panel inner="overflow-hidden">
            <ul className="divide-y divide-line">
              {wallet.data.items.map((i) => {
                const app = byId.get(i.appId)
                const [label, tone] = statusLabel[i.status]
                return (
                  <li key={i.appId} className="flex items-center gap-4 px-5 py-4 sm:px-7">
                    {app ? <AppIcon app={app} size="sm" /> : <span className="size-9" />}
                    <div className="min-w-0 flex-1">
                      {app ? <Link to={`/app/${app.slug}`} className="truncate font-semibold text-fg hover:underline">{app.name}</Link> : <span className="text-fg">{i.appId}</span>}
                      <p className="text-xs text-subtle">{formatDate(new Date(i.createdAt).toISOString())}</p>
                    </div>
                    <span className="num text-sm font-semibold text-fg">+{i.coins}</span>
                    <Badge tone={tone}>{label}</Badge>
                  </li>
                )
              })}
            </ul>
          </Panel>
        )}
      </Section>

      <Section labelledBy="earn-title">
        <Heading id="earn-title" title={<>Apps you can <Accent>earn from.</Accent></>} action={<ArrowLink to="/explore">Explore all apps</ArrowLink>} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {apps.data ? toEarn.slice(0, 12).map((a) => <AppCard key={a.id} app={a} />) : Array.from({ length: 4 }).map((_, i) => <AppCardSkeleton key={i} />)}
        </div>
      </Section>
    </PageTransition>
  )
}
