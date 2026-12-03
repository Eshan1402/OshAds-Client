import { BadgeCheck, Fingerprint, ShieldCheck } from 'lucide-react'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { PageTransition, Reveal } from '@/components/layout/PageTransition'
import { Accent, Container, Cta, Heading, InkHero, Panel, Section } from '@/components/site/Site'

const pillars = [
  { icon: BadgeCheck, title: 'Reviewed, not just listed', body: 'Every app is tested by our team for quality, privacy practices and honest marketing before it appears on OshAds.' },
  { icon: ShieldCheck, title: 'Official sources only', body: 'Every link opens the lender’s own website, App Store or Google Play listing. We never host app files or ask for credentials.' },
  { icon: Fingerprint, title: 'Privacy-first discovery', body: 'Personalisation runs on your device. No account, no cross-site tracking, no selling of personal data.' },
]

export default function AboutPage() {
  useDocumentTitle('About')
  return (
    <PageTransition>
      <InkHero labelledBy="about-title">
        <Container className="pb-24 pt-16 sm:pb-28 sm:pt-24">
          <p className="text-[13px] font-semibold text-[#9db4ff]">About OshAds</p>
          <h1 id="about-title" className="mt-5 max-w-[16ch] text-[44px] font-semibold leading-[1.04] tracking-[-0.045em] sm:text-[64px]">
            Creativity that converts. <Accent invert>Driven by results.</Accent>
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-relaxed text-white/70">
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
        <p className="mt-10 max-w-3xl rounded-2xl bg-surface-2 p-5 text-sm leading-relaxed text-muted">
          <span className="font-semibold text-fg">Advertising disclosure.</span> Apps labelled Sponsored are paid campaigns. Payment never affects ratings, which come directly from the public app stores.
        </p>
      </Section>

      <Section id="advertisers" labelledBy="adv-title">
        <Panel inner="grid gap-8 p-8 sm:p-12 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div>
            <p className="text-[13px] font-semibold text-accent-text">For app brands</p>
            <h2 id="adv-title" className="mt-4 text-[30px] font-semibold leading-[1.12] tracking-[-0.035em] text-fg sm:text-[40px]">
              Grow with traffic <Accent>you can trust.</Accent>
            </h2>
            <p className="mt-4 max-w-[52ch] text-muted">Install, engagement and reactivation campaigns on CPI, CPA or CPC, with fraud filtering, live reporting and postbacks to your attribution partner.</p>
          </div>
          <div className="lg:justify-self-end">
            <Cta to="/brands" size="lg">See what we do</Cta>
          </div>
        </Panel>
      </Section>

      <section id="privacy" className="scroll-mt-20 border-t border-line bg-surface" aria-labelledby="privacy-title">
        <div className="container-page mx-auto max-w-3xl py-20 sm:py-24">
          <h2 id="privacy-title" className="text-[30px] font-semibold tracking-[-0.03em] text-fg">Privacy and terms</h2>
          <div className="mt-8 space-y-7 text-[16px] leading-[1.8] text-muted">
            <div>
              <h3 className="font-semibold text-fg">What we count</h3>
              <p className="mt-1.5">Pages you open, app cards you see, apps you open, Download and website clicks, searches, category filters, games you start, how long a page is open and how far you scroll. This tells our clients how their apps perform.</p>
            </div>
            <div>
              <h3 className="font-semibold text-fg">Without cookies (default)</h3>
              <p className="mt-1.5">You get an anonymous code that changes every day, so we can count visits but can’t recognise you tomorrow. We don’t store your IP address. Browsers that send Do Not Track or Global Privacy Control are not counted.</p>
            </div>
            <div>
              <h3 className="font-semibold text-fg">If you accept cookies</h3>
              <p className="mt-1.5">We set one first-party cookie, <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-sm text-fg">osh_vid</code>, for a year, so we can tell when you come back. It holds a random code, nothing about you, and isn’t shared with anyone. Change your mind any time under Cookie settings at the bottom of the page.</p>
            </div>
            <div>
              <h3 className="font-semibold text-fg">Kept in your browser</h3>
              <p className="mt-1.5">Your interests, recent searches, game scores and Osh coin wallet ID. Clearing your browser data removes them.</p>
            </div>
            <p id="terms" className="scroll-mt-24 border-t border-line pt-7">Use of OshAds is subject to our standard terms of service.</p>
          </div>
        </div>
      </section>
    </PageTransition>
  )
}
