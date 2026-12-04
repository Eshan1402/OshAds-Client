import { ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/utils/cn'

/**
 * The public site's building blocks ("Atelier"): ivory paper, warm ink, one royal-blue accent,
 * serif headlines with italic emphasis, soft rounded surfaces and pill buttons.
 * Anything marked data-reveal fades up as it scrolls into view (lib/scroll startReveal).
 */

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12', className)}>{children}</div>
}

const tones = { canvas: 'bg-bg', white: 'bg-surface', tint: 'bg-surface-2', ink: 'ink' } as const

/** A page section: one tone and wide vertical rhythm so each reads as its own chapter. */
export function Section({ id, tone = 'canvas', labelledBy, className, inner, children }: { id?: string; tone?: keyof typeof tones; labelledBy?: string; className?: string; inner?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn('relative scroll-mt-24', tones[tone], className)}>
      <Container className={cn('py-16 sm:py-20 lg:py-24', inner)}>{children}</Container>
    </section>
  )
}

/** Section heading: a dotted label, a large serif headline, an optional lead and an optional action on the right. */
export function Heading({ id, eyebrow, title, lead, action, className }: { id?: string; eyebrow?: string; title: ReactNode; lead?: ReactNode; action?: ReactNode; invert?: boolean; className?: string }) {
  return (
    <div data-reveal className={cn('mb-10 flex flex-col gap-6 sm:mb-12 md:flex-row md:items-end md:justify-between', className)}>
      <div className="max-w-4xl">
        {eyebrow && <p className="kicker mb-5">{eyebrow}</p>}
        <h2 id={id} className="serif text-[clamp(2rem,3.4vw,3.2rem)] text-fg">{title}</h2>
        {lead && <p className="mt-4 max-w-[52ch] text-[clamp(1rem,1.2vw,1.1rem)] leading-relaxed text-muted">{lead}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

/** Emphasis inside a headline: serif italic in the accent. */
export const Accent = ({ children }: { children: ReactNode; invert?: boolean }) => <em className="font-display italic text-accent">{children}</em>

/** Top band for the main pages: the paper lit by a soft blue glow. */
export function InkHero({ children, className, labelledBy }: { children: ReactNode; className?: string; labelledBy?: string }) {
  return (
    <section aria-labelledby={labelledBy} className={cn('relative isolate overflow-hidden bg-bg text-fg', className)}>
      <Glow />
      {children}
    </section>
  )
}

/** Two soft light pools behind a header. Decorative. */
export function Glow({ className }: { className?: string }) {
  return (
    <div className={cn('pointer-events-none absolute inset-0 -z-10', className)} aria-hidden>
      <div className="absolute -right-[15%] -top-[35%] size-[820px] rounded-full bg-[radial-gradient(circle,rgb(27_63_208/0.13),transparent_62%)]" />
      <div className="absolute -bottom-[45%] -left-[15%] size-[680px] rounded-full bg-[radial-gradient(circle,rgb(214_170_96/0.16),transparent_64%)]" />
    </div>
  )
}

type CtaVariant = 'primary' | 'light' | 'outline' | 'outline-light' | 'accent'
const ctaStyles: Record<CtaVariant, { btn: string; well: string }> = {
  primary: { btn: 'bg-fg text-bg hover:bg-accent hover:text-white', well: 'bg-bg text-fg' },
  light: { btn: 'bg-surface text-fg ring-1 ring-line hover:bg-fg hover:text-bg', well: 'bg-fg text-bg' },
  accent: { btn: 'bg-accent text-white hover:bg-accent-hover', well: 'bg-white text-accent' },
  outline: { btn: 'ring-1 ring-inset ring-line-strong text-fg hover:bg-fg hover:text-bg', well: 'bg-fg text-bg' },
  'outline-light': { btn: 'ring-1 ring-inset ring-line-strong text-fg hover:bg-fg hover:text-bg', well: 'bg-fg text-bg' },
}

/** Pill call-to-action with its arrow in a round well that turns on hover. Internal paths use the router; #hashes and URLs use <a>. */
export function Cta({ to, children, variant = 'primary', size = 'md', className }: { to: string; children: ReactNode; variant?: CtaVariant; size?: 'md' | 'lg'; className?: string }) {
  const s = ctaStyles[variant]
  const cls = cn(
    'group inline-flex items-center gap-4 whitespace-nowrap rounded-full font-medium transition-[background-color,color,box-shadow,transform] duration-500 ease-[var(--ease-out-expo)] active:scale-[0.97]',
    size === 'lg' ? 'h-14 pl-7 pr-2 text-[15px]' : 'h-12 pl-6 pr-1.5 text-sm',
    s.btn,
    className,
  )
  const inner = (
    <>
      {children}
      <span className={cn('grid place-items-center rounded-full transition-transform duration-700 ease-[var(--ease-heavy)] group-hover:rotate-45', size === 'lg' ? 'size-10' : 'size-9', s.well)}>
        <ArrowUpRight className="size-4" aria-hidden />
      </span>
    </>
  )
  return to.startsWith('/') && !to.includes('#') ? <Link to={to} className={cls}>{inner}</Link> : <a href={to} className={cls}>{inner}</a>
}

/** Text link with an underline that draws in on hover, for tertiary actions. */
export function ArrowLink({ to, children, className }: { to: string; children: ReactNode; className?: string }) {
  return (
    <Link to={to} className={cn('group relative inline-flex items-center gap-2 py-1.5 text-sm font-medium text-fg', className)}>
      {children}
      <ArrowUpRight className="size-4 text-accent transition-transform duration-500 group-hover:rotate-45" aria-hidden />
      <span className="absolute inset-x-0 bottom-0 h-px origin-right scale-x-0 bg-current transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:origin-left group-hover:scale-x-100" aria-hidden />
    </Link>
  )
}

/** A soft rounded plate. */
export function Panel({ children, className, inner, tone = 'white' }: { children: ReactNode; className?: string; inner?: string; tone?: 'white' | 'tint' | 'night' }) {
  return (
    <div data-reveal className={cn('overflow-hidden rounded-[28px] border border-line', tone === 'tint' ? 'bg-accent-soft' : tone === 'night' ? 'ink' : 'bg-surface', className)}>
      <div className={cn('h-full', inner)}>{children}</div>
    </div>
  )
}

/** Header band for inner pages: a dotted label, one large serif headline, the glow behind it. */
export function PageHeader({ eyebrow, title, lead, children, aside, id }: { eyebrow?: string; title: ReactNode; lead?: ReactNode; children?: ReactNode; aside?: ReactNode; id?: string }) {
  return (
    <header className="relative isolate overflow-hidden bg-bg">
      <Glow />
      <Container className="grid gap-10 pb-12 pt-12 sm:pb-16 sm:pt-16 lg:grid-cols-[1fr_auto] lg:items-end">
        <div data-reveal className="max-w-4xl">
          {eyebrow && <p className="kicker mb-7">{eyebrow}</p>}
          <h1 id={id} className="serif text-[clamp(2.4rem,4.6vw,4.2rem)] text-fg">{title}</h1>
          {lead && <p className="mt-7 max-w-[54ch] text-[clamp(1.05rem,1.3vw,1.2rem)] leading-relaxed text-muted">{lead}</p>}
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
    <span className={cn('inline-flex h-9 items-center rounded-full px-4 text-[13px] font-medium ring-1 ring-inset transition-colors duration-300', active ? 'bg-fg text-bg ring-fg' : 'text-muted ring-line-strong hover:text-fg hover:ring-fg', className)}>
      {children}
    </span>
  )
}
