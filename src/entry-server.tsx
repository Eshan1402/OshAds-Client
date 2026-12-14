/**
 * Server rendering (SEO audit T8): the real React page for one URL, with its data, as HTML.
 * Built by `vite build --ssr` into dist-ssr/ and called by server/index.ts for every public page,
 * so crawlers and first paint get the same title, text, nav and footer the app shows. The browser
 * then hydrates it (src/main.tsx) with the query results sent alongside.
 */
import { Writable } from 'node:stream'
import { prerenderToNodeStream } from 'react-dom/static'
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from 'react-router-dom'
import App from './App'
import { routes } from './routes'
import { primeDb } from './services/api'
import { queryClient, type Dehydrated } from './services/queryClient'
import type { Client, MobileApp } from './types'
import type { BlogPost } from './data/posts'

type Catalogue = { apps: MobileApp[]; clients: Array<Pick<Client, 'id' | 'name'>>; posts: BlogPost[] }

// One render at a time: the catalogue copy and the query cache are module state shared by every request.
let queue: Promise<unknown> = Promise.resolve()
export function render(path: string, data: Catalogue): Promise<{ html: string; queries: Dehydrated }> {
  const run = queue.then(() => renderOne(path, data))
  queue = run.catch(() => {})
  return run
}

async function renderOne(path: string, data: Catalogue) {
  primeDb(data as never)
  queryClient.clear()
  const handler = createStaticHandler(routes)
  const context = await handler.query(new Request(new URL(path, 'http://localhost')))
  if (context instanceof Response) throw new Error(`Route answered with a ${context.status} response`)
  const router = createStaticRouter(handler.dataRoutes, context)
  // prerender waits for lazy pages and for every useQuery to settle, so the HTML is complete.
  const { prelude } = await prerenderToNodeStream(
    <App>
      <StaticRouterProvider router={router} context={context} />
    </App>,
    // Never split a finished page into a hidden chunk swapped in by script: crawlers and first paint need it inline.
    { progressiveChunkSize: Number.MAX_SAFE_INTEGER },
  )
  let html = ''
  await new Promise<void>((done, fail) =>
    prelude.pipe(new Writable({ write: (chunk, _enc, next) => ((html += chunk), next()), final: (cb) => (done(), cb()) })).on('error', fail),
  )
  return { html, queries: queryClient.dehydrate() }
}
