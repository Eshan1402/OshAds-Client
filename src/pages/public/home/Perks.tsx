import { ArrowRight, BadgeCheck, ShieldCheck, Timer, UserX } from 'lucide-react'
import { Link } from 'react-router-dom'
import { REWARD_COINS } from '@/data/apps'
import { useQuery } from '@/hooks/useQuery'
import { appsService } from '@/services/appsService'
import { AppIcon } from '@/components/ui/AppIcon'
import { Skeleton } from '@/components/ui/Feedback'
import { SectionHeader } from './Sections'

const BENEFITS = [
  { icon: BadgeCheck, title: 'Every app checked', body: 'We check quality, privacy practices and honest marketing before an app is listed.' },
  { icon: Timer, title: 'Decide in a minute', body: 'What the app does, in plain words, before you install anything.' },
  { icon: ShieldCheck, title: 'Official sources only', body: 'Links open the official website or store. We never host files or ask for passwords.' },
  { icon: UserX, title: 'Free, no account', body: 'Browse and compare without signing up. Preferences stay on your device.' },
]

/** What a visitor gets: rewards on selected installs, and four plain reasons to trust the listings. */
export function PerksSection() {
  const { data } = useQuery('apps:list:all', () => appsService.list())
  const rewards = data?.filter((a) => a.reward) ?? []

  return (
    <section id="perks" className="container-page mx-auto max-w-[1200px] scroll-mt-24 py-20 sm:py-24" aria-labelledby="perks-title">
      <SectionHeader id="perks-title" title="Why use | OshAds." description="Free to use, no account needed, and coins back on selected installs." />

      <div className="grid gap-5 lg:grid-cols-[1.05fr_1fr]">
        <div className="rounded-2xl border border-[#d9e1fb] bg-accent-soft p-6 sm:p-8">
          <h3 className="text-2xl font-bold tracking-[-0.02em] text-fg">Earn {REWARD_COINS} Osh coins on reward apps</h3>
          <p className="mt-2 max-w-[48ch] text-sm leading-relaxed text-muted">Install an app marked with a reward from its official store. Coins land in your wallet once the install is confirmed.</p>
          <ul className="mt-6 space-y-2">
            {data
              ? rewards.slice(0, 4).map((a) => (
                  <li key={a.id}>
                    <Link to={`/app/${a.slug}`} className="group flex items-center gap-3 rounded-xl border border-line bg-surface p-2.5 pr-3 transition-colors hover:border-line-strong">
                      <AppIcon app={a} size="sm" />
                      <span className="min-w-0 flex-1 truncate text-sm font-semibold text-fg">{a.name}</span>
                      <span className="rounded-md bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-text">+{REWARD_COINS} coins</span>
                    </Link>
                  </li>
                ))
              : Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[60px] rounded-xl" />)}
          </ul>
          <Link to="/rewards" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-text hover:underline">
            Open your wallet <ArrowRight className="size-3.5" />
          </Link>
          <p className="mt-2 text-xs text-subtle">One reward per app. Coins are saved in this browser.</p>
        </div>

        <ul className="grid gap-5 sm:grid-cols-2">
          {BENEFITS.map(({ icon: Icon, title, body }) => (
            <li key={title} className="rounded-2xl border border-line bg-surface p-6">
              <span className="grid size-10 place-items-center rounded-xl bg-surface-2 text-accent-text">
                <Icon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-5 text-base font-bold text-fg">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
