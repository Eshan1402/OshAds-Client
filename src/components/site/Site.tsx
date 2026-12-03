import { ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/utils/cn'

/**
 * The public site's building blocks ("Ink & Cobalt"). Shape rule: buttons and chips are full pills,
 * cards and panels are 20px (rounded-3xl), inputs are pills in heroes and 12px in forms.
 */

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('container-page mx-auto w-full max-w-[1200px]', className)}>{children}</div>
}

const tones = { canvas: 'bg-bg', white: 'bg-surface', tint: 'bg-surface-2' } as const

/** A page section: one background tone, generous vertical rhythm, one max width. */
export function Section({ id, tone = 'canvas', labelledBy, className, inner, children }: { id?: string; tone?: keyof typeof tones; labelledBy?: string; className?: string; inner?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn('scroll-mt-20', tones[tone], className)}>
      <Container className={cn('py-20 sm:py-28', inner)}>{children}</Container>
    </section>
  )
}

/** Section heading: optional small label, the headline, an optional lead and an optional action on the right. */
export function Heading({ id, eyebrow, title, lead, action, invert, className }: { id?: string; eyebrow?: string; title: ReactNode; lead?: ReactNode; action?: ReactNode; invert?: boolean; className?: string }) {
  return (
    <div className={cn('mb-12 flex flex-col gap-6 sm:mb-14 md:flex-row md:items-end md:justify-between', className)}>
      <div className="max-w-2xl">
        {eyebrow && <p className={cn('mb-4 text-[13px] font-semibold', invert ? 'text-[#9db4ff]' : 'text-accent-text')}>{eyebrow}</p>}
        <h2 id={id} className={cn('text-[32px] font-semibold leading-[1.1] tracking-[-0.035em] sm:text-[44px]', invert ? 'text-white' : 'text-fg')}>{title}</h2>
        {lead && <p className={cn('mt-5 max-w-[58ch] text-[17px] leading-relaxed', invert ? 'text-white/70' : 'text-muted')}>{lead}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

/** Accent word inside a headline: same typeface, italic, cobalt. */
export const Accent = ({ children, invert }: { children: ReactNode; invert?: boolean }) => <span className={cn('italic', invert ? 'text-[#9db4ff]' : 'text-accent-text')}>{children}</span>

/** The deep navy band used at the top of the main pages, lit by a soft cobalt glow. */
export function InkHero({ children, className, labelledBy }: { children: ReactNode; className?: string; labelledBy?: string }) {
  return (
    <section aria-labelledby={labelledBy} className={cn('relative isolate overflow-hidden bg-night text-white', className)}>
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute -top-1/3 right-[-10%] size-[720px] rounded-full bg-[radial-gradient(circle,rgb(61_105_255/0.42),transparent_62%)]" />
        <div className="absolute -bottom-1/2 left-[-15%] size-[640px] rounded-full bg-[radial-gradient(circle,rgb(27_63_208/0.35),transparent_65%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgb(255_255_255/0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.04)_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:radial-gradient(70%_60%_at_50%_30%,black,transparent)]" />
      </div>
      {children}
    </section>
  )
}

type CtaVariant = 'primary' | 'light' | 'outline' | 'outline-light'
const ctaStyles: Record<CtaVariant, { btn: string; dot: string }> = {
  primary: { btn: 'bg-accent text-white hover:bg-accent-hover shadow-[0_10px_24px_-12px_rgb(27_63_208/0.8)]', dot: 'bg-white/15' },
  light: { btn: 'bg-white text-night hover:bg-white/90', dot: 'bg-night/8' },
  outline: { btn: 'border border-line-strong bg-surface text-fg hover:border-fg/30', dot: 'bg-surface-2' },
  'outline-light': { btn: 'border border-white/20 bg-white/5 text-white hover:bg-white/10', dot: 'bg-white/10' },
}

/** Pill call-to-action with its arrow nested in its own circle. Internal paths use the router; #hashes and URLs use <a>. */
export function Cta({ to, children, variant = 'primary', size = 'md', className }: { to: string; children: ReactNode; variant?: CtaVariant; size?: 'md' | 'lg'; className?: string }) {
  const s = ctaStyles[variant]
  const cls = cn(
    'group inline-flex items-center gap-3 rounded-full font-semibold transition-[background-color,border-color,transform] duration-200 active:scale-[0.98]',
    size === 'lg' ? 'h-14 pl-7 pr-2 text-[15px]' : 'h-12 pl-6 pr-1.5 text-sm',
    s.btn,
    className,
  )
  const inner = (
    <>
      {children}
      <span className={cn('grid place-items-center rounded-full transition-transform duration-300 group-hover:translate-x-0.5', size === 'lg' ? 'size-10' : 'size-9', s.dot)}>
        <ArrowRight className="size-4" aria-hidden />
      </span>
    </>
  )
  return to.startsWith('/') && !to.includes('#') ? <Link to={to} className={cls}>{inner}</Link> : <a href={to} className={cls}>{inner}</a>
}

/** Text link with an arrow, for tertiary actions. */
export function ArrowLink({ to, children, className }: { to: string; children: ReactNode; className?: string }) {
  return (
    <Link to={to} className={cn('group inline-flex items-center gap-1.5 text-sm font-semibold text-accent-text', className)}>
      {children} <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
    </Link>
  )
}

/** "Double bezel" panel: a hairline outer shell holding an inner card, like a plate in a tray. */
export function Panel({ children, className, inner, tone = 'white' }: { children: ReactNode; className?: string; inner?: string; tone?: 'white' | 'tint' | 'night' }) {
  return (
    <div className={cn('rounded-[24px] p-1.5', tone === 'night' ? 'bg-white/5 ring-1 ring-white/10' : 'bg-fg/[0.03] ring-1 ring-fg/[0.06]', className)}>
      <div
        className={cn(
          'h-full rounded-[18px]',
          tone === 'white' && 'bg-surface shadow-[0_1px_2px_rgb(10_20_48/0.05),inset_0_1px_0_rgb(255_255_255)]',
          tone === 'tint' && 'bg-accent-soft',
          tone === 'night' && 'bg-night-2 shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]',
          inner,
        )}
      >
        {children}
      </div>
    </div>
  )
}

/** Header band for inner pages (Explore, categories, blog, search): light, calm, one headline. */
export function PageHeader({ eyebrow, title, lead, children, aside, id }: { eyebrow?: string; title: ReactNode; lead?: ReactNode; children?: ReactNode; aside?: ReactNode; id?: string }) {
  return (
    <header className="border-b border-line bg-surface">
      <Container className="grid gap-10 py-14 sm:py-20 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="max-w-3xl">
          {eyebrow && <p className="mb-4 text-[13px] font-semibold text-accent-text">{eyebrow}</p>}
          <h1 id={id} className="text-[38px] font-semibold leading-[1.06] tracking-[-0.04em] text-fg sm:text-[56px]">{title}</h1>
          {lead && <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-muted">{lead}</p>}
          {children}
        </div>
        {aside}
      </Container>
    </header>
  )
}

/** Small pill label. */
export function Chip({ children, className, active }: { children: ReactNode; className?: string; active?: boolean }) {
  return (
    <span className={cn('inline-flex h-9 items-center rounded-full border px-4 text-[13px] font-medium transition-colors', active ? 'border-fg bg-fg text-white' : 'border-line bg-surface text-muted hover:border-line-strong hover:text-fg', className)}>
      {children}
    </span>
  )
}
