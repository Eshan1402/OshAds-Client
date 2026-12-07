/**
 * Page titles, shared by the server (server/seo.ts writes them into the HTML) and the browser
 * (useDocumentTitle on every page), so a page's title is the same before and after JavaScript (SEO audit T9).
 * Proposed titles in seo-handoff/fixes/04-titles-and-descriptions.csv all still say TO CONFIRM, so these stay.
 */
import { legalPages } from '@/data/legal'

export const NAME = 'OshAds'

export const TITLES: Record<string, string> = {
  '/': `${NAME} — Discover apps worth installing`,
  '/explore': `Explore all apps · ${NAME}`,
  '/trending': `Trending apps this week · ${NAME}`,
  '/categories': `App categories · ${NAME}`,
  '/games': `Free online games, no download · ${NAME}`,
  '/blog': `Blog: world news, tech and trending stories · ${NAME}`,
  '/about': `About · ${NAME}`,
  '/brands': `Grow your app with OshAds · ${NAME}`,
  '/rewards': `Rewards · ${NAME}`,
  '/search': `Search apps · ${NAME}`,
  '/login': `Sign in · ${NAME}`,
  ...Object.fromEntries(Object.entries(legalPages).map(([path, p]) => [path, p.title])),
}

export const appTitle = (name: string, category = 'App') => `${name} — ${category} · ${NAME}`
export const categoryTitle = (name: string) => `${name} apps · ${NAME}`
export const postTitle = (title: string) => `${title} · ${NAME}`
export const gameTitle = (name: string) => `${name}: play free online, no download · ${NAME}`
export const gameHeading = (name: string) => `${name}: free online, no download`
export const NOT_FOUND_TITLE = `Page not found · ${NAME}`
