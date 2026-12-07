import { motion } from 'framer-motion'
import { BarChart3, CheckCircle2, MousePointerClick, RefreshCcw, ShieldCheck, Smartphone, UserRound } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { brands } from '@/data/brands'
import { categories } from '@/data/categories'
import { LEAD_INTERESTS } from '@/data/leads'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { TITLES } from '@/lib/meta'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { useQuery } from '@/hooks/useQuery'
import { appsService } from '@/services/appsService'
import { cn } from '@/utils/cn'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select, Textarea } from '@/components/ui/Form'
import { Accent, Chip, Container, Cta, Heading, InkHero, Panel, Section } from '@/components/site/Site'
import { HeroBackdrop } from './home/Hero'

const ease = [0.16, 1, 0.3, 1] as const
const MARKETS = [...new Set(brands.map((b) => b.country).filter(Boolean))] as string[]
const PARTNERS = ['AppsFlyer', 'Adjust', 'Branch', 'Singular']

const SERVICES = [
  { icon: Smartphone, title: 'Install campaigns', body: 'Reach people comparing apps in your category and pay per confirmed install or action (CPA).', span: 'lg:col-span-4', tone: 'accent' },
  { icon: RefreshCcw, title: 'Engagement and reactivation', body: 'Bring back users who installed but stopped using your app.', span: 'lg:col-span-2' },
  { icon: MousePointerClick, title: 'Clicks and reach', body: 'Drive traffic to your store page or site on CPC or CPM.', span: 'lg:col-span-2' },
  { icon: BarChart3, title: 'Live reporting', body: `Impressions, clicks and installs by country and device, with postbacks to ${PARTNERS.join(', ')}.`, span: 'lg:col-span-2' },
  { icon: UserRound, title: 'A campaign manager', body: 'One person who plans, launches and tunes your campaigns with you.', span: 'lg:col-span-2' },
] as const

const STEPS = [
  { title: 'Tell us your goal', body: 'Share your app, the markets you want and what a good result looks like.' },
  { title: 'We launch your campaign', body: 'Your app is listed in plain words and promoted to people looking in its category.' },
  { title: 'Track every install', body: 'Follow results live, through your own attribution partner. Invalid traffic is filtered out.' },
]

/** The brand side of OshAds: what we do for app companies, how it works, where we reach, and a way to talk to us. */
export default function BrandsPage() {
  useDocumentTitle(TITLES['/brands'])
  const reduced = usePrefersReducedMotion()
  const live = useQuery('apps:list:all', () => appsService.list()).data
  const liveCategories = categories.filter((c) => live?.some((a) => a.category === c.slug))
  const enter = (delay: number) => ({
    initial: reduced ? false : ({ opacity: 0, y: 14 } as const),
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease },
  })

  return (
    <>
      <section aria-labelledby="brands-title" className="relative isolate -mt-[76px] overflow-hidden pt-[76px]">
        <HeroBackdrop />
        <Container className="flex min-h-[min(78svh,720px)] flex-col items-center justify-center pb-28 pt-16 text-center sm:pt-20">
          <motion.p {...enter(0)} className="kicker">
            Performance marketing for apps
          </motion.p>
          <motion.h1 {...enter(0.05)} id="brands-title" className="serif mt-6 max-w-4xl text-[clamp(2.6rem,5.4vw,5rem)] text-fg">
            Grow your app with people <Accent>already looking.</Accent>
          </motion.h1>
          <motion.p {...enter(0.12)} className="mt-6 max-w-[46ch] text-[clamp(1.05rem,1.3vw,1.2rem)] leading-relaxed text-muted">
            We put your app in front of people comparing apps, and you pay per install, action or click.
          </motion.p>
          <motion.div {...enter(0.18)} className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Cta to="#contact" size="lg">Talk to us</Cta>
            <a href="#how" className="px-2 text-[15px] font-semibold text-fg/80 underline-offset-4 transition hover:text-fg hover:underline">How it works</a>
          </motion.div>
        </Container>
      </section>

      {/* Real numbers from the catalogue, on a band that overlaps the hero */}
      <section aria-label="OshAds in numbers" className="relative z-10 -mt-12">
        <Container>
          <Panel>
            <dl className="grid grid-cols-2 gap-y-8 px-6 py-8 sm:px-10 md:grid-cols-4">
              {[
                [String(brands.length), 'brands promoted'],
                [String(MARKETS.length), 'markets reached'],
                ['4', 'pricing models'],
                [String(PARTNERS.length), 'attribution partners'],
              ].map(([value, label]) => (
                <div key={label} className="md:border-l md:border-line md:pl-8 md:first:border-l-0 md:first:pl-0">
                  <dt className="sr-only">{label}</dt>
                  <dd className="num text-[40px] font-semibold leading-none tracking-[-0.04em] text-fg">{value}</dd>
                  <dd className="mt-2 text-sm text-muted">{label}</dd>
                </div>
              ))}
            </dl>
          </Panel>
        </Container>
      </section>

      <Section id="services" labelledBy="services-title">
        <Heading id="services-title" eyebrow="Services" title={<>What we do <Accent>for your app.</Accent></>} lead="Campaigns priced on results, with tracking you can check yourself." />
        <div className="grid gap-5 lg:grid-cols-6">
          {SERVICES.map(({ icon: Icon, title, body, span, ...rest }) => {
            const featured = 'tone' in rest
            return (
              <Panel key={title} tone={featured ? 'tint' : 'white'} className={span} inner="p-8">
                <span className={cn('grid size-12 place-items-center rounded-2xl', featured ? 'bg-accent text-white' : 'bg-surface-2 text-accent-text')}>
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className={cn('mt-7 font-semibold tracking-[-0.02em] text-fg', featured ? 'text-[26px]' : 'text-lg')}>{title}</h3>
                <p className="mt-2.5 max-w-[52ch] text-sm leading-relaxed text-muted">{body}</p>
                {featured && (
                  <ul className="mt-7 flex flex-wrap gap-2" aria-label="Pricing models">
                    {['CPA', 'CPC', 'CPM'].map((m) => (
                      <li key={m} className="rounded-full border border-line-strong bg-surface px-3.5 py-1 font-mono text-xs font-medium text-fg">{m}</li>
                    ))}
                  </ul>
                )}
              </Panel>
            )
          })}
        </div>
      </Section>

      <Section id="how" tone="white" labelledBy="how-title">
        <Heading id="how-title" eyebrow="How it works" title={<>Live in three steps, <Accent>measured from day one.</Accent></>} />
        <ol className="grid gap-12 md:grid-cols-3 md:gap-10">
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <div className="flex items-center gap-4">
                <span className="num grid size-12 shrink-0 place-items-center rounded-full bg-surface-2 text-sm font-semibold text-fg ring-1 ring-line-strong">{i + 1}</span>
                {i < STEPS.length - 1 && <span className="hidden h-px flex-1 bg-[linear-gradient(to_right,var(--line-strong),transparent)] md:block" aria-hidden />}
              </div>
              <h3 className="mt-7 text-xl font-semibold tracking-[-0.02em] text-fg">{step.title}</h3>
              <p className="mt-2.5 max-w-[36ch] text-[15px] leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-14 inline-flex items-center gap-2.5 rounded-full border border-line bg-surface-2 px-4 py-2 text-sm text-muted">
          <ShieldCheck className="size-4 text-accent-text" aria-hidden /> Every app is checked before it is listed, and listings link to official stores only.
        </p>
      </Section>

      <Section id="coverage" labelledBy="coverage-title">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div>
            <p className="mb-4 text-[13px] font-semibold text-accent-text">Coverage</p>
            <h2 id="coverage-title" className="text-[32px] font-semibold leading-[1.1] tracking-[-0.035em] text-fg sm:text-[44px]">
              Where we <Accent>reach people.</Accent>
            </h2>
            <p className="mt-5 max-w-[44ch] text-[17px] leading-relaxed text-muted">Our strongest audience is in India, with campaigns running across Europe, Asia and North America.</p>
          </div>
          <Panel inner="space-y-9 p-8">
            <div>
              <h3 className="text-sm font-semibold text-fg">Markets</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {MARKETS.map((m) => <li key={m}><Chip>{m}</Chip></li>)}
              </ul>
            </div>
            {liveCategories.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-fg">App categories</h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {liveCategories.map((c) => <li key={c.slug}><Chip>{c.name}</Chip></li>)}
                </ul>
              </div>
            )}
          </Panel>
        </div>
      </Section>

      <InkHero labelledBy="contact-title" className="scroll-mt-20">
        <Container className="grid gap-14 py-20 sm:py-28 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div id="contact" className="scroll-mt-24">
            <p className="text-[13px] font-semibold text-accent">Contact</p>
            <h2 id="contact-title" className="mt-4 text-[32px] font-semibold leading-[1.1] tracking-[-0.035em] sm:text-[44px]">
              Let&apos;s talk about <Accent invert>your app.</Accent>
            </h2>
            <p className="mt-5 max-w-[40ch] text-[17px] leading-relaxed text-muted">Tell us about your app and what you want to achieve. Our team replies by email.</p>
            <ul className="mt-10 space-y-4 text-[15px] text-fg/80">
              {['Priced per install, action, click or thousand impressions', 'Reporting by country and device', `Works with ${PARTNERS.join(', ')}`].map((t) => (
                <li key={t} className="flex items-start gap-3"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden /> {t}</li>
              ))}
            </ul>
          </div>
          <ContactForm />
        </Container>
      </InkHero>
    </>
  )
}

type FormState = { name: string; email: string; company: string; appLink: string; interest: string; message: string; website: string }
const EMPTY: FormState = { name: '', email: '', company: '', appLink: '', interest: '', message: '', website: '' }

function validate(f: FormState) {
  const e: Partial<Record<keyof FormState, string>> = {}
  if (!f.name.trim()) e.name = 'Enter your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'Enter a valid work email.'
  if (!f.company.trim()) e.company = 'Enter your company name.'
  if (f.appLink.trim() && !/^https?:\/\/\S+$/i.test(f.appLink.trim())) e.appLink = 'Enter a full link starting with https://'
  if (!f.interest) e.interest = 'Choose what you need help with.'
  return e
}

/** Brand enquiry form: posts to /api/leads, which drops the enquiry into the dashboard notifications. */
function ContactForm() {
  const [f, setF] = useState<FormState>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')
  const [serverError, setServerError] = useState('')
  const set = (k: keyof FormState) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }))

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    const e = validate(f)
    setErrors(e)
    if (Object.keys(e).length) return
    setStatus('sending')
    try {
      const res = await fetch('/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) })
      if (!res.ok) throw new Error(((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? 'We could not send your message. Please try again.')
      setStatus('sent')
    } catch (err) {
      setServerError((err as Error).message)
      setStatus('failed')
    }
  }

  if (status === 'sent') {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8 sm:p-10" role="status">
        <CheckCircle2 className="size-8 text-success" aria-hidden />
        <h3 className="mt-4 text-xl font-bold text-fg">Thanks, {f.name.split(' ')[0]}. We have your message.</h3>
        <p className="mt-2 text-muted">Our team will reply to {f.email}.</p>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-5 rounded-2xl border border-line bg-surface p-6 sm:grid-cols-2 sm:p-8">
      <Field label="Your name" required error={errors.name}>{({ id, invalid, describedBy }) => <Input id={id} invalid={invalid} aria-describedby={describedBy} autoComplete="name" value={f.name} onChange={set('name')} />}</Field>
      <Field label="Work email" required error={errors.email}>{({ id, invalid, describedBy }) => <Input id={id} type="email" invalid={invalid} aria-describedby={describedBy} autoComplete="email" value={f.email} onChange={set('email')} />}</Field>
      <Field label="Company" required error={errors.company}>{({ id, invalid, describedBy }) => <Input id={id} invalid={invalid} aria-describedby={describedBy} autoComplete="organization" value={f.company} onChange={set('company')} />}</Field>
      <Field label="App link" hint="Store page or website (optional)" error={errors.appLink}>{({ id, invalid, describedBy }) => <Input id={id} type="url" invalid={invalid} aria-describedby={describedBy} placeholder="https://" value={f.appLink} onChange={set('appLink')} />}</Field>
      <Field label="What do you need help with?" required error={errors.interest} className="sm:col-span-2">
        {({ id, invalid, describedBy }) => (
          <Select id={id} invalid={invalid} aria-describedby={describedBy} value={f.interest} onChange={set('interest')}>
            <option value="">Choose one</option>
            {LEAD_INTERESTS.map((i) => <option key={i} value={i}>{i}</option>)}
          </Select>
        )}
      </Field>
      <Field label="Message" hint="Markets, budget or anything else that helps (optional)" className="sm:col-span-2">
        {({ id, describedBy }) => <Textarea id={id} aria-describedby={describedBy} rows={4} value={f.message} onChange={set('message')} />}
      </Field>
      {/* Honeypot: hidden from people, filled in by bots */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} className="hidden" aria-hidden />
      {status === 'failed' && <p className="text-sm font-medium text-danger sm:col-span-2" role="alert">{serverError}</p>}
      <div className="sm:col-span-2">
        <Button type="submit" size="lg" loading={status === 'sending'} className="w-full sm:w-auto">Send message</Button>
      </div>
    </form>
  )
}
