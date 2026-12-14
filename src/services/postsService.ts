import { withCustomPosts, type BlogPost } from '@/data/posts'
import { useQuery } from '@/hooks/useQuery'
import { db, find, request, save } from './api'

export const postsService = {
  /** Every post visitors can read: the built-in ones plus published dashboard posts, newest first. */
  list: () => request(() => withCustomPosts(db.posts)),
  /** Posts written in the dashboard, drafts included, newest first. */
  written: () => request(() => [...db.posts].sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt))),
  get: (id: string) => find('posts', id),
  /** The server checks the fields again and fills in the author and time. */
  save: (post: BlogPost, create: boolean) => save('posts', post, { create }),
}

/** Posts for public pages. Until the query settles (and on the server's first pass) the built-in posts stand in. */
export function usePosts() {
  return useQuery('posts:list', postsService.list).data ?? withCustomPosts([])
}
