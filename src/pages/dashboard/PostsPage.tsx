import { ExternalLink, Newspaper, Pencil, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { postCategories } from '@/data/posts'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useQuery } from '@/hooks/useQuery'
import { postsService } from '@/services/postsService'
import { formatDate } from '@/utils/format'
import { Badge } from '@/components/ui/Badge'
import { ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/Feedback'
import { PageHeader } from '@/components/layout/DashboardLayout'

/** Blog posts written in the dashboard. Published ones appear on /blog straight away; drafts stay here. */
export default function PostsPage() {
  useDocumentTitle('Blog posts')
  const { can } = useAuth()
  const { data, error, refetch } = useQuery('posts:written', postsService.written)
  const write = can('posts:write') && <ButtonLink to="/dashboard/blog/new" leftIcon={<Plus className="size-4" />}>Write a post</ButtonLink>

  if (error) return <ErrorState error={error} onRetry={refetch} />
  return (
    <div>
      <PageHeader title="Blog posts" description="Write and publish articles for the OshAds blog. Published posts go live on the site, the sitemap and llms.txt at once." actions={write} />
      {!data ? (
        <Skeleton className="h-64" />
      ) : !data.length ? (
        <EmptyState icon={<Newspaper />} title="No posts written here yet" description="Posts you write in the dashboard will be listed here, with drafts kept private until you publish them." action={write || undefined} />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-[13px]">
            <thead>
              <tr className="border-b border-line text-left text-xs text-subtle">
                <th className="py-2.5 pl-5 pr-3 font-medium">Title</th>
                <th className="px-3 py-2.5 font-medium">Category</th>
                <th className="px-3 py-2.5 font-medium">Date</th>
                <th className="px-3 py-2.5 font-medium">Status</th>
                <th className="w-24 px-3 py-2.5 pr-5"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {data.map((p) => (
                <tr key={p.id} className="border-b border-line last:border-0 hover:bg-surface-2/60">
                  <td className="max-w-[420px] py-2.5 pl-5 pr-3">
                    <span className="block truncate font-semibold text-fg">{p.title}</span>
                    <span className="text-xs text-subtle">/blog/{p.slug} · by {p.author}</span>
                  </td>
                  <td className="px-3 py-2.5 text-muted">{postCategories.find((c) => c.slug === p.category)?.name}</td>
                  <td className="px-3 py-2.5 text-muted">{formatDate(p.date)}</td>
                  <td className="px-3 py-2.5"><Badge tone={p.status === 'published' ? 'success' : 'neutral'} dot>{p.status === 'published' ? 'Published' : 'Draft'}</Badge></td>
                  <td className="px-3 py-2.5 pr-5">
                    <span className="flex justify-end gap-1">
                      {p.status === 'published' && <a href={`/blog/${p.slug}`} target="_blank" rel="noopener noreferrer" className="grid size-8 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg" aria-label={`View ${p.title} on the site`}><ExternalLink className="size-4" /></a>}
                      {can('posts:write') && <Link to={`/dashboard/blog/${p.id}/edit`} className="grid size-8 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg" aria-label={`Edit ${p.title}`}><Pencil className="size-4" /></Link>}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  )
}
