import { Cpu, Flame, Gamepad2, Globe2, Newspaper, ShieldCheck, Smartphone, TrendingUp, Wallet } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { blogCategories, isBlogPost, postCategories, readMinutes, type Post, type PostCategory } from '@/data/posts'
import { usePosts } from '@/services/postsService'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { TITLES } from '@/lib/meta'
import { useQuery } from '@/hooks/useQuery'
import { track } from '@/lib/track'
import { cn } from '@/utils/cn'
import { formatDate } from '@/utils/format'
import { PageTransition } from '@/components/layout/PageTransition'
import { Accent, Container, PageHeader, Panel } from '@/components/site/Site'

const ICONS = { world: Globe2, tech: Cpu, gaming: Gamepad2, trending: TrendingUp, safety: ShieldCheck, money: Wallet, guides: Smartphone, games: Newspaper }
const nameOf = (c: PostCategory) => postCategories.find((p) => p.slug === c)!.name
const filters = postCategories.filter((c) => blogCategories.includes(c.slug))


function PostCard({ post }: { post: Post }) {
  const Icon = ICONS[post.category]
  return (
    <Link to={`/blog/${post.slug}`} className="group flex h-full flex-col rounded-3xl border border-line bg-surface p-7 transition-[border-color,box-shadow,transform] duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:border-line-strong hover:shadow-[0_24px_48px_-28px_rgb(10_20_48/0.45)]">
      <span className="flex items-center gap-2.5 text-[13px] font-semibold text-accent-text">
        <span className="grid size-9 place-items-center rounded-xl bg-accent-soft"><Icon className="size-4" aria-hidden /></span>
        {nameOf(post.category)}
      </span>
      <h3 className="mt-6 text-xl font-semibold leading-snug tracking-[-0.02em] text-fg group-hover:text-accent-text">{post.title}</h3>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{post.excerpt}</p>
      <p className="mt-6 border-t border-line pt-4 text-xs text-subtle">{formatDate(post.date)} · {readMinutes(post)} min read</p>
    </Link>
  )
}

export default function BlogPage() {
  useDocumentTitle(TITLES['/blog'])
  const [params, setParams] = useSearchParams()
  const newest = usePosts().filter(isBlogPost)
  const category = params.get('category')
  const active = filters.some((c) => c.slug === category) ? (category as PostCategory) : null
  const shown = active ? newest.filter((p) => p.category === active) : newest

  const { data: reads } = useQuery('blog:trending', async () => {
    const res = await fetch('/api/blog/trending')
    return res.ok ? ((await res.json()) as Array<{ slug: string; readers: number }>) : []
  })
  // Ranked by real readers this week. Until a post has any, the section isn't shown.
  const trending = (reads ?? []).flatMap((r) => newest.filter((p) => p.slug === r.slug)).slice(0, 4)

  const pick = (slug: PostCategory | null) => {
    if (slug) track('filter', undefined, { label: `blog:${slug}` })
    setParams(slug ? { category: slug } : {}, { replace: true })
  }

  return (
    <PageTransition>
      <PageHeader eyebrow="Blog" title={<>What’s new in the world, <Accent>in plain words.</Accent></>} lead="World news, technology, gaming and the stories everyone is talking about, explained simply, with our sources named." />
      <Container className="py-14 sm:py-20">
        {!active && newest[0] && (
          <Link to={`/blog/${newest[0].slug}`} className="group mb-14 block">
            <Panel inner="relative grid gap-8 overflow-hidden p-8 sm:p-12 lg:grid-cols-[1.4fr_1fr] lg:items-end">
              <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-[radial-gradient(circle,rgb(61_105_255/0.16),transparent_65%)]" aria-hidden />
              <div className="relative">
                <p className="text-[13px] font-semibold text-accent-text">Latest · {nameOf(newest[0].category)}</p>
                <h2 className="mt-4 max-w-[24ch] text-[30px] font-semibold leading-[1.12] tracking-[-0.035em] text-fg group-hover:text-accent-text sm:text-[40px]">{newest[0].title}</h2>
              </div>
              <div className="relative">
                <p className="text-[17px] leading-relaxed text-muted">{newest[0].excerpt}</p>
                <p className="mt-6 text-sm text-subtle">{formatDate(newest[0].date)} · {readMinutes(newest[0])} min read</p>
              </div>
            </Panel>
          </Link>
        )}

        {trending.length > 0 && (
          <section className="mb-14" aria-labelledby="trending-posts">
            <h2 id="trending-posts" className="flex items-center gap-2 text-lg font-semibold text-fg">
              <Flame className="size-5 text-accent-text" aria-hidden /> Trending this week
            </h2>
            <ol className="mt-5 grid gap-x-10 sm:grid-cols-2">
              {trending.map((p, i) => (
                <li key={p.slug} className="border-t border-line">
                  <Link to={`/blog/${p.slug}`} className="group flex items-start gap-5 py-5">
                    <span className="num text-3xl font-semibold tracking-[-0.04em] text-surface-3">{i + 1}</span>
                    <span className="min-w-0">
                      <span className="block font-semibold leading-snug text-fg group-hover:text-accent-text">{p.title}</span>
                      <span className="mt-1 block text-xs text-subtle">{nameOf(p.category)} · {readMinutes(p)} min read</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        )}

        <div className="mb-8 flex gap-2 overflow-x-auto pb-1 scrollbar-none" role="group" aria-label="Filter by category">
          {[{ slug: null, name: 'All posts' }, ...filters].map((c) => (
            <button
              key={c.name}
              type="button"
              aria-pressed={active === c.slug}
              onClick={() => pick(c.slug)}
              className={cn('h-10 shrink-0 rounded-full border px-5 text-sm font-medium transition-colors', active === c.slug ? 'border-fg bg-fg text-bg' : 'border-line bg-surface text-muted hover:border-line-strong hover:text-fg')}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(active ? shown : shown.slice(1)).map((p) => <PostCard key={p.slug} post={p} />)}
        </div>
      </Container>
    </PageTransition>
  )
}
