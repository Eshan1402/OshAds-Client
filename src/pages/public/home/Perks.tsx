import { BadgeCheck, Coins, ShieldCheck, Timer, UserX } from 'lucide-react'
import { Link } from 'react-router-dom'
import { REWARD_COINS } from '@/data/apps'
import { useQuery } from '@/hooks/useQuery'
import { appsService } from '@/services/appsService'
import { AppIcon } from '@/components/ui/AppIcon'
import { Skeleton } from '@/components/ui/Feedback'
import { Accent, ArrowLink, Panel, Section } from '@/components/site/Site'

const BENEFITS = [
  { icon: BadgeCheck, title: 'Every app checked', body: 'Quality, privacy practices and honest marketing, checked before listing.' },
  { icon: Timer, title: 'Decide in a minute', body: 'What the app does, in plain words, before you install.' },
  { icon: ShieldCheck, title: 'Official sources only', body: 'We never host files or ask for passwords.' },
  { icon: UserX, title: 'Free, no account', body: 'Preferences stay on your device.' },
]

/** Why OshAds: four plain promises beside the rewards wallet. */
export function PerksSection() {
  const { data } = useQuery('apps:list:all', () => appsService.list())
  const rewards = data?.filter((a) => a.reward) ?? []

  return (
    <Section id="perks" labelledBy="perks-title">
      <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        <div>
          <p className="mb-4 text-[13px] font-semibold text-accent-text">Why OshAds</p>
          <h2 id="perks-title" className="max-w-[16ch] text-[32px] font-semibold leading-[1.1] tracking-[-0.035em] text-fg sm:text-[44px]">
            A calmer way <Accent>to choose apps.</Accent>
          </h2>
          <ul className="mt-12 grid gap-8 sm:grid-cols-2">
            {BENEFITS.map(({ icon: Icon, title, body }) => (
              <li key={title}>
                <span className="grid size-11 place-items-center rounded-2xl border border-line bg-surface text-accent-text shadow-[0_1px_2px_rgb(10_20_48/0.05)]">
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-5 text-base font-semibold text-fg">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{body}</p>
              </li>
            ))}
          </ul>
        </div>

        <Panel>
          <div className="p-7 sm:p-9">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-muted">Osh rewards</p>
                <p className="mt-2 text-[28px] font-semibold leading-tight tracking-[-0.03em] text-fg">
                  {REWARD_COINS} coins <span className="text-muted">per reward install</span>
                </p>
              </div>
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent text-white shadow-[0_10px_24px_-12px_rgb(27_63_208/0.8)]">
                <Coins className="size-6" aria-hidden />
              </span>
            </div>
            <p className="mt-3 max-w-[46ch] text-sm leading-relaxed text-muted">Install an app marked with a reward from its official store. Coins arrive once the install is confirmed.</p>
            <ul className="mt-7 divide-y divide-line rounded-2xl border border-line">
              {data
                ? rewards.slice(0, 4).map((a) => (
                    <li key={a.id}>
                      <Link to={`/app/${a.slug}`} className="flex items-center gap-3.5 px-4 py-3.5 transition-colors first:rounded-t-2xl last:rounded-b-2xl hover:bg-surface-2">
                        <AppIcon app={a} size="sm" />
                        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-fg">{a.name}</span>
                        <span className="num rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent-text">+{REWARD_COINS}</span>
                      </Link>
                    </li>
                  ))
                : Array.from({ length: 4 }).map((_, i) => (
                    <li key={i} className="flex items-center gap-3.5 px-4 py-3.5"><Skeleton className="size-9 rounded-xl" /><Skeleton className="h-3.5 w-32" /></li>
                  ))}
            </ul>
            <div className="mt-6 flex items-center justify-between">
              <ArrowLink to="/rewards">Open your wallet</ArrowLink>
              <p className="text-xs text-subtle">One reward per app</p>
            </div>
          </div>
        </Panel>
      </div>
    </Section>
  )
}
