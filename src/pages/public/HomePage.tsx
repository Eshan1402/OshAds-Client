import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useQuery } from '@/hooks/useQuery'
import { appsService } from '@/services/appsService'
import { VelocityMarquee } from '@/components/motion/VelocityMarquee'
import { Hero } from './home/Hero'
import { GamesSection } from './home/Games'
import { PerksSection } from './home/Perks'
import { RecentlyViewed } from './home/RecentlyViewed'
import { ExpandingCTA, PinnedTrending, StoryScroll } from './home/ScrollSections'
import { CampaignTicker, CategoriesSection, ExploreSection, RecommendedSection } from './home/Sections'

/**
 * Section order is an engagement curve, not a sitemap:
 *  hook → proof → resume → personalise (invest) → momentum → reward → depth → breather → trust → next paths → B2B.
 * Every section either rewards the scroll or hands the visitor a reason to continue.
 */
export default function HomePage() {
  useDocumentTitle('Discover apps worth installing')
  // Only apps with a running campaign are listed, so the page grows with the campaigns:
  // each app section appears once there are enough apps to fill it, and never shows half empty.
  const n = useQuery('apps:list:all', () => appsService.list()).data?.length ?? 0
  return (
    <>
      {/* 1. Hook — what this is and why it’s worth your time */}
      <Hero />
      {/* 2. Proof — live activity says “people are here, right now” */}
      {n >= 1 && <CampaignTicker />}
      {/* 3. Resume — returning visitors land back on what they cared about */}
      <RecentlyViewed />
      {/* 4. Personalise — a two-tap interaction early creates investment */}
      {n >= 4 && <RecommendedSection />}
      {/* 4b. Play — a light, interactive break right after the personal picks */}
      <GamesSection />
      {/* 5. Momentum — what’s hot, as a pinned, playful scroll moment */}
      {n >= 5 && <PinnedTrending />}
      {/* 6. Reward — perks land after the visitor has seen apps they want */}
      <PerksSection />
      {/* 7. Depth — full, filterable browsing for engaged visitors */}
      {n >= 1 && <ExploreSection />}
      {/* 8. Breather — kinetic type resets attention before the final stretch */}
      <VelocityMarquee words={['Discover', 'Understand', 'Install', 'Love it']} />
      {/* 9. Trust — how it works, for those still deciding */}
      <StoryScroll />
      {/* 10. Next paths — categories so the page never dead-ends */}
      {n >= 2 && <CategoriesSection />}
      {/* 11. Business audience last */}
      <ExpandingCTA />
    </>
  )
}
