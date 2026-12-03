import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useQuery } from '@/hooks/useQuery'
import { appsService } from '@/services/appsService'
import { Hero } from './home/Hero'
import { GamesSection } from './home/Games'
import { PerksSection } from './home/Perks'
import { RecentlyViewed } from './home/RecentlyViewed'
import { BrandsBand, CategoriesSection, ExploreSection, GuidesSection } from './home/Sections'

/**
 * The users' homepage: what people came for, in order. Search and live apps, then browsing, games,
 * rewards and guides. Brands get their own page (/brands); a small band at the end points there.
 */
export default function HomePage() {
  useDocumentTitle('Discover apps worth installing')
  // Only apps with a running campaign are listed; app sections appear once there are apps to fill them.
  const n = useQuery('apps:list:all', () => appsService.list()).data?.length ?? 0
  return (
    <>
      <Hero />
      <RecentlyViewed />
      {n >= 1 && <ExploreSection />}
      {n >= 2 && <CategoriesSection />}
      <GamesSection />
      <PerksSection />
      <GuidesSection />
      <BrandsBand />
    </>
  )
}
