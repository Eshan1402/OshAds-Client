import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useToast } from '@/context/ToastContext'
import { postCategories, postProblems, type BlogPost } from '@/data/posts'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useQuery } from '@/hooks/useQuery'
import { db, newId } from '@/services/api'
import { postsService } from '@/services/postsService'
import { queryClient } from '@/services/queryClient'
import { slugify } from '@/utils/format'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { ErrorState, Skeleton } from '@/components/ui/Feedback'
import { Field, Input, Select, Textarea } from '@/components/ui/Form'
import { PageHeader } from '@/components/layout/DashboardLayout'
import { Markdown } from '@/components/content/Markdown'

const today = () => new Date().toISOString().slice(0, 10)
const blank = (): BlogPost => ({ id: newId('post'), slug: '', title: '', excerpt: '', category: 'tech', date: today(), body: '', status: 'draft', author: '', updatedAt: '' })

/** Write or edit a blog post. The server validates it again and records who saved it. */
export default function PostFormPage() {
  const { id } = useParams()
  useDocumentTitle(id ? 'Edit post' : 'Write a post')
  const navigate = useNavigate()
  const toast = useToast()
  const existing = useQuery(id ? `posts:detail:${id}` : null, () => postsService.get(id!))
  const [p, setP] = useState<BlogPost>(blank)
  const [slugEdited, setSlugEdited] = useState(false)
  const [errors, setErrors] = useState<Partial<Record<keyof BlogPost, string>>>({})
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    if (existing.data) {
      setP(existing.data)
      setSlugEdited(true)
    }
  }, [existing.data])
  const set = <K extends keyof BlogPost>(k: K, v: BlogPost[K]) => {
    setP((d) => ({ ...d, [k]: v, ...(k === 'title' && !slugEdited && { slug: slugify(String(v)).slice(0, 80) }) }))
    setErrors((e) => ({ ...e, [k]: undefined, ...(k === 'title' && { slug: undefined }) }))
  }

  const submit = async (status: BlogPost['status']) => {
    const next = { ...p, status } // the server sets the author
    const e = postProblems(next, db.posts)
    setErrors(e)
    if (Object.keys(e).length) return
    setSaving(true)
    try {
      await postsService.save(next, !id)
      queryClient.invalidate('posts')
      toast({ tone: 'success', title: status === 'published' ? 'Post published' : 'Draft saved', description: next.title })
      navigate('/dashboard/blog')
    } catch (err) {
      toast({ tone: 'error', title: 'Couldn’t save the post', description: (err as Error).message })
      setSaving(false)
    }
  }

  if (id && existing.error) return <ErrorState error={existing.error} onRetry={existing.refetch} />
  if (id && !existing.data) return <Skeleton className="h-96" />
  const live = id && existing.data?.status === 'published'

  return (
    <div className="max-w-5xl">
      <PageHeader
        title={id ? 'Edit post' : 'Write a post'}
        description={live ? 'This post is live. Saving as a draft takes it off the site.' : 'Save a draft to finish later, or publish it to the blog now.'}
        actions={
          <>
            <Button variant="outline" onClick={() => navigate('/dashboard/blog')}>Cancel</Button>
            <Button variant="outline" onClick={() => submit('draft')} loading={saving}>{live ? 'Unpublish' : 'Save draft'}</Button>
            <Button onClick={() => submit('published')} loading={saving}>{live ? 'Update post' : 'Publish'}</Button>
          </>
        }
      />
      <Card>
        <CardHeader title="Post details" />
        <CardBody className="grid gap-4 sm:grid-cols-2">
          <Field label="Title" required error={errors.title} className="sm:col-span-2">{({ id: fid, invalid }) => <Input id={fid} invalid={invalid} value={p.title} maxLength={140} onChange={(e) => set('title', e.target.value)} placeholder="e.g. How to check if a loan app is safe" />}</Field>
          <Field label="Web address" required error={errors.slug} hint={`click.oshads.com/blog/${p.slug || 'your-post'}`}>
            {({ id: fid, invalid }) => <Input id={fid} invalid={invalid} value={p.slug} maxLength={80} onChange={(e) => { setSlugEdited(true); set('slug', slugify(e.target.value)) }} />}
          </Field>
          <Field label="Category" required error={errors.category}>{({ id: fid }) => <Select id={fid} value={p.category} onChange={(e) => set('category', e.target.value as BlogPost['category'])}>{postCategories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</Select>}</Field>
          <Field label="Date" required error={errors.date}>{({ id: fid, invalid }) => <Input id={fid} invalid={invalid} type="date" value={p.date} onChange={(e) => set('date', e.target.value)} />}</Field>
          <Field label="Summary" required error={errors.excerpt} hint="Shown on the blog list, in Google results and in link previews." className="sm:col-span-2">
            {({ id: fid, invalid }) => <Textarea id={fid} invalid={invalid} rows={2} maxLength={300} value={p.excerpt} onChange={(e) => set('excerpt', e.target.value)} />}
          </Field>
        </CardBody>
      </Card>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Article" />
          <CardBody>
            <Field label="Text" required error={errors.body} hint="## for a heading, - for a list, **bold**, [link text](/explore) or [text](https://…). Leave a blank line between paragraphs.">
              {({ id: fid, invalid }) => <Textarea id={fid} invalid={invalid} rows={22} value={p.body} onChange={(e) => set('body', e.target.value)} className="font-mono text-[13px]" />}
            </Field>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Preview" />
          <CardBody>
            {p.body.trim() ? <Markdown text={p.body} /> : <p className="text-sm text-subtle">Your article appears here as visitors will see it.</p>}
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
