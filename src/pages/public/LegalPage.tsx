import { useLocation } from 'react-router-dom'
import { legalPages, published } from '@/data/legal'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Markdown } from '@/components/content/Markdown'
import { PageTransition } from '@/components/layout/PageTransition'
import { Container, PageHeader } from '@/components/site/Site'
import NotFoundPage from './NotFoundPage'

/** /privacy, /terms, /disclosure, /contact and /how-we-review, from src/data/legal.ts. The server renders the same text (server/seo.ts). */
export default function LegalPage() {
  const page = legalPages[useLocation().pathname.replace(/\/+$/, '')]
  useDocumentTitle(page?.title)
  if (!page) return <NotFoundPage />
  return (
    <PageTransition>
      <PageHeader title={page.h1} lead={page.description} />
      <Container className="pb-24">
        <Markdown text={published(page.body)} className="max-w-[68ch]" />
      </Container>
    </PageTransition>
  )
}
