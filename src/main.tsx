import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { createBrowserRouter, matchRoutes, RouterProvider } from 'react-router-dom'
import App from './App'
import { routes } from './routes'
import { queryClient, type Dehydrated } from './services/queryClient'
import './styles/index.css'

const app = (
  <StrictMode>
    <App>
      <RouterProvider router={createBrowserRouter(routes)} />
    </App>
  </StrictMode>
)
const root = document.getElementById('root')!
// Public pages arrive server-rendered with the data they used (src/entry-server.tsx); the dashboard does not.
const ssr = (window as { __OSH_QUERIES__?: Dehydrated }).__OSH_QUERIES__
if (ssr) {
  queryClient.hydrate(ssr)
  // Load this URL's page first, so the whole server-rendered tree hydrates at once (see page() in src/routes).
  const pages = matchRoutes(routes, location)?.map((m) => (m.route.element as { type?: { preload?: () => Promise<unknown> } } | undefined)?.type?.preload?.())
  Promise.all(pages ?? []).finally(() => hydrateRoot(root, app))
} else createRoot(root).render(app)
