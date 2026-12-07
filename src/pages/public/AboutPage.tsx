import { BadgeCheck, Fingerprint, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ADDRESS, COMPANY } from '@/data/legal'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { TITLES } from '@/lib/meta'
import { PageTransition, Reveal } from '@/components/layout/PageTransition'
import { Accent, Container, Cta, Heading, InkHero, Panel, Section } from '@/components/site/Site'

const pillars = [
  { icon: BadgeCheck, title: 'Reviewed, not just listed', body: 'A person checks every app against our 4 checks (quality and stability, privacy practices, honest marketing, official store link) before it is listed.' },
  { icon: ShieldCheck, title: 'Official sources only', body: 'Every link opens the lender’s own website, App Store or Google Play listing. We never host app files or ask for credentials.' },
  { icon: Fingerprint, title: 'Privacy-first discovery', body: 'Personalisation runs on your device. No account, no cross-site tracking, no selling of personal data.' },
]

export default function AboutPage() {
  useDocumentTitle(TITLES['/about'])
  return (
    <PageTransition>
      <InkHero labelledBy="about-title">
        <Container className="pb-24 pt-16 sm:pb-28 sm:pt-24">
          <p className="text-[13px] font-semibold text-accent">Creativity that converts. Driven by results.</p>
          <h1 id="about-title" className="mt-5 max-w-[16ch] text-[44px] font-semibold leading-[1.04] tracking-[-0.045em] sm:text-[64px]">
            About <Accent invert>OshAds</Accent>
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-relaxed text-muted">
            OshAds is a full-service advertising and digital growth partner, trusted by 300+ businesses over 15+ years. This is our first-party app discovery platform: where people find apps worth installing, and where good apps reach the people who will actually use them.
          </p>
        </Container>
      </InkHero>

      <Section id="trust" tone="white" labelledBy="trust-title">
        <Heading id="trust-title" eyebrow="Trust" title={<>How we <Accent>review apps.</Accent></>} />
        <div className="grid gap-5 md:grid-cols-3">
          {pillars.map(({ icon: Icon, title, body }, i) => (
            <Reveal key={title} delay={i * 0.06}>
              <Panel className="h-full" inner="p-8">
                <span className="grid size-12 place-items-center rounded-2xl bg-accent-soft text-accent-text"><Icon className="size-5" aria-hidden /></span>
                <h3 className="mt-7 text-lg font-semibold tracking-[-0.02em] text-fg">{title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">{body}</p>
              </Panel>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section id="advertisers" labelledBy="adv-title">
        <Panel inner="grid gap-8 p-8 sm:p-12 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div>
            <p className="text-[13px] font-semibold text-accent-text">For app brands</p>
            <h2 id="adv-title" className="mt-4 text-[30px] font-semibold leading-[1.12] tracking-[-0.035em] text-fg sm:text-[40px]">
              Grow with traffic <Accent>you can trust.</Accent>
            </h2>
            <p className="mt-4 max-w-[52ch] text-muted">Install, engagement and reactivation campaigns on CPA or CPC, with fraud filtering, live reporting and postbacks to your attribution partner.</p>
          </div>
          <div className="lg:justify-self-end">
            <Cta to="/brands" size="lg">See what we do</Cta>
          </div>
        </Panel>
      </Section>

      <section id="privacy" className="scroll-mt-20 border-t border-line bg-surface" aria-labelledby="company-title">
        <div className="container-page mx-auto max-w-3xl py-20 sm:py-24">
          <h2 id="company-title" className="text-[30px] font-semibold tracking-[-0.03em] text-fg">Who runs OshAds</h2>
          <div id="terms" className="mt-8 scroll-mt-24 space-y-4 text-[16px] leading-[1.8] text-muted">
            <p>OshAds is run by {COMPANY}, {ADDRESS}.</p>
            <p><span className="font-semibold text-fg">How we make money:</span> <Link to="/disclosure" className="font-medium text-accent-text underline underline-offset-2">disclosure</Link>.</p>
            <p>
              <span className="font-semibold text-fg">Your data:</span> <Link to="/privacy" className="font-medium text-accent-text underline underline-offset-2">privacy policy</Link> ·{' '}
              <Link to="/terms" className="font-medium text-accent-text underline underline-offset-2">terms</Link> ·{' '}
              <Link to="/contact" className="font-medium text-accent-text underline underline-offset-2">contact</Link>.
            </p>
          </div>
        </div>
      </section>
    </PageTransition>
  )
}
