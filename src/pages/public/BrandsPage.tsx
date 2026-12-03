import { motion } from 'framer-motion'
import { ArrowRight, BarChart3, CheckCircle2, MousePointerClick, RefreshCcw, ShieldCheck, Smartphone, UserRound } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { brands } from '@/data/brands'
import { categories } from '@/data/categories'
import { LEAD_INTERESTS } from '@/data/leads'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { useQuery } from '@/hooks/useQuery'
import { appsService } from '@/services/appsService'
import { cn } from '@/utils/cn'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select, Textarea } from '@/components/ui/Form'

const ease = [0.16, 1, 0.3, 1] as const
const MARKETS = [...new Set(brands.map((b) => b.country).filter(Boolean))] as string[]
const PARTNERS = ['AppsFlyer', 'Adjust', 'Branch', 'Singular']

const SERVICES = [
  { icon: Smartphone, title: 'Install campaigns', body: 'Reach people comparing apps in your category and pay per confirmed install (CPI) or per action (CPA).', span: 'lg:col-span-4', tone: 'accent' },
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
  useDocumentTitle('Grow your app with OshAds')
  const reduced = usePrefersReducedMotion()
  const live = useQuery('apps:list:all', () => appsService.list()).data
  const logos = (live ?? []).filter((a) => a.iconImage).slice(0, 12)
  const liveCategories = categories.filter((c) => live?.some((a) => a.category === c.slug))
  const enter = (delay: number) => ({
    initial: reduced ? false : ({ opacity: 0, y: 12 } as const),
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease },
  })

  return (
    <>
      {/* Hero */}
      <section className="border-b border-line bg-[radial-gradient(80%_60%_at_85%_0%,rgb(27_63_208/0.06),transparent_70%)]" aria-labelledby="brands-title">
        <div className="container-page mx-auto grid max-w-[1200px] items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div>
            <motion.p {...enter(0)} className="eyebrow">For app brands</motion.p>
            <motion.h1 {...enter(0.04)} id="brands-title" className="mt-3 max-w-[22ch] text-4xl font-bold leading-[1.08] tracking-[-0.03em] text-fg sm:text-5xl lg:text-[52px]">
              Grow your app with people <span className="italic text-accent-text">already looking.</span>
            </motion.h1>
            <motion.p {...enter(0.1)} className="mt-5 max-w-[46ch] text-lg leading-relaxed text-muted">
              We put your app in front of people comparing apps, and you pay per install, action or click.
            </motion.p>
            <motion.div {...enter(0.16)} className="mt-8 flex flex-wrap items-center gap-5">
              <a href="#contact" className="inline-flex h-12 items-center gap-2 rounded-xl bg-accent px-6 text-[15px] font-semibold text-white transition hover:bg-accent-hover active:scale-[0.98]">
                Talk to us <ArrowRight className="size-4" aria-hidden />
              </a>
              <a href="#how" className="text-[15px] font-semibold text-fg underline-offset-4 hover:underline">How it works</a>
            </motion.div>
          </div>

          {/* Real client logos, not stock imagery */}
          <motion.div {...enter(0.12)} aria-label="Some of the apps we promote">
            <div className="grid grid-cols-4 gap-3 rounded-2xl border border-line bg-surface p-4 shadow-[0_24px_48px_-32px_rgb(11_21_38/0.45)] sm:gap-4 sm:p-6">
              {logos.length
                ? logos.map((a) => (
                    <Link key={a.id} to={`/app/${a.slug}`} className="grid aspect-square place-items-center rounded-xl bg-surface-2 p-3 transition-colors hover:bg-surface-3" title={a.name}>
                      <img src={a.iconImage} alt={a.name} className="size-full rounded-[22%] bg-white object-cover" loading="lazy" />
                    </Link>
                  ))
                : Array.from({ length: 12 }).map((_, i) => <span key={i} className="aspect-square rounded-xl bg-surface-2" />)}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Real numbers from the catalogue */}
      <section className="border-b border-line" aria-label="OshAds in numbers">
        <dl className="container-page mx-auto grid max-w-[1200px] grid-cols-2 gap-y-8 py-10 md:grid-cols-4">
          {[
            [String(brands.length), 'brands promoted'],
            [String(MARKETS.length), 'markets reached'],
            ['4', 'pricing models'],
            [String(PARTNERS.length), 'attribution partners'],
          ].map(([value, label]) => (
            <div key={label} className="md:border-l md:border-line md:pl-8 md:first:border-l-0 md:first:pl-0">
              <dt className="sr-only">{label}</dt>
              <dd className="num text-3xl font-bold tracking-[-0.02em] text-fg">{value}</dd>
              <dd className="mt-1 text-sm text-muted">{label}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Services */}
      <section id="services" className="container-page mx-auto max-w-[1200px] scroll-mt-20 py-20 sm:py-24" aria-labelledby="services-title">
        <div className="mb-10 max-w-2xl">
          <h2 id="services-title" className="text-3xl font-bold leading-[1.15] tracking-[-0.025em] text-fg sm:text-[40px]">What we do for your app</h2>
          <p className="mt-4 max-w-[60ch] text-muted">Campaigns priced on results, with tracking you can check yourself.</p>
        </div>
        <div className="grid gap-5 lg:grid-cols-6">
          {SERVICES.map(({ icon: Icon, title, body, span, ...rest }) => (
            <div key={title} className={cn('rounded-2xl border p-7', span, 'tone' in rest ? 'border-[#d9e1fb] bg-accent-soft' : 'border-line bg-surface')}>
              <span className={cn('grid size-11 place-items-center rounded-xl', 'tone' in rest ? 'bg-accent text-white' : 'bg-surface-2 text-accent-text')}>
                <Icon className="size-5" aria-hidden />
              </span>
              <h3 className={cn('mt-6 font-bold text-fg', 'tone' in rest ? 'text-2xl tracking-[-0.02em]' : 'text-lg')}>{title}</h3>
              <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-muted">{body}</p>
              {'tone' in rest && (
                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Pricing models">
                  {['CPI', 'CPA', 'CPC', 'CPM'].map((m) => (
                    <li key={m} className="rounded-md border border-[#d9e1fb] bg-surface px-2.5 py-1 font-mono text-xs font-medium text-fg">{m}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-20 border-y border-line bg-surface-2" aria-labelledby="how-title">
        <div className="container-page mx-auto max-w-[1200px] py-20 sm:py-24">
          <h2 id="how-title" className="max-w-2xl text-3xl font-bold leading-[1.15] tracking-[-0.025em] text-fg sm:text-[40px]">How it works</h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative">
                <div className="flex items-center gap-4">
                  <span className="num grid size-10 shrink-0 place-items-center rounded-full border border-line-strong bg-surface text-sm font-bold text-fg">{i + 1}</span>
                  {i < STEPS.length - 1 && <span className="hidden h-px flex-1 bg-line-strong md:block" aria-hidden />}
                </div>
                <h3 className="mt-5 text-lg font-bold text-fg">{s.title}</h3>
                <p className="mt-2 max-w-[36ch] text-sm leading-relaxed text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
          <p className="mt-12 inline-flex items-center gap-2 text-sm text-muted">
            <ShieldCheck className="size-4 text-accent-text" aria-hidden /> Every app is checked before it is listed, and listings link to official stores only.
          </p>
        </div>
      </section>

      {/* Coverage */}
      <section id="coverage" className="container-page mx-auto grid max-w-[1200px] scroll-mt-20 gap-10 py-20 sm:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16" aria-labelledby="coverage-title">
        <div>
          <h2 id="coverage-title" className="text-3xl font-bold leading-[1.15] tracking-[-0.025em] text-fg sm:text-[40px]">Where we reach</h2>
          <p className="mt-4 max-w-[48ch] text-muted">Our strongest audience is in India, with campaigns running across Europe, Asia and North America.</p>
        </div>
        <div className="space-y-8">
          <div>
            <h3 className="text-sm font-semibold text-fg">Markets</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {MARKETS.map((m) => <li key={m} className="rounded-lg border border-line bg-surface px-3 py-1.5 text-sm text-muted">{m}</li>)}
            </ul>
          </div>
          {liveCategories.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-fg">App categories</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {liveCategories.map((c) => <li key={c.slug} className="rounded-lg border border-line bg-surface px-3 py-1.5 text-sm text-muted">{c.name}</li>)}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="scroll-mt-20 border-t border-line bg-surface-2" aria-labelledby="contact-title">
        <div className="container-page mx-auto grid max-w-[1200px] gap-12 py-20 sm:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <h2 id="contact-title" className="text-3xl font-bold leading-[1.15] tracking-[-0.025em] text-fg sm:text-[40px]">Talk to us</h2>
            <p className="mt-4 max-w-[40ch] text-muted">Tell us about your app and what you want to achieve. Our team replies by email.</p>
            <ul className="mt-8 space-y-3 text-sm text-muted">
              {['Priced per install, action, click or thousand impressions', 'Reporting by country and device', `Works with ${PARTNERS.join(', ')}`].map((t) => (
                <li key={t} className="flex items-start gap-2.5"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent-text" aria-hidden /> {t}</li>
              ))}
            </ul>
          </div>
          <ContactForm />
        </div>
      </section>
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
