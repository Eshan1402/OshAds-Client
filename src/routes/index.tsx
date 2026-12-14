import { lazy, type ComponentType } from 'react'
import type { RouteObject } from 'react-router-dom'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { RouteError } from './RouteError'
import { ProtectedRoute } from './ProtectedRoute'

/**
 * A code-split page. `preload()` fetches it ahead of time; once loaded, React renders it without suspending,
 * which lets the browser hydrate a server-rendered page in one pass (src/main.tsx).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- pages take different props
function page<P = any>(load: () => Promise<{ default: ComponentType<P> }>) {
  let loaded: { default: ComponentType<P> } | undefined
  const preload = () => load().then((m) => (loaded = m))
  // A thenable that answers at once when the module is already here, so React.lazy resolves synchronously.
  const Lazy = lazy(() => (loaded ? ({ then: (ok: (m: typeof loaded) => void) => ok(loaded) } as never) : preload()))
  return Object.assign(Lazy, { preload })
}

// Public
const HomePage = page(() => import('@/pages/public/HomePage'))
const BrandsPage = page(() => import('@/pages/public/BrandsPage'))
const ExplorePage = page(() => import('@/pages/public/ExplorePage'))
const TrendingPage = page(() => import('@/pages/public/TrendingPage'))
const CategoriesPage = page(() => import('@/pages/public/CategoriesPage'))
const AppDetailPage = page(() => import('@/pages/public/AppDetailPage'))
const SearchPage = page(() => import('@/pages/public/SearchPage'))
const AboutPage = page(() => import('@/pages/public/AboutPage'))
const BlogPage = page(() => import('@/pages/public/BlogPage'))
const BlogPostPage = page(() => import('@/pages/public/BlogPostPage'))
const GamesPage = page(() => import('@/pages/public/GamesPage'))
const RewardsPage = page(() => import('@/pages/public/RewardsPage'))
const LegalPage = page(() => import('@/pages/public/LegalPage'))
const LoginPage = page(() => import('@/pages/public/LoginPage'))
const NotFoundPage = page(() => import('@/pages/public/NotFoundPage'))

// Dashboard (the layout too, so its sidebar, charts and data code stay out of the public pages' first download)
const DashboardLayout = page<object>(() => import('@/components/layout/DashboardLayout').then((m) => ({ default: m.DashboardLayout })))
const OverviewPage = page(() => import('@/pages/dashboard/OverviewPage'))
const CampaignsPage = page(() => import('@/pages/dashboard/CampaignsPage'))
const CampaignWizardPage = page(() => import('@/pages/dashboard/CampaignWizardPage'))
const CampaignDetailPage = page(() => import('@/pages/dashboard/CampaignDetailPage'))
const AppsPage = page(() => import('@/pages/dashboard/AppsPage'))
const AppFormPage = page(() => import('@/pages/dashboard/AppFormPage'))
const AppManagePage = page(() => import('@/pages/dashboard/AppManagePage'))
const ClientsPage = page(() => import('@/pages/dashboard/ClientsPage'))
const ClientFormPage = page(() => import('@/pages/dashboard/ClientFormPage'))
const PostsPage = page(() => import('@/pages/dashboard/PostsPage'))
const PostFormPage = page(() => import('@/pages/dashboard/PostFormPage'))
const ClientDetailPage = page(() => import('@/pages/dashboard/ClientDetailPage'))
const AnalyticsPage = page(() => import('@/pages/dashboard/AnalyticsPage'))
const TrafficPage = page(() => import('@/pages/dashboard/TrafficPage'))
const ReportsPage = page(() => import('@/pages/dashboard/ReportsPage'))
const NotificationsPage = page(() => import('@/pages/dashboard/NotificationsPage'))
const SettingsPage = page(() => import('@/pages/dashboard/SettingsPage'))
const MasterSheetPage = page(() => import('@/pages/dashboard/MasterSheetPage'))
const RewardsReviewPage = page(() => import('@/pages/dashboard/RewardsReviewPage'))

/** Every route. src/main.tsx makes the browser router from it, src/entry-server.tsx the server one. */
export const routes: RouteObject[] = [
  {
    element: <PublicLayout />,
    errorElement: <RouteError />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/explore', element: <ExplorePage /> },
      { path: '/trending', element: <TrendingPage /> },
      { path: '/categories', element: <CategoriesPage /> },
      { path: '/categories/:slug', element: <CategoriesPage /> },
      { path: '/app/:slug', element: <AppDetailPage /> },
      { path: '/search', element: <SearchPage /> },
      { path: '/blog', element: <BlogPage /> },
      { path: '/blog/:slug', element: <BlogPostPage /> },
      { path: '/brands', element: <BrandsPage /> },
      { path: '/about', element: <AboutPage /> },
      { path: '/rewards', element: <RewardsPage /> },
      { path: '/games', element: <GamesPage /> },
      { path: '/games/:id', element: <GamesPage /> },
      ...['/privacy', '/terms', '/disclosure', '/contact'].map((path) => ({ path, element: <LegalPage /> })),
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  { path: '/login', element: <LoginPage />, errorElement: <RouteError /> },
  {
    path: '/dashboard',
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    errorElement: <RouteError />,
    children: [
      { index: true, element: <OverviewPage /> },
      { path: 'campaigns', element: <CampaignsPage /> },
      { path: 'campaigns/new', element: <ProtectedRoute permission="campaigns:write"><CampaignWizardPage /></ProtectedRoute> },
      { path: 'campaigns/:id', element: <CampaignDetailPage /> },
      { path: 'apps', element: <AppsPage /> },
      { path: 'apps/new', element: <ProtectedRoute permission="apps:write"><AppFormPage /></ProtectedRoute> },
      { path: 'apps/:id', element: <AppManagePage /> },
      { path: 'apps/:id/edit', element: <ProtectedRoute permission="apps:write"><AppFormPage /></ProtectedRoute> },
      { path: 'clients', element: <ClientsPage /> },
      { path: 'clients/new', element: <ProtectedRoute permission="clients:write"><ClientFormPage /></ProtectedRoute> },
      { path: 'clients/:id', element: <ClientDetailPage /> },
      { path: 'clients/:id/edit', element: <ProtectedRoute permission="clients:write"><ClientFormPage /></ProtectedRoute> },
      { path: 'blog', element: <PostsPage /> },
      { path: 'blog/new', element: <ProtectedRoute permission="posts:write"><PostFormPage /></ProtectedRoute> },
      { path: 'blog/:id/edit', element: <ProtectedRoute permission="posts:write"><PostFormPage /></ProtectedRoute> },
      { path: 'analytics', element: <AnalyticsPage /> },
      { path: 'traffic', element: <TrafficPage /> },
      { path: 'reports', element: <ProtectedRoute permission="reports:export"><ReportsPage /></ProtectedRoute> },
      { path: 'rewards', element: <RewardsReviewPage /> },
      { path: 'notifications', element: <NotificationsPage /> },
      { path: 'sheet', element: <MasterSheetPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: '*', element: <NotFoundPage title="Page not found" message="This dashboard page doesn’t exist." /> },
    ],
  },
]
