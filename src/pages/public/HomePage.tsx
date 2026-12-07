import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { TITLES } from '@/lib/meta'
import { useQuery } from '@/hooks/useQuery'
import { appsService } from '@/services/appsService'
import { Hero } from './home/Hero'
import { GamesSection } from './home/Games'
import { RecentlyViewed } from './home/RecentlyViewed'
import { BrandsFinale, LiveIndex, RewardsScene, StepsStack } from './home/Scenes'
import { Why } from './home/Why'

/**
 * The users' homepage as a run of scenes: the hero dial, the games arcade, why OshAds, the live apps as a focus
 * index, how it works in three cards, rewards,
 * then the hand-off to brands. Only apps with a running campaign are listed; app scenes appear once there are apps.
 */
export default function HomePage() {
  useDocumentTitle(TITLES['/'])
  const n = useQuery('apps:list:all', () => appsService.list()).data?.length ?? 0
  return (
    <>
      <Hero />
      <GamesSection />
      <RecentlyViewed />
      <Why />
      {n >= 1 && <LiveIndex />}
      <StepsStack />
      <RewardsScene />
      <BrandsFinale />
    </>
  )
}
