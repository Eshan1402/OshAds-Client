import { ArrowLeft, FileX } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { isBlogPost, postCategories, readMinutes } from '@/data/posts'
import { usePosts } from '@/services/postsService'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { NOT_FOUND_TITLE, postTitle } from '@/lib/meta'
import { formatDate } from '@/utils/format'
import { EmptyState } from '@/components/ui/Feedback'
import { ButtonLink } from '@/components/ui/Button'
import { PageTransition } from '@/components/layout/PageTransition'
import { Markdown } from '@/components/content/Markdown'
import { Container, Panel } from '@/components/site/Site'

export default function BlogPostPage() {
  const { slug } = useParams()
  const posts = usePosts()
  const post = posts.find((p) => p.slug === slug)
  useDocumentTitle(post ? postTitle(post.title) : NOT_FOUND_TITLE)
  useEffect(() => {
    const meta = document.querySelector('meta[name="description"]')
    const site = meta?.getAttribute('content') ?? ''
    if (post) meta?.setAttribute('content', post.excerpt)
    return () => meta?.setAttribute('content', site)
  }, [post])

  if (!post) {
    return (
      <div className="container-page py-20">
        <EmptyState icon={<FileX />} title="Article not found" description="This article may have moved or been removed." action={<ButtonLink to="/blog">Back to the blog</ButtonLink>} />
      </div>
    )
  }

  const category = postCategories.find((c) => c.slug === post.category)!
  // same category first; blog posts fall back to the newest other blog posts
  const others = posts.filter((p) => p.slug !== post.slug && (isBlogPost(post) ? isBlogPost(p) : p.category === post.category))
  const related = [...others].sort((a, b) => Number(b.category === post.category) - Number(a.category === post.category) || b.date.localeCompare(a.date)).slice(0, 2)
  const nameOf = (slug: string) => postCategories.find((c) => c.slug === slug)?.name

  return (
    <PageTransition>
      <article>
        <header className="border-b border-line bg-surface">
          <div className="container-page mx-auto max-w-3xl pb-14 pt-10 sm:pb-16 sm:pt-14">
            <Link to="/blog" className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-muted hover:text-fg"><ArrowLeft className="size-4" aria-hidden /> Back to blog</Link>
            <p className="mt-8 text-[13px] font-semibold text-accent-text"><Link to={`/blog?category=${category.slug}`} className="hover:underline">{category.name}</Link></p>
            <h1 className="mt-4 text-[36px] font-semibold leading-[1.08] tracking-[-0.04em] text-fg sm:text-[50px]">{post.title}</h1>
            <p className="mt-6 text-xl leading-relaxed text-muted">{post.excerpt}</p>
            <p className="mt-8 flex items-center gap-3 text-sm text-subtle">
              <span className="grid size-9 place-items-center rounded-full bg-surface-2 text-xs font-semibold text-fg" aria-hidden>OA</span>
              <span>OshAds team · {formatDate(post.date)} · {readMinutes(post)} min read</span>
            </p>
          </div>
        </header>
        <div className="container-page mx-auto max-w-3xl py-14 sm:py-16">
          <Markdown text={post.body} className="[&_p]:max-w-[68ch] sm:text-[18px]" />
        </div>
      </article>
      {related.length > 0 && (
        <aside className="border-t border-line bg-surface-2" aria-labelledby="keep-reading">
          <Container className="py-16 sm:py-20">
            <h2 id="keep-reading" className="text-[28px] font-semibold tracking-[-0.03em] text-fg">Keep reading</h2>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {related.map((p) => (
                <Link key={p.slug} to={`/blog/${p.slug}`} className="group block">
                  <Panel inner="p-7">
                    <p className="text-[13px] font-semibold text-accent-text">{nameOf(p.category)}</p>
                    <h3 className="mt-3 text-xl font-semibold leading-snug tracking-[-0.02em] text-fg group-hover:text-accent-text">{p.title}</h3>
                    <p className="mt-3 line-clamp-2 text-sm text-muted">{p.excerpt}</p>
                  </Panel>
                </Link>
              ))}
            </div>
          </Container>
        </aside>
      )}
    </PageTransition>
  )
}
