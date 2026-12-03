import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Accent, Container, Cta } from '@/components/site/Site'

export default function NotFoundPage({ title = 'Page not found', message = 'The page you are looking for has moved or does not exist.' }: { title?: string; message?: string }) {
  useDocumentTitle(title)
  return (
    <Container className="grid min-h-[64vh] place-items-center py-24 text-center">
      <div>
        <p className="num text-[13px] font-semibold text-accent-text">Error 404</p>
        <h1 className="mt-4 text-[40px] font-semibold leading-[1.05] tracking-[-0.04em] text-fg sm:text-[56px]">
          {title === 'Page not found' ? <>This page <Accent>wandered off.</Accent></> : title}
        </h1>
        <p className="mx-auto mt-5 max-w-md text-lg text-muted">{message}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Cta to="/explore">Explore apps</Cta>
          <Cta to="/" variant="outline">Go home</Cta>
        </div>
      </div>
    </Container>
  )
}
