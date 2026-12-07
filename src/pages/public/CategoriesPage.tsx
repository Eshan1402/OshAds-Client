import { useParams } from 'react-router-dom'
import { categories, categoryBySlug } from '@/data/categories'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { TITLES } from '@/lib/meta'
import { useQuery } from '@/hooks/useQuery'
import { appsService } from '@/services/appsService'
import type { CategorySlug } from '@/types'
import { CategoryTile } from '@/components/apps/CategoryTile'
import { PageTransition } from '@/components/layout/PageTransition'
import { Accent, Container, PageHeader } from '@/components/site/Site'
import { useStaggerReveal } from '@/hooks/useStaggerReveal'
import { useRef } from 'react'
import ExplorePage from './ExplorePage'
import NotFoundPage from './NotFoundPage'

export default function CategoriesPage() {
  const { slug } = useParams()
  useDocumentTitle(slug ? undefined : TITLES['/categories']) // a category's own page sets its title (ExplorePage)
  const { data } = useQuery('apps:list:all', () => appsService.list())
  const grid = useRef<HTMLDivElement>(null)
  useStaggerReveal(grid, '[data-reveal]', [slug])
  if (slug) {
    if (!categoryBySlug[slug as CategorySlug]) return <NotFoundPage />
    return <ExplorePage key={slug} fixedCategory={slug as CategorySlug} />
  }
  return (
    <PageTransition>
      <PageHeader eyebrow="Categories" title={<>Find apps by <Accent>what matters to you.</Accent></>} lead="Every app here has a running campaign and is checked for quality, privacy and honest marketing." />
      <Container className="py-14 sm:py-20">
        <div ref={grid} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {/* Only categories with a running campaign; the rest come back on their own when one starts. */}
          {categories.filter((c) => !data || data.some((a) => a.category === c.slug)).map((c) => (
            <div key={c.slug} data-reveal>
              <CategoryTile category={c} size="lg" count={data?.filter((a) => a.category === c.slug).length} />
            </div>
          ))}
        </div>
      </Container>
    </PageTransition>
  )
}
